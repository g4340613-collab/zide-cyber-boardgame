import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {ChatRooms} from '../server/chat_core.mjs'
let now=Date.now()
function table(mode){
  const rooms=new ChatRooms({now:()=>now})
  const a={id:randomUUID(),nickname:'小林'},b={id:randomUUID(),nickname:'小張'}
  const r=rooms.create(a,{mode,capacity:mode==='game1'?5:4,securityCount:2})
  rooms.join(b,r.code)
  rooms.start(r.id,a,{seconds:60})
  rooms.draw(r.id,a)
  rooms.draw(r.id,b)
  const raw=rooms.rooms.get(r.id)
  const view=user=>rooms.poll(r.id,user).room.game
  const move=(user,action,extra={})=>{
    const g=raw.game,packet={match:r.match,round:g.round,stage:g.stage,id:randomUUID(),action,...extra}
    return rooms.move(r.id,user,packet).game
  }
  return {rooms,r,a,b,raw,view,move}
}
for(const mode of ['game1','game2']){
  const {rooms,r,a,b,raw,view,move}=table(mode)
  // Repeated polling replaces timeouts and never requires an idle player to submit a move.
  let observed=false
  for(let step=0;step<1800;step++){
    const u=view(a),v=view(b)
    assert.equal(u.round,v.round)
    assert.deepEqual(u.scores,v.scores)
    assert.deepEqual(u.events,v.events)
    assert.deepEqual(u.regions,v.regions)
    assert.ok(u.players.every((p,i)=>i===u.local_index||p.hand.length===0))
    if(u.state==='finished'){assert.equal(u.winner,v.winner);break}
    if(u.state==='playing'&&!raw.game.pending.length){
      for(const actor of [a,b]){
        const g=view(actor),p=g.players[g.local_index]
        if(g.state!=='playing'||g.pending||p.team!==g.active||p.done||!p.hand.length)continue
        const uid=p.hand[0].uid
        assert.throws(()=>move(actor,'play',{uid:'not-my-card'}))
        const other=view(actor===a?b:a)
        move(actor,'play',{uid})
        const seen=view(actor===a?b:a)
        assert.ok(seen.version>other.version)
        if(mode==='game1'&&seen.state==='playing')assert.ok(seen.played.every(c=>c.asset==='defense'))
        if(mode==='game2')assert.ok(seen.played.some(c=>c.uid===uid))
        observed=true
      }
    }
    now+=4000
    // Keep every human's membership alive.
    rooms.poll(r.id,b)
  }
  assert.ok(observed)
  assert.equal(view(a).state,'finished')
  const endedAt=view(a).version
  assert.throws(()=>move(b,'next'))
  assert.equal(view(b).version,endedAt)
  console.log(mode,'two seats observed the same win after',view(a).round,'rounds')
}
for(const stop of ['end','leave']){
  const {rooms,r,a,b,move,view}=table('game2')
  if(stop==='end')move(b,'end')
  else rooms.leave(r.id,b)
  assert.equal(view(a).state,'ended')
  assert.throws(()=>move(a,'begin'))
}
