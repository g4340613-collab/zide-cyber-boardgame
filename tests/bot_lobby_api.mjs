import assert from 'node:assert/strict';
import {createChatServer} from '../server/chat_server.mjs';
import {ChatRooms} from '../server/chat_core.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
let now=Date.now();const rooms=new ChatRooms({now:()=>now});
const {server}=createChatServer({rooms,allowGuests:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}/chat-api`,checks=[];
function check(label,ok){assert(ok,label);checks.push(label);}
async function api(user,path,body,status=200){
 const r=await fetch(base+path,{method:body===undefined?'GET':'POST',headers:{...(user?{Authorization:'Bearer '+user.token}:{}),...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)})});
 const d=await r.json();assert.equal(r.status,status,JSON.stringify(d));return d;
}
try{
 for(const [mode,capacity,securityCount] of [['game1',5,0],['game2',4,2],['game2',5,2],['game2',5,3],['game2',6,3]]){
  const name=`${mode}/${capacity}/${securityCount}`;
  const host=await api(null,'/guest',{}),friend=await api(null,'/guest',{});
  const initial=(await api(host,'/rooms',{mode,capacity,securityCount})).room;
  const path=`/rooms/${initial.id}/`;
  check(name+' leaves slots empty before start',initial.members.length===1);
  await api(friend,'/join',{code:initial.code});
  await api(friend,path+'start',{seconds:60},403);
  await api(host,path+'start',{seconds:30},400);
  check(name+' rejected start does not add bots',rooms.rooms.get(initial.id).members.size===2);
  const started=(await api(host,path+'start',{seconds:60})).room;
  const bots=started.members.filter(m=>m.bot);
  check(name+' fills only missing seats',bots.length===capacity-2&&started.members.length===capacity&&bots.every(m=>m.nickname&&m.ready));
  const retry=(await api(host,path+'start',{seconds:90})).room;
  check(name+' retry keeps the same bots',JSON.stringify(bots)===JSON.stringify(retry.members.filter(m=>m.bot))&&retry.seconds===60);
  const h=(await api(host,path+'draw',{})).room,f=(await api(friend,path+'draw',{})).room;
  check(name+' two independent humans receive lottery',mode==='game1'?!!h.me.role&&!!f.me.role:!!h.me.team&&!!f.me.team);
  const members=[...rooms.rooms.get(initial.id).members.values()];
  if(mode==='game1')check(name+' full role quotas',members.filter(m=>m.role==='chief').length===1&&members.filter(m=>m.role==='insider').length===2&&members.filter(m=>m.role==='engineer').length===2);
  else check(name+' full team quotas',members.filter(m=>m.team==='security').length===securityCount&&members.filter(m=>m.team==='hacker').length===capacity-securityCount);
  check(name+' private bot roles and scopes are not exposed',h.members.every(m=>!('role' in m)&&!('scope' in m)));
  await api({token:bots[0].id},path+'events',undefined,503);
  await api({token:'guest_'+bots[0].id},path+'events',undefined,401);
  assert.throws(()=>rooms.member(initial.id,{id:bots[0].id}),e=>e.status===403);
  assert.throws(()=>rooms.join({id:bots[0].id},initial.code),e=>e.status===403);
  check(name+' bot identity cannot authenticate or receive chat',true);
  const newcomer=await api(null,'/guest',{});await api(newcomer,'/join',{code:initial.code},409);
  check(name+' no joining after start',true);
  now+=120001;await api(host,path+'events',undefined,404);
  check(name+' bots cannot keep abandoned room alive',!rooms.rooms.has(initial.id));
 }
 const host=await api(null,'/guest',{}),friend=await api(null,'/guest',{});
 const room=(await api(host,'/rooms',{mode:'game1',capacity:5})).room,path=`/rooms/${room.id}/`;
 await api(host,path+'start',{seconds:120});
 const reset=(await api(host,path+'restart',{})).room;
 check('restart removes bots and resets human state',reset.members.length===1&&!reset.me.ready&&!reset.me.role&&reset.phase==='waiting');
 await api(friend,'/join',{code:room.code});await api(host,path+'start',{seconds:90});
 now+=120001;rooms.rooms.get(room.id).members.get(friend.user.id).seen=now;
 const next=(await api(friend,path+'events')).room;
 check('expired host transfers to a human, never a bot',next.owner===friend.user.id);
 check('bots remain while a human is connected',next.members.filter(m=>m.bot).length===3);
 await api(friend,path+'leave',{});
 check('last human leaving destroys room and bots',!rooms.rooms.has(room.id));
 await mkdir('qa/bots_guide_20261102',{recursive:true});
 await writeFile('qa/bots_guide_20261102/api.json',JSON.stringify({passed:checks.length,checks},null,2));
 console.log('BOT_LOBBY_API',checks.length,'passed');
}finally{await new Promise(r=>server.close(r));}
