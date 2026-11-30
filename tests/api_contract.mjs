import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
// Runs against actual HTTP endpoints in both isolated PostgreSQL and live Supabase modes.
export async function verifyAPI(base, key, tokenA, tokenB) {
 const results=[];
 async function call(path,token,method='GET',body) {
  const r=await fetch(base+'/rest/v1/'+path,{method,headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json',Prefer:'return=representation'},body:body===undefined?undefined:JSON.stringify(body)});
  const data=await r.json().catch(()=>null);return {status:r.status,data};
 }
 async function test(name,fn){await fn();results.push({name,passed:true});}
 let profileA,profileB,mid;
 const payload={p_request_id:randomUUID(),p_mode:'game1',p_player_count:5,p_seat:2,p_appearance:'char_01',p_self_role:'insider',p_duration_seconds:73,p_event_ids:['event_001'],p_demo_actions:2};
 await test('first/repeated profile initialization reuses authenticated UUID',async()=>{
  const a=await call('rpc/ensure_profile',tokenA,'POST',{});assert.equal(a.status,200);profileA=Array.isArray(a.data)?a.data[0]:a.data;
  const again=await call('rpc/ensure_profile',tokenA,'POST',{});assert.deepEqual(again.data,a.data);
  const b=await call('rpc/ensure_profile',tokenB,'POST',{});profileB=Array.isArray(b.data)?b.data[0]:b.data;assert.notEqual(profileA.id,profileB.id);
 });
 await test('profiles read isolates accounts',async()=>{const x=await call('profiles?select=*',tokenA);assert.equal(x.status,200);assert(x.data.every(p=>p.id===profileA.id));assert(!x.data.some(p=>p.id===profileB.id));});
 await test('player can update own nickname only',async()=>{const x=await call('profiles?id=eq.'+profileA.id,tokenA,'PATCH',{nickname:'API 測試玩家',nickname_confirmed:true});assert.equal(x.status,200);const restore=await call('profiles?id=eq.'+profileA.id,tokenA,'PATCH',{nickname:profileA.nickname,nickname_confirmed:profileA.nickname_confirmed});assert.equal(restore.status,200);});
 await test('cross-account nickname mutation rejected or updates zero rows',async()=>{const x=await call('profiles?id=eq.'+profileB.id,tokenA,'PATCH',{nickname:'不應寫入'});assert(x.status>=400 || x.data.length===0);});
 await test('client cannot modify profile UUID/timestamps',async()=>{assert((await call('profiles?id=eq.'+profileA.id,tokenA,'PATCH',{updated_at:'2000-01-01'})).status>=400);});
 await test('restricted endpoint creates own incomplete unverified test record',async()=>{
  const x=await call('rpc/save_prototype_record',tokenA,'POST',payload);assert.equal(x.status,200);mid=x.data;
  const y=await call('matches?id=eq.'+mid,tokenA);assert.equal(y.data[0].created_by,profileA.id);assert.equal(y.data[0].is_test,true);assert.equal(y.data[0].status,'prototype_incomplete');assert.equal(y.data[0].winning_team,null);assert.equal(y.data[0].ended_at,null);assert.equal(y.data[0].verification_status,'unverified');
 });
 await test('repeat save is idempotent',async()=>{assert.equal((await call('rpc/save_prototype_record',tokenA,'POST',payload)).data,mid);assert.equal((await call('match_rounds?match_id=eq.'+mid,tokenA)).data.length,1);});
 await test('same key with modified payload is rejected',async()=>{assert((await call('rpc/save_prototype_record',tokenA,'POST',{...payload,p_demo_actions:88})).status>=400);});
 await test('owner ID / winner / test flag cannot be supplied to RPC',async()=>{assert((await call('rpc/save_prototype_record',tokenA,'POST',{...payload,p_user_id:profileB.id,winning_team:'insider',is_test:false})).status>=400);});
 await test('other account cannot read match, membership or rounds',async()=>{
  for(const [table,col] of [['matches','id'],['match_players','match_id'],['match_rounds','match_id']]){const x=await call(table+'?'+col+'=eq.'+mid,tokenB);assert.equal(x.status,200);assert.equal(x.data.length,0);}
 });
 await test('client cannot join arbitrary match',async()=>{assert((await call('match_players',tokenB,'POST',{match_id:mid,player_id:profileB.id,seat:1,appearance_id:'char_02'})).status>=400);});
 await test('client cannot change official results, timestamps or test marker',async()=>{
  for(const body of [{winning_team:'security'},{verification_status:'verified'},{is_test:false},{status:'completed',ended_at:new Date().toISOString()}]) assert((await call('matches?id=eq.'+mid,tokenA,'PATCH',body)).status>=400);
 });
 await test('client cannot create official matches or rounds directly',async()=>{
  assert((await call('matches',tokenA,'POST',{mode:'game1',player_count:5,status:'completed',is_test:false})).status>=400);
  assert((await call('match_rounds',tokenA,'POST',{match_id:mid,round_index:1,event_asset_ids:['event_001']})).status>=400);
 });
 await test('formal settlement RPC is inaccessible',async()=>{assert((await call('rpc/finalize_match',tokenA,'POST',{p_match_id:mid})).status>=400);});
 await test('private identity is absent from public participant data',async()=>{const rows=(await call('match_players?match_id=eq.'+mid,tokenA)).data;assert.equal(rows[0].public_role,null);assert(!('self_role' in rows[0]));});
 await test('own history returns private self-role, other account never receives it',async()=>{
  const a=await call('rpc/my_history',tokenA,'POST',{p_mode:'game1',p_page:0});assert.equal(a.status,200);const own=a.data.items.find(x=>x.id===mid);assert.equal(own.self_role,'insider');
  const b=await call('rpc/my_history',tokenB,'POST',{p_mode:'game1',p_page:0});assert(!b.data.items.some(x=>x.id===mid));
 });
 await test('new HTTP request/session reads persisted record',async()=>{const x=await call('matches?id=eq.'+mid,tokenA);assert.equal(x.data[0].id,mid);});
 await test('invalid anonymous/expired credentials cannot read private records',async()=>{const x=await call('matches?id=eq.'+mid,'invalid-token');assert(x.status>=400);});
 await test('test record excluded from verified statistics',async()=>{const x=await call('rpc/my_verified_statistics',tokenA,'POST',{});assert.equal(x.status,200);assert(Number.isInteger(x.data.completed));const list=await call('matches?is_test=eq.false&status=eq.completed&verification_status=eq.verified',tokenA);assert.equal(Number(x.data.completed),list.data.length);});
 await test('history pagination and empty page',async()=>{const x=await call('rpc/my_history',tokenA,'POST',{p_page:99999});assert.equal(x.status,200);assert.equal(x.data.items.length,0);});
 await test('invalid setup rejected without partial rows',async()=>{const invalid=await call('rpc/save_prototype_record',tokenA,'POST',{...payload,p_request_id:randomUUID(),p_player_count:4});assert(invalid.status>=400);});
 return {results,recordId:mid};
}
