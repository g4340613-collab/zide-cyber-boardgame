import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { ChatRooms, ChatError } from './chat_core.mjs';
const project=resolve(dirname(fileURLToPath(import.meta.url)),'..');
function keys(body,allowed){if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(k=>!allowed.includes(k)))throw new ChatError(400,'請求含未允許欄位');}
export function createChatServer({rooms=new ChatRooms(),roomAction=null,allowGuests=false,origin='http://127.0.0.1:8060',supabaseUrl='',publishableKey='',webRoot=resolve(project,'build/web')}={}) {
  const act=roomAction || ((action,user,selector,value)=>{
    if(action==='create')return rooms.create(user,value);
    if(action==='join')return rooms.join(user,selector);
    return rooms[action](selector,user,value);
  });
  const guests=new Map(),issuance=new Map();
  const supabase=supabaseUrl&&publishableKey?createClient(supabaseUrl,publishableKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:(url,options)=>fetch(url,{...options,signal:AbortSignal.timeout(5000)})}}):null;
  async function authenticate(req){
    const token=/^Bearer (.+)$/.exec(req.headers.authorization||'')?.[1];
    if(!token)throw new ChatError(401,'請先使用 Google 帳號登入');
    if(token.startsWith('guest_')){
      const user=guests.get(token);if(!allowGuests||!user||user.expires<Date.now())throw new ChatError(401,'本機試玩連線已過期');return user;
    }
    if(!supabase)throw new ChatError(503,'尚未設定帳號驗證服務');
    const {data,error}=await supabase.auth.getUser(token);
    if(error||!data.user)throw new ChatError(401,'登入驗證失敗');
    const response=await fetch(`${supabaseUrl}/rest/v1/profiles?select=nickname&id=eq.${encodeURIComponent(data.user.id)}`,{headers:{apikey:publishableKey,Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(5000)});
    if(!response.ok)throw new ChatError(403,'無法讀取已驗證的玩家資料');
    const rows=await response.json();if(!rows[0]?.nickname)throw new ChatError(403,'請先完成遊戲暱稱設定');
    return {id:data.user.id,nickname:rows[0].nickname};
  }
  const server=http.createServer(async(req,res)=>{
    const respond=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));};
    try{
      const url=new URL(req.url,'http://localhost');
      if(url.pathname.startsWith('/chat-api/')){
        // Same-origin only, no wildcard CORS; guests additionally require a loopback bind.
        if(req.headers.origin && req.headers.origin!==origin)throw new ChatError(403,'來源不允許');
        let body={};if(req.method==='POST'){
          if(!String(req.headers['content-type']).startsWith('application/json'))throw new ChatError(415,'需要 JSON');
          let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>50000)throw new ChatError(413,'請求過大');}
          try{body=JSON.parse(raw||'{}');}catch{throw new ChatError(400,'無效 JSON');}
        }
        if(req.method==='POST'&&url.pathname==='/chat-api/guest'){
          keys(body,[]);if(!allowGuests)throw new ChatError(403,'此服務未開放本機試玩連線');
          for(const [token,u]of guests)if(u.expires<Date.now())guests.delete(token);
          const ip=req.socket.remoteAddress;const prior=(issuance.get(ip)||[]).filter(t=>Date.now()-t<60000);
          if(prior.length>=20||guests.size>=1000)throw new ChatError(429,'試玩連線過多，請稍後再試');
          prior.push(Date.now());issuance.set(ip,prior);
          const token='guest_'+randomBytes(32).toString('hex'),id=randomUUID();
          const user={id,nickname:'試玩玩家 '+id.slice(0,4).toUpperCase(),expires:Date.now()+3600000};guests.set(token,user);
          return respond(200,{token,user:{id,nickname:user.nickname},development:true});
        }
        const user=await authenticate(req);
        if(req.method==='POST'&&url.pathname==='/chat-api/rooms'){keys(body,['mode','capacity','securityCount']);return respond(200,{room:await act('create',user,null,body)});}
        if(req.method==='POST'&&url.pathname==='/chat-api/join'){keys(body,['code']);return respond(200,{room:await act('join',user,body.code)});}
        const match=/^\/chat-api\/rooms\/([a-f0-9-]{36})\/(events|move|send|draw|ready|start|renew|restart|leave|destroy)$/.exec(url.pathname);
        if(!match)throw new ChatError(404,'沒有此入口');
        const [,id,action]=match;
        if(action==='events'&&req.method==='GET'){
          if([...url.searchParams.keys()].some(k=>!['cursor','version','match'].includes(k)))throw new ChatError(400,'不接受指定隊伍或玩家');
          return respond(200,await act('poll',user,id,{cursor:Number(url.searchParams.get('cursor')||0),version:Number(url.searchParams.get('version')||0),match:url.searchParams.get('match')}));
        }
        if(req.method!=='POST'||action==='events')throw new ChatError(405,'方法不允許');
        keys(body,action==='move'?['match','id','action','round','stage','uid','options','effect','depth']:action==='send'?['id','channel','text','scope','match']:action==='start'?['seconds']:[]);
        if(action==='send')return respond(200,await act('send',user,id,body));
        const result=await act(action,user,id,body);return respond(200,['move','draw','ready','start','renew','restart'].includes(action)?{room:result}:result);
      }
      if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
      const path=resolve(webRoot,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
      if(!path.startsWith(webRoot+'/'))throw new ChatError(403,'路徑不允許');
      const info=await stat(path);if(!info.isFile())throw new Error('not found');
      const ext=extname(path);
      const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.png':'image/png','.svg':'image/svg+xml','.otf':'font/otf','.mp4':'video/mp4','.pck':'application/octet-stream'}[ext]||'application/octet-stream';
      const headers={'Content-Type':mime,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'};
      if(ext==='.mp4'){
        headers['Accept-Ranges']='bytes';const range=req.headers.range;
        if(range){
          const m=/^bytes=(\d*)-(\d*)$/.exec(range);let start,end;
          if(m && (m[1]||m[2])){
            if(!m[1]){const suffix=Number(m[2]);start=Math.max(0,info.size-suffix);end=info.size-1;}
            else {start=Number(m[1]);end=m[2]?Math.min(Number(m[2]),info.size-1):info.size-1;}
          }
          if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=info.size||end<start){res.writeHead(416,{...headers,'Content-Range':`bytes */${info.size}`});return res.end();}
          headers['Content-Range']=`bytes ${start}-${end}/${info.size}`;headers['Content-Length']=end-start+1;
          res.writeHead(206,headers);return res.end(req.method==='HEAD'?undefined:(await readFile(path)).subarray(start,end+1));
        }
        headers['Content-Length']=info.size;
      }
      res.writeHead(200,headers);res.end(req.method==='HEAD'?undefined:await readFile(path));
    }catch(error){respond(error.status||500,{error:error.status?error.message:'服務暫時無法處理，請稍後重試'});}
  });
  const cleanup=setInterval(()=>rooms.sweep(),30000);cleanup.unref();server.on('close',()=>clearInterval(cleanup));
  return {server,rooms};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const host=process.env.CHAT_HOST||'127.0.0.1',port=Number(process.env.CHAT_PORT||8060),allowGuests=process.env.CHAT_ALLOW_DEV_GUESTS==='1';
  if(allowGuests&&!['127.0.0.1','::1'].includes(host))throw new Error('Development guests require loopback bind');
  const rooms=new ChatRooms({rateCount:Number(process.env.CHAT_RATE_COUNT||5),rateWindow:Number(process.env.CHAT_RATE_WINDOW_MS||5000)});
  const {server}=createChatServer({rooms,allowGuests,origin:process.env.CHAT_PUBLIC_ORIGIN||`http://127.0.0.1:${port}`,supabaseUrl:process.env.SUPABASE_URL||'',publishableKey:process.env.SUPABASE_PUBLISHABLE_KEY||''});
  server.listen(port,host,()=>console.log(`資得其樂 http://${host}:${port}/index.html · 暫存聊天；開發試玩 ${allowGuests?'開':'關'}`));
}
