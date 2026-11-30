import {randomInt, randomUUID} from 'node:crypto'
import {readFileSync} from 'node:fs'

const data = name => JSON.parse(readFileSync(new URL('../data/' + name + '.json', import.meta.url)))
const rules = data('card_rules')
const special = data('special_rules').cards
const seats = data('room').active_seats
const teamName = {security:'資安團隊', hacker:'駭客團隊', insider:'內鬼'}
const assets = {
  event:Object.keys(rules.events), special:Object.keys(special),
  attack:Object.keys(rules.technical).filter(id => id.startsWith('attack_')),
  defense:Object.keys(rules.technical).filter(id => id.startsWith('defense_'))
}
assets.mixed = [...assets.defense, 'root_001']
const other = team => team === 'security' ? 'hacker' : 'security'
function requireRule(test, message) {
  if (!test) throw Object.assign(new Error(message), {status:409})
}
function shuffle(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i+1)
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
function draw(g, kind) {
  if (!g.decks[kind]?.length) g.decks[kind] = shuffle(assets[kind])
  return {asset:g.decks[kind].pop(), uid:randomUUID(), kind:kind === 'mixed' ? 'defense' : kind}
}
const held = (g,p) => g.specials[p.team]
const restricted = (g,p) => g.effects.some(e => e.type === 'restrict' && e.target === p.index)
const quota = (g,p) => restricted(g,p) ? 0 : p.role === 'chief' && g.effects.some(e => e.type === 'restrict') ? 2 : 1
const cardPool = (g,p) => g.mode === 'game1' ? 'mixed' : p.team === 'security' ? 'defense' : 'attack'
const handSize = (g,p) => g.mode === 'game1' ? 5 : g.players.filter(x => x.team === p.team).length === 2 ? 6 : 4
const rule = g => rules.events[g.events[g.selected]?.asset]
const requirements = (g,team) => rule(g)?.[team==='security'?'defense':'attack'] || []
const canSpecial = (g,p) => g.mode === 'game1' ? p.role === 'chief' : p.team === g.first
const canCounter = (g,p) => (g.mode !== 'game1' || p.role === 'chief') && held(g,p).some(c=>c.asset==='special_003')
function clock(g,state,now,ms=g.seconds*1000) {
  g.state=state
  g.deadline=now+ms
}
export function initialize(room,now) {
  if(room.game || room.phase!=='drawing' || [...room.members.values()].some(m=>!(m.role||m.team)))return
  const g=room.game={mode:room.mode,seconds:room.seconds,version:1,round:1,stage:'',state:'ready',rounds:[],scores:{security:0,hacker:0},regions:{},winner:'',decks:{},specials:{security:[],hacker:[]},discard:[],players:[],receipts:{},notice:'全員已抽選身分',effects:[],pending:[],specialLog:[],events:[],played:[]}
  const appearances=shuffle([0,1,2,3,4,5])
  for(const m of room.members.values()){
    const index=g.players.length
    g.players.push({id:m.id,index,seat:seats[room.capacity][index],appearance:appearances[index],nickname:m.nickname,team:m.team||'security',role:m.role||m.team,bot:!!m.bot,hand:[],audit:[]})
  }
  for(const p of g.players)for(let i=0;i<handSize(g,p);i++)p.hand.push(draw(g,cardPool(g,p)))
  for(const team of room.mode==='game1'?['security']:['security','hacker'])g.specials[team].push(draw(g,'special'))
  g.initialSpecial=g.specials.security[0].asset
  for(let i=0;i<(room.mode==='game1'?1:4);i++)g.events.push(draw(g,'event'))
  prepare(g,now)
  for(const team of Object.keys(g.specials)){
    const p=g.players.find(p=>p.team===team && (g.mode!=='game1'||p.role==='chief'))
    if(p)triggers(g,p,now)
  }
  room.revision++
}
function prepare(g,now){
  g.first=g.round%2?'hacker':'security'
  g.active=g.mode==='game1'?'security':g.first
  g.selected=g.mode==='game1'?0:-1
  g.stage='ready'
  g.played=[]
  g.effects=[]
  g.pending=[]
  g.specialLog=[]
  g.firstCoverage={}
  g.result={}
  g.bought=false
  g.ballots={}
  for(const p of g.players){
    p.count=0
    p.done=false
    p.audit=[]
    if(p.bot && g.mode==='game1')g.ballots[p.id]=!!randomInt(2)
  }
  clock(g,'ready',now,15000)
}
function begin(g,now){
  g.stage=g.mode==='game1'?'defense':'select'
  clock(g,g.mode==='game1'?'playing':'selecting',now)
}
function select(g,index,now){
  requireRule(Number.isInteger(index)&&!!g.events[index],'請選擇桌上的事件')
  g.selected=index
  g.stage='first'
  clock(g,'playing',now)
}
function play(g,p,uid){
  requireRule(p.team===g.active&&!p.done&&!restricted(g,p),'目前無法出牌')
  const i=p.hand.findIndex(c=>c.uid===uid)
  requireRule(i>=0,'這張牌已不在手上')
  const [card]=p.hand.splice(i,1)
  g.played.push({...card,team:p.team})
  p.count++
  if(g.mode==='game1')p.done=p.count>=quota(g,p)
  g.notice=g.mode==='game1'?'一位玩家已交蓋牌':p.nickname+' 已出「'+(rules.technical[card.asset]?.label||'ROOT')+'」'
}
function coverage(g,team){
  const required=[...requirements(g,team)]
  for(const e of g.effects.filter(e=>e.team===team)){
    if(e.type==='ransom')required.push(e.method||requirements(g,team)[randomInt(requirements(g,team).length)])
    if(e.type==='reduce'&&required.includes(e.method))required.splice(required.indexOf(e.method),1)
  }
  const cards=g.played.filter(c=>c.team===team).map(c=>c.asset)
  const missing=[],substituted=[]
  for(const id of required){
    if(cards.includes(id))cards.splice(cards.indexOf(id),1)
    else missing.push(id)
  }
  for(const id of cards)if(id==='root_001'&&missing.length)substituted.push(missing.shift())
  return {complete:!missing.length,required,missing,substituted}
}
function settle(g,team,details,now){
  const event=rule(g), region=event.region,previous=g.regions[region]||''
  const defended=g.mode==='game1'
  const protectedRegion=g.effects.some(e=>e.type==='shield'&&e.team===other(team))
  let points=event.score
  for(const e of g.effects.filter(e=>e.team===team)){
    if(e.type==='bonus')points++
    if(['reduce','penalty'].includes(e.type))points--
  }
  points=defended&&team!=='security'?0:Math.max(0,points)
  g.scores[team]+=points
  if(!protectedRegion&&(!defended||team==='hacker'))g.regions[region]=team
  if(defended&&g.scores.security>=15)g.winner='security'
  else if(Object.values(g.regions).filter(t=>t===team).length>=3)g.winner=defended?'insider':team
  g.result={...details,round:g.round,event:g.events[g.selected].asset,region,winning_team:team,points,base_points:event.score,protected:protectedRegion,previous_owner:previous,owner:g.regions[region]||'',scores:{...g.scores},regions:{...g.regions},winner:g.winner,special_effects:[...g.specialLog]}
  g.rounds.push(g.result)
  if(defended)g.played=shuffle(g.played)
  g.stage='review'
  g.active=''
  clock(g,g.winner?'finished':'review',now,12000)
  g.notice=g.winner?teamName[g.winner]+'獲勝，遊戲結束':'本輪已結算'
}
function finishStage(g,now){
  const result=coverage(g,g.active)
  if(g.mode==='game1'){
    settle(g,result.complete?'security':'hacker',{success:result.complete,defense:result,reason:result.complete?'defended':'infected'},now)
  }else if(g.stage==='first'&&result.complete){
    g.firstCoverage=result
    g.active=other(g.first)
    g.stage='response'
    clock(g,'playing',now)
    g.notice='輪到'+teamName[g.active]+'回應'
  }else{
    const first=g.stage==='first'
    settle(g,first?other(g.first):result.complete?g.active:g.first,{first_team:g.first,first:first?result:g.firstCoverage,response:first?{}:result,reason:first?'first_shortage':result.complete?'response_complete':'response_shortage'},now)
  }
}
function next(g,now){
  for(const p of g.players){
    g.discard.push(...p.hand.filter(c=>c.temporary))
    p.hand=p.hand.filter(c=>!c.temporary)
    const amount=g.mode==='game1'?1:Math.max(0,handSize(g,p)-p.hand.length)
    for(let i=0;i<amount;i++)p.hand.push(draw(g,cardPool(g,p)))
  }
  g.discard.push(...g.played)
  g.events[g.selected]=draw(g,'event')
  g.round++
  prepare(g,now)
  g.notice='第 '+g.round+' 輪準備'
}
function queueEffect(g,p,c,options,now){
  if(!g.pending.length)g.paused=now
  g.pending.push({card:c,actor:p.index,options,depth:0,until:now+6000})
  g.specialLog.push(teamName[p.team]+' 使用 '+special[c.asset].label)
  g.notice=g.specialLog.at(-1)
}
function triggers(g,p,now){
  for(const c of [...held(g,p)])if(special[c.asset].trigger){
    held(g,p).splice(held(g,p).indexOf(c),1)
    queueEffect(g,p,c,{},now)
  }
}
function specialPlay(g,p,uid,o,now){
  const c=held(g,p).find(c=>c.uid===uid)
  requireRule(c&&canSpecial(g,p)&&!g.played.length&&['ready','selecting','playing'].includes(g.state),'目前無法使用此特殊卡')
  const type=special[c.asset].effect
  const targetEffects=['redraw','restrict','draw_two','audit']
  const allowed=targetEffects.includes(type)?['target']:({recover:['uid'],reduce:['method'],exchange:['uids']}[type]||[])
  requireRule(Object.keys(o).every(key=>allowed.includes(key)),'特殊卡操作內容不正確')
  requireRule(type!=='counter'&&!special[c.asset].trigger&&(type!=='refresh'||g.state==='ready'),'此卡尚未到使用時機')
  if(targetEffects.includes(type))requireRule(Number.isInteger(o.target)&&g.players[o.target]&&!(type==='restrict'&&g.players[o.target].role==='chief'),'請指定有效玩家')
  if(type==='reduce')requireRule(requirements(g,p.team).includes(o.method),'請選擇本事件的需求')
  if(type==='recover')requireRule(g.discard.some(c=>c.uid===o.uid&&!c.temporary&&c.kind===(p.team==='hacker'?'attack':'defense')),'請選擇可回收的牌')
  if(type==='exchange')requireRule(Array.isArray(o.uids)&&o.uids.length===2&&new Set(o.uids).size===2&&o.uids.every(uid=>p.hand.some(c=>c.uid===uid)),'請選擇自己手上兩張不同的牌')
  held(g,p).splice(held(g,p).indexOf(c),1)
  queueEffect(g,p,c,o,now)
}
function resolveEffect(g,now,choice=0){
  const q=g.pending[0],p=g.players[q.actor],o=q.options,t=g.players[o.target]
  const type=special[q.card.asset].effect
  if(q.depth%2===0){
    if(type==='forecast'){
      if(!q.preview){q.preview=[draw(g,'event'),draw(g,'event')];q.until=now+12000;return}
      g.decks.event.unshift(q.preview[1-choice].asset)
      g.decks.event.push(q.preview[choice].asset)
    }else if(type==='refresh')g.events=g.events.map(()=>draw(g,'event'))
    else if(type==='recover'){
      const [c]=g.discard.splice(g.discard.findIndex(c=>c.uid===o.uid),1)
      p.hand.push({...c,temporary:true})
    }else if(type==='draw_two')t.hand.push(draw(g,cardPool(g,t)),draw(g,cardPool(g,t)))
    else if(type==='audit')p.audit=[...t.hand,...(t.role==='chief'?held(g,t):[])]
    else if(type==='redraw'||type==='blackout'){
      for(const target of type==='redraw'?[t]:g.players.filter(x=>g.mode==='game1'||x.team===p.team)){
        g.discard.push(...target.hand)
        target.hand=target.hand.map(()=>draw(g,cardPool(g,target)))
      }
    }else if(type==='exchange'){
      g.discard.push(...p.hand.filter(c=>o.uids.includes(c.uid)))
      p.hand=p.hand.filter(c=>!o.uids.includes(c.uid))
      p.hand.push({asset:'root_001',uid:randomUUID(),kind:p.team==='hacker'?'attack':'defense',special_root:true})
    }else g.effects.push({type,effect:type,team:p.team,round:g.round,uid:q.card.uid,asset:q.card.asset,...o})
  }
  g.pending.shift()
  if(!g.pending.length)g.deadline+=now-g.paused
  else g.pending[0].until=now+6000
}
function buy(g,p,now){
  requireRule(!g.bought&&g.scores[p.team]>=2,'本輪無法購買')
  g.bought=true
  g.scores[p.team]-=2
  const c=draw(g,'special')
  if(g.mode==='game1')c.asset=shuffle(assets.special.filter(a=>a!==g.initialSpecial))[0]
  held(g,p).push(c)
  triggers(g,p,now)
}
export function tick(room,now) {
  const g=room.game
  if(!g||g.state==='finished'||g.state==='ended')return
  let changed=false
  if(g.pending.length){
    const q=g.pending[0]
    if(now>=q.until||(!q.preview&&!g.players.some(p=>!p.bot&&canCounter(g,p)))){resolveEffect(g,now);changed=true}
  }else if(g.state==='ready'&&now>=g.deadline){begin(g,now);changed=true}
  else if(g.state==='review'&&now>=g.deadline){next(g,now);changed=true}
  else if(g.state==='selecting'&&(now>=g.deadline||!g.players.some(p=>p.team===g.active&&!p.bot))){
    select(g,randomInt(g.events.length),now);changed=true
  }else if(g.state==='playing'){
    for(const p of g.players.filter(p=>p.team===g.active&&!p.done)){
      if(!restricted(g,p)&&p.hand.length&&!p.bot&&now<g.deadline)continue
      while(p.count<quota(g,p)&&p.hand.length&&!restricted(g,p))play(g,p,p.hand[randomInt(p.hand.length)].uid)
      p.done=true
      changed=true
    }
    if(g.players.filter(p=>p.team===g.active).every(p=>p.done)){finishStage(g,now);changed=true}
  }
  if(changed){g.version++;room.revision++}
}
export function command(room,user,input,now){
  const g=room.game,p=g?.players.find(p=>p.id===user.id)
  requireRule(p&&input.match===room.match,'請重新取得目前牌局')
  requireRule(typeof input.id==='string'&&/^[a-f0-9-]{36}$/i.test(input.id),'操作識別碼不正確')
  if(g.receipts[p.id]===input.id)return
  const {action,options:o={}}=input
  requireRule(o && typeof o==='object'&&!Array.isArray(o),'操作內容不正確')
  requireRule(input.round===g.round&&input.stage===g.stage&&!['finished','ended'].includes(g.state),'桌面已更新')
  const q=g.pending[0]
  if(action==='end'){
    g.state='ended';g.stage='ended';g.pending=[];g.notice=p.nickname+' 已結束本局'
  }else if(q){
    requireRule(input.effect===q.card.uid&&input.depth===q.depth,'特殊效果已更新')
    if(action==='counter'){
      requireRule(!q.preview&&canCounter(g,p),'無法反制')
      held(g,p).splice(held(g,p).findIndex(c=>c.asset==='special_003'),1)
      q.depth++;q.until=now+6000
      g.notice=teamName[p.team]+' 使用特權升級'
      g.specialLog.push(g.notice)
    }else{
      requireRule(action==='forecast'&&q.preview&&p.index===q.actor&&[0,1].includes(o.index),'請等待特殊效果')
      resolveEffect(g,now,o.index)
    }
  }else if(action==='special')specialPlay(g,p,input.uid,o,now)
  else if(action==='ransom'){
    const e=g.effects.find(e=>e.uid===input.uid&&e.type==='ransom'&&e.team===p.team)
    requireRule(g.state==='playing'&&g.active===p.team&&e&&requirements(g,p.team).includes(o.method),'無法更改額外需求')
    e.method=o.method
  }else if(action==='vote'){
    requireRule(g.mode==='game1'&&g.state==='ready'&&g.scores.security>=2&&!g.bought&&!(p.id in g.ballots)&&typeof o.yes==='boolean','無法投票')
    g.ballots[p.id]=o.yes
    const votes=Object.values(g.ballots)
    if(votes.length===g.players.length&&votes.filter(Boolean).length>votes.length/2)buy(g,g.players.find(x=>x.role==='chief'),now)
  }else if(action==='buy'){
    requireRule(g.mode==='game2'&&canSpecial(g,p)&&g.state==='ready','目前無法購買')
    buy(g,p,now)
  }else if(action==='begin'){
    requireRule(g.state==='ready'&&room.owner===p.id,'等待房主或準備倒數')
    requireRule(!(g.mode==='game1'&&g.scores.security>=2&&Object.keys(g.ballots).length<g.players.length),'等待其他玩家投票')
    begin(g,now)
  }else if(action==='select'){
    requireRule(g.state==='selecting'&&g.active===p.team,'等待先行隊伍選擇')
    select(g,o.index,now)
  }else if(action==='play'||action==='done'){
    requireRule(g.state==='playing'&&g.active===p.team&&!p.done,'現在無法交牌')
    if(action==='play')play(g,p,input.uid)
    else{requireRule(g.mode==='game2','請先出牌');p.done=true}
  }else if(action==='next'){
    requireRule(g.state==='review','回合尚未結算')
    next(g,now)
  }else requireRule(false,'沒有這項操作')
  g.receipts[p.id]=input.id
  g.version++;room.revision++
  tick(room,now)
}
export function matchView(room,id,now){
  const g=room.game
  if(!g)return null
  const p=g.players.find(p=>p.id===id)
  if(!p)return null
  const revealed=['finished','ended'].includes(g.state)
  const q=g.pending[0]
  return {version:g.version,round:g.round,state:g.state,stage:g.stage,active:g.active,first:g.first,selected:g.selected,remaining:Math.max(0,g.deadline-(q?g.paused:now)),events:g.events,played:g.played.map((c,i)=>g.mode==='game1'?(g.state==='review'||revealed?{uid:'table_'+i,asset:c.asset,kind:c.kind}:{uid:'table_'+i,asset:'defense',kind:'defense'}):c),scores:g.scores,regions:g.regions,winner:g.winner,result:g.result,rounds:g.rounds,notice:g.notice,local_index:p.index,
    players:g.players.map(x=>({seat:x.seat,appearance:x.appearance,nickname:x.nickname,team:x.team,role:x===p||revealed||g.mode==='game2'||x.role==='chief'?x.role:'hidden',hand:x===p?x.hand:[],hand_count:x.hand.length,specials:x===p&&x.role==='chief'?held(g,p):[],done:x.done,count:x.count})),
    specials:g.mode==='game2'||p.role==='chief'?held(g,p):[],effects:g.effects,log:g.specialLog,discard:g.discard.filter(c=>!c.temporary).slice(-200),audit:p.audit,canCounter:!!q&&!q.preview&&canCounter(g,p),pending:q?{asset:q.card.asset,uid:q.card.uid,depth:q.depth,preview:q.actor===p.index?q.preview||[]:[]}:null,canVote:g.mode==='game1'&&g.state==='ready'&&g.scores.security>=2&&!(p.id in g.ballots)&&!g.bought,canBuy:g.mode==='game2'&&g.state==='ready'&&g.first===p.team&&g.scores[p.team]>=2&&!g.bought}
}
