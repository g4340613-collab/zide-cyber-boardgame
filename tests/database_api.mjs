// Isolated PostgreSQL engine + local HTTP/JWT adapter. Not Google or Supabase cloud.
import { PGlite } from '@electric-sql/pglite';
import { createServer } from 'node:http';
import { createHmac,randomBytes,timingSafeEqual } from 'node:crypto';
import { readFile,writeFile } from 'node:fs/promises';
import { verifyAPI } from './api_contract.mjs';
const db=new PGlite();
await db.exec(`create role anon; create role authenticated; create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;`);
const migration=await readFile(new URL('../supabase/migrations/202610060001_prototype.sql',import.meta.url),'utf8');
await db.exec(migration);await db.exec(migration); // Safe reapply; no destructive resets.
const users=['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222'];
for(const id of users)await db.query('insert into auth.users values($1)',[id]);
const secret=randomBytes(32);
function token(sub){const head=Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url');const payload=Buffer.from(JSON.stringify({sub,exp:Math.floor(Date.now()/1000)+3600})).toString('base64url');const msg=head+'.'+payload;return msg+'.'+createHmac('sha256',secret).update(msg).digest('base64url');}
function verify(str){const parts=str.split('.');if(parts.length!==3)throw Error();const sig=createHmac('sha256',secret).update(parts[0]+'.'+parts[1]).digest();const supplied=Buffer.from(parts[2],'base64url');if(supplied.length!==sig.length || !timingSafeEqual(sig,supplied))throw Error();const p=JSON.parse(Buffer.from(parts[1],'base64url'));if(p.exp<Date.now()/1000 || !users.includes(p.sub))throw Error();return p.sub;}
const quote=s=>{if(!/^[a-z_]+$/.test(s))throw Error('invalid identifier');return '"'+s+'"';};
const server=createServer(async(req,res)=>{
 res.setHeader('Content-Type','application/json');
 let uid;try{uid=verify((req.headers.authorization||'').replace(/^Bearer /,''));}catch{res.writeHead(401);res.end('{"error":"invalid test JWT"}');return;}
 try{
  let raw='';for await(const chunk of req)raw+=chunk;const body=raw?JSON.parse(raw):{};
  const url=new URL(req.url,'http://localhost');const path=url.pathname.replace('/rest/v1/','');
  const data=await db.transaction(async(tx)=>{
   await tx.exec('set local role authenticated');await tx.query("select set_config('request.jwt.claim.sub',$1,true)",[uid]);
   if(path.startsWith('rpc/')){
    const name=path.slice(4);if(!['ensure_profile','save_prototype_record','my_history','my_verified_statistics','finalize_match'].includes(name))throw Error('unknown function');
    const keys=Object.keys(body);const row=await tx.query('select to_jsonb(public.'+quote(name)+'('+keys.map((k,i)=>quote(k)+' => $'+(i+1)).join(',')+')) as value',Object.values(body));return row.rows[0].value;
   }
   if(!['profiles','matches','match_players','match_rounds'].includes(path))throw Error('unknown table');
   const table='public.'+quote(path);const values=[];const conditions=[];
   for(const [k,v] of url.searchParams){if(k==='select')continue;if(!v.startsWith('eq.'))throw Error('unsupported filter');values.push(v.slice(3)==='false'?false:v.slice(3)==='true'?true:v.slice(3));conditions.push(quote(k)+' = $'+values.length);}
   const where=conditions.length?' where '+conditions.join(' and '):'';
   if(req.method==='GET')return (await tx.query('select * from '+table+where,values)).rows;
   if(req.method==='PATCH'){
    const sets=Object.entries(body).map(([k,v])=>{values.push(v);return quote(k)+' = $'+values.length;});return (await tx.query('update '+table+' set '+sets.join(',')+where+' returning *',values)).rows;
   }
   if(req.method==='POST'){const keys=Object.keys(body);return (await tx.query('insert into '+table+'('+keys.map(quote).join(',')+') values('+keys.map((_,i)=>'$'+(i+1)).join(',')+') returning *',Object.values(body))).rows;}
   throw Error('unsupported method');
  });res.end(JSON.stringify(data));
 }catch(error){res.writeHead(error.code==='42501'?403:400);res.end(JSON.stringify({code:error.code||'BAD_REQUEST'}));}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const report=await verifyAPI('http://127.0.0.1:'+server.address().port,'isolated-test',token(users[0]),token(users[1]));
 await db.exec(migration);
 const retained=await db.query('select id from public.matches where id=$1',[report.recordId]);
 if(retained.rows.length!==1)throw new Error('Migration reapply lost existing data');
 report.results.push({name:'migration reapplied with existing records preserves them',passed:true});
 const content={environment:'Isolated PGlite PostgreSQL via real local HTTP; not Supabase cloud or Google OAuth',migration_reapplied:true,...report};
 await writeFile(new URL('../qa/database_results.json',import.meta.url),JSON.stringify(content,null,2));console.log('DATABASE HTTP QA:',report.results.length,'checks passed');
}finally{await new Promise(r=>server.close(r));await db.close();}
