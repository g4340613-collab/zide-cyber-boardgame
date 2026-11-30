import { randomUUID, randomInt, createHash } from 'node:crypto';
import { initialize, command, matchView, tick } from './match.mjs'
import { messageText } from '../shared/chat_text.js';
export class ChatError extends Error { constructor(status,message){super(message);this.status=status;} }
const fail = (status,message) => {throw new ChatError(status,message);};
export class ChatRooms {
  constructor({now=()=>Date.now(),rateCount=5,rateWindow=5000,reconnectMs=120000,roomIdleMs=1800000,maxRooms=100}={}) {
    Object.assign(this,{now,rateCount,rateWindow,reconnectMs,roomIdleMs,maxRooms});
    this.rooms=new Map(); this.rates=new Map();
  }
  create(user,{mode,capacity,securityCount}) {
    this.sweep();
    if(!['game1','game2'].includes(mode) || !(mode==='game1'?capacity===5:[4,5,6].includes(capacity)))fail(400,'人數或模式不正確');
    const n=mode==='game1'?0:capacity===4?2:capacity===6?3:securityCount;
    if(mode==='game2' && ![2,3].includes(n))fail(400,'請選擇五人分隊配置');
    if(this.rooms.size>=this.maxRooms)fail(503,'房間已滿，請稍後再試');
    if([...this.rooms.values()].filter(r=>r.owner===user.id).length>=3)fail(429,'每人最多建立三個房間');
    const id=randomUUID(),code=randomUUID().replaceAll('-','').slice(0,10).toUpperCase();
    const room={id,code,mode,capacity,securityCount:n,owner:user.id,phase:'waiting',seconds:60,revision:1,match:randomUUID(),members:new Map(),seq:0,messages:{all:[],security:[],hacker:[]},dedup:new Map(),touched:this.now()};
    room.members.set(user.id,{id:user.id,nickname:user.nickname,team:null,floor:0,teamFloor:0,scope:randomUUID(),seen:this.now()});
    this.rooms.set(id,room);return this.state(room,user.id);
  }
  join(user,code) {
    this.sweep();const room=[...this.rooms.values()].find(r=>r.code===code);if(!room)fail(404,'找不到房間或房間已關閉');
    if(room.members.get(user.id)?.bot)fail(403,'機器人席位不可登入');
    if(!room.members.has(user.id)) {
      if(room.phase!=='waiting')fail(409,'遊戲已開始，請等待下一局');
      if(room.members.size>=room.capacity)fail(409,'房間已滿');
      room.revision++;room.members.set(user.id,{id:user.id,nickname:user.nickname,team:null,floor:room.seq,teamFloor:room.seq,scope:randomUUID(),seen:this.now()});
    }
    room.members.get(user.id).seen=this.now();room.touched=this.now();
    return this.state(room,user.id);
  }
  member(id,user) {
    this.sweep();const room=this.rooms.get(id);if(!room)fail(404,'房間已關閉');
    const member=room.members.get(user.id);if(!member || member.bot)fail(403,'你不是此房間成員');
    member.seen=this.now();room.touched=this.now();return {room,member};
  }
  state(room,id) {
    const m=room.members.get(id);
    return {id:room.id,code:room.code,mode:room.mode,capacity:room.capacity,securityCount:room.securityCount,match:room.match,owner:room.owner,phase:room.phase,seconds:room.seconds,revision:room.revision,game:matchView(room,id,this.now()),me:{id:m.id,nickname:m.nickname,team:m.team,role:m.role||null,ready:!!m.ready,scope:m.scope},members:[...room.members.values()].map(({id,nickname,team,ready,bot})=>({id,nickname,team,ready:!!ready,bot:!!bot}))};
  }
  ready(id,user) {
    const {room,member}=this.member(id,user);
    if(room.phase!=='waiting')fail(409,'本局已開始');
    if(!member.ready){member.ready=true;room.revision++;}
    return this.state(room,user.id);
  }
  start(id,user,{seconds}={}) {
    const {room}=this.member(id,user);
    if(room.owner!==user.id)fail(403,'只有房主可以開始遊戲');
    if(![60,90,120].includes(seconds))fail(400,'每階段請選擇 60、90 或 120 秒');
    if(room.phase==='drawing')return this.state(room,user.id);
    if([...room.members.values()].some(m=>this.now()-m.seen>15000))fail(409,'有玩家暫時離線，請等待重新連線');
    // Fill only when the owner starts, leaving empty seats available to friends beforehand.
    while(room.members.size<room.capacity){
      const id='bot:'+randomUUID(),number=[...room.members.values()].filter(m=>m.bot).length+1;
      room.members.set(id,{id,nickname:`機器人 ${number}`,bot:true,ready:true,team:null,role:null,floor:room.seq,teamFloor:room.seq,scope:randomUUID(),seen:this.now()});
    }
    for(const member of room.members.values())if(member.bot)this.assign(room,member);
    room.phase='drawing';room.seconds=seconds;room.revision++;
    return this.state(room,user.id);
  }
  draw(id,user) {
    const {room,member}=this.member(id,user);
    if(room.phase!=='drawing')fail(409,'等待房主開始遊戲');
    this.assign(room,member);
    initialize(room,this.now());
    return this.state(room,user.id);
  }
  move(id,user,input) {
    const {room}=this.member(id,user)
    tick(room,this.now())
    command(room,user,input,this.now())
    return this.state(room,user.id)
  }
  assign(room,member) {
    if(room.mode==='game1'){
      if(!member.role){
        const pool=['chief','insider','insider','engineer','engineer'];
        for(const m of room.members.values())if(m.role)pool.splice(pool.indexOf(m.role),1);
        if(!pool.length)fail(409,'沒有可用身分卡');
        member.role=pool[randomInt(pool.length)];room.revision++;
      }
      return;
    }
    if(!member.team){
      const taken=[...room.members.values()],pool=[];
      for(const [team,limit] of [['security',room.securityCount],['hacker',room.capacity-room.securityCount]])for(let n=taken.filter(m=>m.team===team).length;n<limit;n++)pool.push(team);
      if(!pool.length)fail(409,'沒有可用標記');
      this.setTeam(room.id,member.id,pool[randomInt(pool.length)]);
    }
  }
  // Trusted game-server integration only. Intentionally NOT exposed by the public HTTP API.
  setTeam(id,userId,team) {
    const room=this.rooms.get(id),m=room?.members.get(userId);
    if(!m || room.mode!=='game2' || ![null,'security','hacker'].includes(team))fail(400,'無效成員或陣營');
    if(m.team!==team){room.revision++;m.team=team;m.teamFloor=room.seq;m.scope=randomUUID();}
  }
  renew(id,user) {
    const {room,member}=this.member(id,user);room.revision++;member.floor=room.seq;member.teamFloor=room.seq;member.scope=randomUUID();
    return this.state(room,user.id);
  }
  restart(id,user) {
    const {room}=this.member(id,user);if(room.owner!==user.id)fail(403,'只有房主可開啟新對局');
    delete room.game;room.revision++;room.phase='waiting';room.match=randomUUID();room.messages={all:[],security:[],hacker:[]};room.dedup.clear();
    for(const [uid,m] of room.members)if(m.bot)room.members.delete(uid);
    for(const m of room.members.values()){m.floor=room.seq;m.teamFloor=room.seq;m.team=null;m.role=null;m.ready=false;m.scope=randomUUID();}
    return this.state(room,user.id);
  }
  poll(id,user,position=0) {
    const cursor=typeof position==='number'?position:position.cursor
    const {room,member}=this.member(id,user);
    if(!Number.isSafeInteger(cursor)||cursor<0||cursor>room.seq)fail(400,'無效同步位置');
    tick(room,this.now())
    const all=room.messages.all.filter(m=>m.seq>Math.max(cursor,member.floor));
    const team=member.team?room.messages[member.team].filter(m=>m.seq>Math.max(cursor,member.floor,member.teamFloor)):[];
    const state=this.state(room,user.id)
    if(state.game && position.match===room.match && position.version===state.game.version){
      state.gameVersion=state.game.version
      state.remaining=state.game.remaining
      delete state.game
    }
    return {room:state,cursor:room.seq,messages:[...all,...team].sort((a,b)=>a.seq-b.seq).map(({team,...m})=>m)};
  }
  send(id,user,input) {
    const {room,member}=this.member(id,user);
    if(input.match!==room.match || input.scope!==member.scope)fail(409,'成員資格或對局已變更，請重新選擇頻道');
    if(!['all','team'].includes(input.channel) || (input.channel==='team' && (room.mode!=='game2'||!member.team)))fail(403,'沒有此頻道權限');
    if(typeof input.id!=='string'||!/^[a-f0-9-]{36}$/i.test(input.id))fail(400,'無效訊息識別碼');
    let text;try{text=messageText(input.text);}catch(error){fail(400,error.message);}
    const key=`${user.id}:${input.id}`,prior=room.dedup.get(key);
    const fingerprint=createHash('sha256').update(text).digest('hex');
    if(prior){
      if(prior.channel!==input.channel||prior.fingerprint!==fingerprint||prior.scope!==member.scope)fail(409,'重送內容不一致');
      const saved=room.messages[prior.team||'all'].find(m=>m.id===prior.messageId);
      if(!saved)fail(409,'此訊息先前已送達，現已超出暫存範圍，不會重送');
      const {team: _team,...message}=saved;return {message};
    }
    const times=(this.rates.get(user.id)||[]).filter(t=>this.now()-t<this.rateWindow);
    if(times.length>=this.rateCount)fail(429,'傳送太頻繁，請稍後再試');
    if(room.dedup.size>=10000)fail(429,'此對局訊息已達上限，請開始新對局');
    times.push(this.now());this.rates.set(user.id,times);
    const team=input.channel==='team'?member.team:null;
    const message={id:randomUUID(),seq:++room.seq,channel:input.channel,sender:user.id,nickname:member.nickname,time:new Date(this.now()).toISOString(),text};
    const list=room.messages[team||'all'];list.push({...message,team});if(list.length>200)list.shift();
    room.dedup.set(key,{channel:input.channel,fingerprint,scope:member.scope,team,messageId:message.id});return {message};
  }
  leave(id,user) {
    const {room}=this.member(id,user);this.departure(room,user.id);room.members.delete(user.id);room.revision++;
    const humans=[...room.members.values()].filter(m=>!m.bot);
    if(!humans.length)this.rooms.delete(id);
    else if(room.owner===user.id)room.owner=humans[0].id;
    return {ok:true};
  }
  destroy(id,user) {
    const {room}=this.member(id,user);if(room.owner!==user.id)fail(403,'只有房主可關閉房間');
    this.rooms.delete(id);return {ok:true};
  }
  departure(room,id) {
    const g=room.game
    if(g && !['ended','finished'].includes(g.state)){
      g.state='ended';g.stage='ended';g.pending=[];g.version++
      g.notice=room.members.get(id).nickname+' 已離桌，本局結束'
    } else if(!g && room.phase==='drawing'){
      room.phase='waiting';room.match=randomUUID()
      for(const [key,m] of room.members){if(m.bot)room.members.delete(key);else {m.role=null;m.team=null;m.ready=false;m.scope=randomUUID();m.teamFloor=room.seq}}
    }
  }
  sweep() {
    const now=this.now();
    for(const [id,room] of this.rooms){
      for(const [uid,m] of room.members)if(!m.bot && now-m.seen>this.reconnectMs){this.departure(room,uid);room.members.delete(uid);room.revision++;}
      const humans=[...room.members.values()].filter(m=>!m.bot);
      if(!humans.length||now-room.touched>this.roomIdleMs)this.rooms.delete(id);
      else if(!room.members.has(room.owner))room.owner=humans[0].id;
    }
    for(const [id,times] of this.rates)if(!times.some(t=>now-t<this.rateWindow))this.rates.delete(id);
  }
}
