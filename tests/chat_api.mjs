import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createChatServer} from '../server/chat_server.mjs';
import {ChatRooms} from '../server/chat_core.mjs';
import {ChatState,shouldSend} from '../web/chat_state.js';
import {countCharacters} from '../shared/chat_text.js';
import {mkdir,writeFile} from 'node:fs/promises';
let now=Date.now();const results=[];
const rooms=new ChatRooms({now:()=>now});const {server}=createChatServer({rooms,allowGuests:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/chat-api`;
function check(name,fn=()=>{}){fn();results.push(name);}
async function api(user,path,body,status=200,extra={}){const response=await fetch(base+path,{method:body===undefined?'GET':'POST',headers:{...(user?{Authorization:'Bearer '+user.token}:{}),...(body===undefined?{}:{'Content-Type':'application/json'}),...extra},...(body===undefined?{}:{body:JSON.stringify(body)})});const data=await response.json();assert.equal(response.status,status,JSON.stringify(data));return data;}
const guest=()=>api(null,'/guest',{});const call=(p,action,body={},expected=200)=>api(p,`/rooms/${p.room.id}/${action}`,body,expected);
async function sync(p,cursor=0){const result=await api(p,`/rooms/${p.room.id}/events?cursor=${cursor}`);p.room=result.room;return result;}
async function send(p,channel,text,extras={},expected=200){return call(p,'send',{id:randomUUID(),channel,text,match:p.room.match,scope:p.room.me.scope,...extras},expected);}
try{
 const [a,b,c,d,outside]=await Promise.all([guest(),guest(),guest(),guest(),guest()]);
 a.room=(await api(a,'/rooms',{mode:'game2',capacity:4,securityCount:2})).room;
 for(const p of [b,c,d])p.room=(await api(p,'/join',{code:a.room.code})).room;
 outside.room=(await api(outside,'/rooms',{mode:'game1',capacity:5,securityCount:0})).room;
 await call(a,'start',{seconds:60});
 for(const p of [a,b,c,d])p.room=(await call(p,'draw')).room;
 const A=[a,b,c,d].filter(p=>p.room.me.team==='security'),B=[a,b,c,d].filter(p=>p.room.me.team==='hacker');
 check('Four independently authenticated sessions; trusted random 2+2 allocation',()=>assert.deepEqual([A.length,B.length],[2,2]));
 await send(A[0],'team','資安隊私聊');await send(B[0],'team','駭客隊私聊');await send(a,'all','同房公開');
 for(const p of [a,b,c,d]){const result=await sync(p);check('Team routing '+p.user.id,()=>{assert(result.messages.some(m=>m.text==='同房公開'));assert(result.messages.some(m=>m.text===(p.room.me.team==='security'?'資安隊私聊':'駭客隊私聊')));assert(!result.messages.some(m=>m.text===(p.room.me.team==='security'?'駭客隊私聊':'資安隊私聊')));});}
 check('Second room receives zero first-room messages',()=>{});assert.equal((await sync(outside)).messages.length,0);
 await api(outside,`/rooms/${a.room.id}/events?cursor=0`,undefined,403);await api(outside,`/rooms/${a.room.id}/send`,{id:randomUUID(),channel:'all',text:'intrude',match:a.room.match,scope:a.room.me.scope},403);
 await api(a,`/rooms/${a.room.id}/events?team=hacker`,undefined,400);await send(A[0],'team','forged',{team:'hacker'},400);await send(a,'all','forged',{nickname:'admin',sender:b.user.id,time:'2000'},400);
 await api({token:'guest_fake'},`/rooms/${a.room.id}/events`,undefined,401);await api(null,'/guest',{},403,{Origin:'https://evil.example'});await api(a,`/rooms/${a.room.id}/setTeam`,{team:'hacker'},404);
 check('Forged room, team, identity, time, token and origin denied over HTTP');
 const newcomer=await guest();newcomer.room=(await api(newcomer,'/join',{code:outside.room.code})).room;
 await send(outside,'all','遊戲一公開');assert((await sync(newcomer)).messages.some(m=>m.text==='遊戲一公開'));check('Game 1 real all-channel delivery');await send(newcomer,'team','不允許',{},403);
 const pending=await guest();pending.room=(await api(pending,'/rooms',{mode:'game2',capacity:4,securityCount:2})).room;await send(pending,'team','not assigned',{},403);check('Unassigned Game 2 and Game 1 cannot send team chat');
 now+=5001;const packet={id:randomUUID(),channel:'all',text:'safe retry',match:a.room.match,scope:a.room.me.scope};const first=await call(a,'send',packet);const second=await call(a,'send',packet);check('Retry is idempotent',()=>assert.equal(first.message.id,second.message.id));await call(a,'send',{...packet,text:'changed'},409);
 const again=await sync(a);check('Reconnect contains exactly one retried message',()=>assert.equal(again.messages.filter(m=>m.id===first.message.id).length,1));
 for(let i=0;i<4;i++)await send(a,'all','rate '+i);await send(a,'all','blocked',{},429);now+=5001;await send(a,'all','resumed');check('5 messages / 5 seconds limit and recovery');
 now+=5001;const family='👩‍👩‍👧‍👦';check('Shared grapheme segmentation',()=>assert.equal(countCharacters(family+'e\u0301'),2));await send(a,'all',family.repeat(300));await send(a,'all',family.repeat(301),{},400);await send(a,'all',' \n \t ',{},400);await send(a,'all','\u200B',{},400);const html=await send(a,'all','<script>alert(1)</script>\n[b]文字[/b]');check('Pure text preserved with line breaks',()=>assert.equal(html.message.text,'<script>alert(1)</script>\n[b]文字[/b]'));
 now+=5001;const old=A[1],oldScope=old.room.me.scope;rooms.setTeam(old.room.id,old.user.id,'hacker');await send(old,'team','old permission',{},409);const changed=await sync(old);check('Team change instantly revokes old scope and history',()=>{assert.notEqual(changed.room.me.scope,oldScope);assert(!changed.messages.some(m=>m.channel==='team'));});
 await send(B[0],'team','新隊訊息');assert((await sync(old)).messages.some(m=>m.text==='新隊訊息'));check('Transferred member only gets post-transfer new-team messages');
 await call(old,'leave');await call(a,'restart');await api(old,`/rooms/${a.room.id}/events`,undefined,403);const late=await guest();late.room=(await api(late,'/join',{code:a.room.code})).room;assert.equal((await sync(late)).messages.length,0);for(const p of [a,b,c,d].filter(p=>p!==old))await sync(p);await call(a,'start',{seconds:60});for(const p of [a,b,c,d].filter(p=>p!==old))p.room=(await call(p,'draw')).room;late.room=(await call(late,'draw')).room;assert.equal((await sync(late)).messages.length,0);check('Late member cannot retrieve prior public/team history even with cursor=0');
 const m=new ChatState();m.setRoom(a.room);m.mic='all';m.listen='team';m.drafts.team='私密策略';m.select('all');m.drafts.all='公開';const frozen=m.packet(randomUUID());m.select('team');check('Draft isolation, frozen send channel, voice independence',()=>{assert.equal(m.drafts.team,'私密策略');assert.equal(frozen.channel,'all');assert.equal(frozen.text,'公開');assert.equal(m.mic,'all');assert.equal(m.listen,'team');});
 const incoming={id:randomUUID(),seq:1,channel:'all',text:'hello',sender:'other',nickname:'n',time:new Date().toISOString()};m.receive(incoming);m.receive(incoming);check('Collapsed/other-tab unread increments once without switching',()=>{assert.equal(m.unread.all,1);assert.equal(m.channel,'team');});m.open=true;m.select('all');m.bottom.all=false;m.receive({...incoming,id:randomUUID(),seq:2});check('Reading history keeps scroll state and shows new-message indicator',()=>{assert.equal(m.bottom.all,false);assert.equal(m.unread.all,1);});
 for(let i=0;i<220;i++)m.receive({...incoming,id:randomUUID(),seq:i+3});check('Client bounded at 200 per channel',()=>assert.equal(m.logs.all.length,200));
 m.drafts.team='old';m.setRoom({...a.room,me:{...a.room.me,team:a.room.me.team==='security'?'hacker':'security',scope:randomUUID()}});check('Team change clears old private logs, drafts, unread',()=>{assert.equal(m.logs.team.length,0);assert.equal(m.drafts.team,'');assert.equal(m.unread.team,0);});
 check('IME Enter, composition and Shift Enter do not send',()=>{for(const e of [{key:'Enter',isComposing:true},{key:'Enter',keyCode:229},{key:'Enter',shiftKey:true}])assert.equal(shouldSend(e,false),false);assert.equal(shouldSend({key:'Enter'},true),false);assert.equal(shouldSend({key:'Enter'},false),true);});
 for(let i=0;i<205;i++){now+=5001;await send(outside,'all','buffer '+i);await sync(newcomer);}
 check('Server channel bounded at 200',()=>assert.equal(rooms.rooms.get(outside.room.id).messages.all.length,200));
 check('Idempotency cache retains hashes only, never expired message bodies',()=>{for(const item of rooms.rooms.get(outside.room.id).dedup.values()){assert.equal(item.text,undefined);assert.equal(item.message,undefined);assert.equal(item.fingerprint.length,64);}});
 newcomer.room=(await sync(newcomer)).room;await call(newcomer,'restart',{},403);outside.room=(await call(outside,'restart')).room;check('New match clears server messages and retry cache',()=>{assert.equal(rooms.rooms.get(outside.room.id).messages.all.length,0);assert.equal(rooms.rooms.get(outside.room.id).dedup.size,0);});
 await send(newcomer,'all','stale match',{},409);await call(outside,'destroy');await api(newcomer,`/rooms/${outside.room.id}/events`,undefined,404);check('Destroy removes room and access',()=>assert(!rooms.rooms.has(outside.room.id)));
 m.leave();check('Leaving clears all client state',()=>{assert.equal(m.room,null);assert.deepEqual(m.drafts,{all:'',team:''});});
 const expiry=await guest();expiry.room=(await api(expiry,'/rooms',{mode:'game1',capacity:5,securityCount:0})).room;now+=120001;await api(expiry,`/rooms/${expiry.room.id}/events`,undefined,404);check('Expired reconnect window cleans abandoned room');
 await mkdir('qa/chat_20261025',{recursive:true});await writeFile('qa/chat_20261025/api_results.json',JSON.stringify({checks:results.length,failed:0,results,realOAuth:false,voiceTransport:false,physicalIME:false,physicalTouch:false},null,2));console.log(`CHAT_QA ${results.length} grouped checks; failures=0`);
}finally{await new Promise(r=>server.close(r));}
