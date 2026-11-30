import assert from 'node:assert/strict';
import {createChatServer} from '../server/chat_server.mjs';
import {ChatRooms} from '../server/chat_core.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
let now=Date.now();const rooms=new ChatRooms({now:()=>now});const {server}=createChatServer({rooms,allowGuests:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/chat-api`;
const checks=[];function check(label,ok){assert(ok,label);checks.push(label);}
async function api(user,path,body,status=200){const r=await fetch(base+path,{method:body===undefined?'GET':'POST',headers:{...(user?{Authorization:'Bearer '+user.token}:{}),...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)})});const d=await r.json();assert.equal(r.status,status,JSON.stringify(d));return d;}
const call=(p,action,body={},status=200)=>api(p,`/rooms/${p.room.id}/${action}`,action==="events"?undefined:body,status);
try{
 for(const mode of ['game1','game2']){
  const users=await Promise.all(Array.from({length:mode==='game1'?5:4},()=>api(null,'/guest',{})));
  const host=users[0];host.room=(await api(host,'/rooms',{mode,capacity:users.length,securityCount:2})).room;
  await call(host,'ready');await call(host,'draw',{},409);
  check(mode+' rejects lottery before host starts',true);
  for(const p of users.slice(1))p.room=(await api(p,'/join',{code:host.room.code})).room;
  const outsider=await api(null,'/guest',{});await api(outsider,`/rooms/${host.room.id}/start`,{seconds:60},403);
  await call(users[1],'start',{seconds:60},403);await call(host,'start',{seconds:30},400);await call(host,'start',{seconds:60,owner:users[1].user.id},400);
  check(mode+' rejects forged host and unsupported time',true);
  for(const p of users)await call(p,'ready');
  let result=await call(host,'events',undefined);check(mode+' roster contains all names and readiness',result.room.members.length===users.length&&result.room.members.every(m=>m.ready&&m.nickname));
  now+=16000;await call(host,'start',{seconds:90},409);for(const p of users)await call(p,'events',undefined);
  result=await call(host,'start',{seconds:90});const match=result.room.match;
  check(mode+' host starts full connected room',result.room.phase==='drawing'&&result.room.seconds===90);
  const retry=await call(host,'start',{seconds:120});check(mode+' start retry is idempotent',retry.room.match===match&&retry.room.seconds===90);
  for(const p of users){p.room=(await call(p,'events',undefined)).room;check(mode+' every player receives start',p.room.phase==='drawing'&&p.room.seconds===90);p.room=(await call(p,'draw')).room;}
  if(mode==='game1'){
   check('G1 private role allocation is exactly 1/2/2',users.filter(p=>p.room.me.role==='chief').length===1&&users.filter(p=>p.room.me.role==='insider').length===2&&users.filter(p=>p.room.me.role==='engineer').length===2);
   check('G1 roster never exposes other roles',users.every(p=>p.room.members.every(m=>!('role' in m))));
  }else check('G2 trusted teams are 2/2',users.filter(p=>p.room.me.team==='security').length===2&&users.filter(p=>p.room.me.team==='hacker').length===2);
  const role=users[1].room.me;const second=(await call(users[1],'draw')).room.me;check(mode+' draw retry preserves assignment',second.role===role.role&&second.team===role.team);
  await call(users.at(-1),'leave');await api(outsider,'/join',{code:host.room.code},409);check(mode+' no late replacement after start',true);
  host.room=(await call(host,'restart')).room;check(mode+' restart returns to clean waiting room',host.room.phase==='waiting'&&host.room.members.every(m=>!m.ready&&!m.team));
  await call(host,'leave');const successor=(await call(users[1],'events',undefined)).room;check(mode+' host departure transfers authority',successor.owner===users[1].user.id);
 }
 await mkdir('qa/lobby_audio_20261101',{recursive:true});await writeFile('qa/lobby_audio_20261101/lobby_api.json',JSON.stringify({checks,passed:checks.length},null,2));console.log('LOBBY_API',checks.length,'passed');
}finally{await new Promise(r=>server.close(r));}
