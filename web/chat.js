import { icon, labelIcon } from './chat_icons.js';
import { ChatState, shouldSend } from './chat_state.js';
import { countCharacters } from '../shared/chat_text.js';
const model=new ChatState();
let callback=null,identity=null,guestToken='',epoch=0,timer=null,polling=false,composing=false,compositionEnded=0,gameMode='game1',busy=false,mutedByOverlay=false,inGame=false,sending=false,lastBearer='',lastUnread=-1,startedMatch='';
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const root=node('aside',undefined,'chat-root');root.id='chat-root';root.hidden=true;
root.setAttribute('aria-label','房間文字與語音聊天');
const toggle=node('button','聊天','chat-toggle');toggle.type='button';toggle.setAttribute('aria-expanded','false');root.append(toggle);
const panel=node('section',undefined,'chat-panel');panel.hidden=true;root.append(panel);
const header=node('header');header.append(node('strong','桌邊聊聊'));const close=node('button','收合');close.type='button';header.append(close);panel.append(header);
const status=node('p','加入房間，和同桌玩家聊聊。','chat-status');status.setAttribute('role','status');panel.append(status);
const roomBadge=node('div','','chat-room-badge');panel.append(roomBadge);
const joinArea=node('div',undefined,'chat-connect');
const mode={value:'game1'};
const capacity=node('select');capacity.setAttribute('aria-label','房間人數');for(const [v,t] of [['4:2','4 人　2 對 2'],['5:2','5 人　資安 2／駭客 3'],['5:3','5 人　資安 3／駭客 2'],['6:3','6 人　3 對 3']]){const o=node('option',t);o.value=v;capacity.append(o);}capacity.hidden=true;joinArea.append(capacity);
const create=node('button','建立房間','room-primary');labelIcon(create,'plus','建立房間');joinArea.append(create);
joinArea.append(node('div','或用房號加入','room-divider'));
const code=node('input');code.placeholder='輸入房號';code.setAttribute('aria-label','房號');code.maxLength=10;joinArea.append(code);
const join=node('button','加入房間');labelIcon(join,'door','加入房間');joinArea.append(join);
const roomTools=node('details');roomTools.append(node('summary','房間與成員'));panel.append(roomTools);
const roomInfo=node('div');roomTools.append(roomInfo);
const draw=node('button','抽取陣營');
const restart=node('button','全房開始新對局');
const leave=node('button','離開房間');roomTools.append(leave);
const voice=node('section',undefined,'chat-voice');panel.append(voice);
const voiceHeading=node('div',undefined,'chat-voice-heading');voiceHeading.append(node('strong','語音'),node('span','尚未接通','chat-unavailable'));voice.append(voiceHeading);
voice.title='語音媒體尚未接通。這些是獨立設定，文字聊天可使用。';
function selectVoice(title,field,symbol){const row=node('div',undefined,'chat-voice-row');const label=node('span',undefined,'chat-voice-label');labelIcon(label,symbol,title);const group=node('div',undefined,'chat-voice-options');group.setAttribute('role','group');group.setAttribute('aria-label',title);row.append(label,group);voice.append(row);return group;}
const mic=selectVoice('麥克風','mic','mic'),listen=selectVoice('收聽','listen','listen');
const tabs=node('div',undefined,'chat-tabs');tabs.setAttribute('role','tablist');panel.append(tabs);
const team=node('button','隊伍聊天'),all=node('button','全體聊天');team.setAttribute('role','tab');all.setAttribute('role','tab');tabs.append(team,all);
const messages=node('div',undefined,'chat-messages');messages.setAttribute('role','log');messages.setAttribute('aria-label','聊天訊息');messages.setAttribute('aria-live','polite');messages.tabIndex=0;panel.append(messages);
const more=node('button','有新訊息 ↓','chat-more');more.hidden=true;panel.append(more);
const form=node('form',undefined,'chat-compose');panel.append(form);
const target=node('label','傳送至：全體','chat-target');target.htmlFor='chat-input';form.append(target);
const input=node('textarea');input.id='chat-input';input.rows=2;input.maxLength=12000;input.placeholder='傳送至：全體';input.setAttribute('enterkeyhint','send');input.setAttribute('autocomplete','off');form.append(input);
const bottom=node('div',undefined,'chat-compose-bottom'),counter=node('span','0 / 300'),send=node('button','送出');send.type='submit';bottom.append(counter,send);form.append(bottom);
const failure=node('p','','chat-error');failure.setAttribute('role','alert');form.append(failure);
const retry=node('button','重試原訊息');retry.type='button';retry.hidden=true;form.append(retry);
const soundLabel=node('label',undefined,'chat-sound');const sound=node('input');sound.type='checkbox';soundLabel.append(sound,document.createTextNode('訊息提示音'));panel.append(soundLabel);
const voiceSummary=node('small','麥克風：關閉　收聽：關閉','chat-help');panel.append(voiceSummary);
labelIcon(close,'close','收合');labelIcon(send,'send','送出');labelIcon(leave,'door','離開房間');
document.body.append(root);
const gate=node('section',undefined,'room-gate');gate.hidden=true;gate.setAttribute('role','dialog');gate.setAttribute('aria-modal','true');gate.setAttribute('aria-label','遊戲房間');
const gateCard=node('div',undefined,'room-gate-card');gate.append(gateCard);
const gateHead=node('div',undefined,'room-gate-head');const gateEyebrow=node('span','一起入座','room-eyebrow'),gateTitle=node('h2','遊戲 1');const back=node('button','返回大廳','room-back');labelIcon(back,'close','返回');gateHead.append(gateEyebrow,back);gateCard.append(gateHead,gateTitle,node('p','建立一桌，或輸入朋友的房號。','room-subtitle'),joinArea);
const ready=node('div',undefined,'room-ready');gateCard.append(ready);
const roomNumber=node('div','','room-number');const copy=node('button','複製房號');labelIcon(copy,'copy','複製房號');ready.append(node('small','房號'),roomNumber,copy);
const roster=node('div',undefined,'room-roster');ready.append(roster);
const enter=node('button','準備入座','room-primary');labelIcon(enter,'door','準備入座');ready.append(enter);
const waitStatus=node('p','','room-wait-status');ready.append(waitStatus);
const stageTime=node('select');stageTime.setAttribute('aria-label','每階段時間');for(const value of [60,90,120]){const o=node('option',value+' 秒');o.value=value;stageTime.append(o);}
const timeRow=node('label',undefined,'room-time');timeRow.append(icon('clock'),node('span','每階段'),stageTime);ready.append(timeRow);
const startGame=node('button','開始遊戲','room-primary');labelIcon(startGame,'play','開始遊戲與抽選');ready.append(startGame);
const gateLeave=node('button','離開房間','room-leave');ready.append(gateLeave);
const gateError=node('p','','chat-error');gateError.setAttribute('role','status');gateCard.append(gateError);
document.body.append(gate);
function closeGate(){gate.hidden=true;emit({type:'focus',active:false});}
function renderGate(){
 if(gate.hidden)return;
 const r=model.room;gateTitle.textContent=(r?.mode||mode.value)==='game1'?'遊戲 1　資安防守戰':'遊戲 2　資安攻防戰';
 ready.hidden=!r;joinArea.hidden=!!r;capacity.hidden=mode.value!=='game2';
 if(!r)return;
 const host=r.owner===r.me.id,full=r.members.length===r.capacity;
 gateEyebrow.textContent=r.me.ready?'準備室':'一起入座';roomNumber.textContent=r.code;
 roster.replaceChildren(node('strong',`同桌玩家 ${r.members.length} / ${r.capacity}`));
 for(let i=0;i<r.capacity;i++){
  const m=r.members[i],row=node('div',undefined,'room-member'+(!m?' room-empty':''));
  row.append(icon(m?.bot?'bot':m?.id===r.owner?'crown':'team'),node('span',m?m.nickname+(m.id===r.me.id?'（你）':''):'等待加入'));
  row.append(node('small',!m?'開局時補入機器人':m.bot?'自動操作':m.id===r.owner?'房主':m.ready?'已入座':'已加入'));roster.append(row);
 }
 enter.hidden=r.phase==='drawing'?inGame:!!r.me.ready;labelIcon(enter,'door',r.phase==='drawing'?'返回抽選':'準備入座');startGame.hidden=!host||!r.me.ready||r.phase!=='waiting';
 startGame.disabled=busy;labelIcon(startGame,'play',full?'開始遊戲與抽選':`開始並補入 ${r.capacity-r.members.length} 位機器人`);stageTime.disabled=!host||r.phase!=='waiting';timeRow.hidden=!r.me.ready;
 if(!host||r.phase!=='waiting')stageTime.value=String(r.seconds||60);
 waitStatus.textContent=r.phase==='drawing'?'遊戲已開始':!full?(host?'可繼續邀請朋友，也可直接開始並補足機器人':'等待房主開始，空位將由機器人補足'):host?'人數已滿，可以開始抽選':'人數已滿，等待房主開始';
}
function launchStartedRoom(){
 const r=model.room;if(!callback||!r||r.phase!=='drawing'||startedMatch===r.match)return;
 startedMatch=r.match;closeGate();setOpen(false);emit({type:'room_started',mode:r.mode,seconds:r.seconds});
}
async function openLobby(modeName){setOpen(false);gate.hidden=false;gateError.textContent='';mode.value=modeName;gameMode=modeName;if(model.room&&model.room.mode!==modeName)await disconnect();renderGate();renderVoice();emit({type:'focus',active:true});back.focus();}
back.onclick=closeGate;gateLeave.onclick=()=>disconnect();
enter.onclick=()=>{if(model.room?.phase==='drawing'){closeGate();emit({type:'room_started',mode:model.room.mode,seconds:model.room.seconds});}else roomAction('ready').catch(()=>{});};
startGame.onclick=async()=>{if(busy)return;busy=true;renderGate();try{await roomAction('start',{seconds:Number(stageTime.value)});}catch{}finally{busy=false;renderGate();}};
copy.onclick=async()=>{try{await navigator.clipboard.writeText(model.room.code);copy.lastChild.textContent='已複製';}catch{gateError.textContent='請選取上方房號複製';}};
code.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();connect('join');}};
for(const event of ['pointerdown','pointerup','pointermove','mousedown','mouseup','touchstart','touchmove','touchend','wheel','keydown','keyup'])gate.addEventListener(event,e=>e.stopPropagation());

function emit(data){callback?.(JSON.stringify(data));}
function error(message){status.textContent=message;if(!gate.hidden)gateError.textContent=message;}
async function credentials(){
  const auth=await identity?.();if(!auth)throw new Error('請先使用 Google 帳號登入');
  if(auth.development){
    if(!guestToken){const result=await fetch('/chat-api/guest',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(6000)});const data=await result.json();if(!result.ok)throw new Error(data.error||'聊天服務未啟動');guestToken=data.token;}
    return guestToken;
  }
  if(!auth.token)throw new Error('登入已過期，請重新登入');return auth.token;
}
async function api(path,body,forcedToken){
  const token=forcedToken||await credentials();lastBearer=token;let response;try{response=await fetch('/chat-api'+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(7000)});}catch{throw new Error('聊天連線逾時或中斷，請稍後重試');}
  let value;try{value=await response.json();}catch{throw new Error('聊天服務未啟動或回應錯誤');}
  if(!response.ok){const e=new Error(value.error||'訊息未送達，請重試');e.status=response.status;throw e;}return value;
}
function context(){if(model.room)emit({type:'room',room:model.room});}
function install(room){const previousRevision=model.room?.revision;if(model.room?.id===room.id&&room.revision<model.room.revision)return false;const changed=model.room?.me.scope!==room.me.scope||model.room?.match!==room.match||model.room?.id!==room.id;model.setRoom(room);if(changed){input.value=model.drafts[model.channel];renderVoice();renderMessages(true);}renderLabels();if(changed||room.revision!==previousRevision)context();launchStartedRoom();return true;}
async function connect(action){if(busy)return;busy=true;create.disabled=true;join.disabled=true;back.disabled=true;const ticket=epoch;
  try{const [n,security]=capacity.value.split(':').map(Number);const response=await api(action==='create'?'/rooms':'/join',action==='create'?{mode:mode.value,capacity:mode.value==='game1'?5:n,securityCount:security}:{code:code.value.trim().toUpperCase()});if(ticket!==epoch)return;mode.value=response.room.mode;gameMode=response.room.mode;install(response.room);gateError.textContent='';renderGate();status.textContent='已連線　訊息僅在房間存續期間暫存';schedule(0);}catch(e){error(e.message);}finally{busy=false;back.disabled=false;renderLabels();}
}
function schedule(ms=model.room?.game?350:800){clearTimeout(timer);if(model.room)timer=setTimeout(poll,ms);}
async function poll(){if(polling||!model.room)return;polling=true;const ticket=epoch,id=model.room.id;
  try{const known=model.room.game;const suffix=known?`&match=${model.room.match}&version=${known.version}`:'';
    const result=await api(`/rooms/${id}/events?cursor=${model.cursor}${suffix}`);if(ticket!==epoch||model.room?.id!==id)return;
    if(result.room.gameVersion!==undefined){
      if(result.room.match!==model.room.match||result.room.gameVersion!==model.room.game?.version)return;
      result.room.game=model.room.game;
      if(result.room.revision===model.room.revision)emit({type:'clock',remaining:result.room.remaining});
    }
    if(!install(result.room))return;let changed=false,notification=false;
    for(const message of result.messages){const fresh=model.receive(message);changed=changed||fresh;notification=notification||(fresh&&message.sender!==model.room.me.id);}
    model.cursor=result.cursor;if(changed)renderMessages();renderLabels();status.textContent='已連線　'+model.room.me.nickname;if(notification&&model.sound)ding();
  }catch(e){if(ticket!==epoch)return;error('聊天未同步：'+e.message);if([401,403,404].includes(e.status)){clearLocal();error('連線資格已失效，請重新加入房間');}}
  finally{polling=false;schedule();}
}
function clearLocal(){startedMatch='';epoch++;clearTimeout(timer);model.leave();input.value='';renderVoice();renderMessages(true);renderLabels();emit({type:'left'});}
async function disconnect(){const id=model.room?.id,token=guestToken||lastBearer;clearLocal();if(id&&token)try{await api(`/rooms/${id}/leave`,{},token);}catch{error('本機已離房。伺服器將於斷線期限清除資格');}}
function clearIdentity(){disconnect();guestToken='';lastBearer='';root.hidden=true;closeGate();setOpen(false);}
async function roomAction(action,body={}){if(!model.room)return;const ticket=epoch,id=model.room.id;try{const response=await api(`/rooms/${id}/${action}`,body);if(ticket!==epoch||model.room?.id!==id)return;install(response.room);schedule(0);}catch(e){error(e.message);throw e;}}
async function transmit(packet){
  const id=model.room?.id;if(!id||sending)return;const ticket=epoch;sending=true;send.disabled=true;failure.textContent='傳送中…（尚未確認）';
  try{const response=await api(`/rooms/${id}/send`,packet);if(ticket!==epoch||!model.current(id,packet))return;
    model.receive(response.message);model.failures[packet.channel]=null;
    if(model.drafts[packet.channel].trim()===packet.text){model.drafts[packet.channel]='';if(model.channel===packet.channel)input.value='';}
    renderMessages();renderLabels();
  }catch(e){if(ticket!==epoch||!model.current(id,packet))return;model.failures[packet.channel]={packet,error:e.message};renderLabels();}
  finally{sending=false;renderLabels();}
}
function submit(){if(composing||Date.now()-compositionEnded<80||send.disabled)return;try{const packet=model.packet(crypto.randomUUID());const previous=model.failures[packet.channel]?.packet;transmit(previous&&previous.text===packet.text&&previous.scope===packet.scope&&previous.match===packet.match?previous:packet);}catch(e){model.errors[model.channel]=e.message;renderLabels();}}
function select(channel){model.drafts[model.channel]=input.value;if(!model.select(channel))return;input.value=model.drafts[channel];renderMessages(true);renderLabels();}
function setOpen(value){model.open=value;panel.hidden=!value;toggle.hidden=value;toggle.setAttribute('aria-expanded',String(value));document.body.classList.toggle('chat-docked',value&&!root.hidden&&!mutedByOverlay);if(value&&model.bottom[model.channel])model.unread[model.channel]=0;renderMessages();renderLabels();window.dispatchEvent(new Event('resize'));emit({type:'focus',active:false});}
function renderVoice(){const g=model.room?.mode||gameMode;for(const [element,key]of [[mic,'mic'],[listen,'listen']]){element.replaceChildren();if(model[key]==='team'&&!model.room?.me.team)model[key]='off';for(const [v,t,symbol]of (g==='game1'?[['all','開啟',key==='mic'?'mic':'listen'],['off','關閉','off']]:[['team','隊伍','team'],['all','全體','all'],['off','關閉','off']])){const option=node('button');option.type='button';labelIcon(option,symbol,t);option.title=(key==='mic'?'麥克風：':'收聽：')+t+'（語音尚未接通）';option.setAttribute('aria-label',(key==='mic'?'麥克風：':'收聽：')+t);option.setAttribute('aria-pressed',String(model[key]===v));option.disabled=v==='team'&&!model.room?.me.team;option.onclick=()=>{model[key]=v;renderVoice();renderLabels();};element.append(option);}}}
function renderLabels(){
  const r=model.room;joinArea.hidden=!!r;roomTools.hidden=!r;renderGate();roomBadge.textContent=r?`${r.mode==='game1'?'遊戲 1':'遊戲 2'}　房號 ${r.code}　${r.members.length}/${r.capacity} 人`:'';root.classList.toggle('is-playing',inGame);toggle.hidden=model.open||!r||inGame;
  if(r){roomInfo.textContent=`房間 ${r.code}　${r.mode==='game1'?'遊戲 1':'遊戲 2'}　${r.members.length}/${r.capacity} 人\n`+r.members.map(m=>`${m.nickname}${m.id===r.me.id?'（你）':''}　${r.mode==='game1'?'玩家':({security:'資安團隊',hacker:'駭客團隊'}[m.team]||'尚未分隊')}`).join('\n');}
  draw.hidden=!r||r.mode!=='game2'||!!r.me.team;restart.hidden=!r||r.owner!==r.me.id;
  const g=r?.mode||gameMode;team.hidden=g==='game1';team.disabled=!r?.me.team;labelIcon(team,'team',!r?.me.team?'分隊後開放':`隊伍${model.unread.team?' ('+model.unread.team+')':''}`);
  labelIcon(all,'all',`全體${model.unread.all?' ('+model.unread.all+')':''}`);team.setAttribute('aria-selected',String(model.channel==='team'));all.setAttribute('aria-selected',String(model.channel==='all'));
  target.textContent=model.channel==='team'?'傳送至：隊伍　僅限隊友':'傳送至：全體　同房所有玩家可見';input.placeholder=model.channel==='team'?'傳送至：隊伍':'傳送至：全體';form.classList.toggle('chat-public',model.channel==='all');
  input.disabled=!r;send.disabled=!r||sending;
  create.disabled=busy||(inGame);join.disabled=create.disabled;const count=countCharacters(input.value.trim());counter.textContent=`${count} / 300`;counter.classList.toggle('chat-error',count>300);
  const failed=model.failures[model.channel];failure.textContent=failed?'未送達：'+failed.error:sending?'傳送中…（尚未確認）':model.errors[model.channel];retry.hidden=!failed;
  const unread=model.unread.all+model.unread.team;labelIcon(toggle,'chat',`聊天${unread?' ('+unread+')':''}`);if(unread!==lastUnread){lastUnread=unread;emit({type:'unread',count:unread});}
  more.hidden=!model.unread[model.channel]||model.bottom[model.channel];
  const labels={off:'關閉',team:'隊伍',all:g==='game1'?'開啟':'全體（公開）'};voiceSummary.textContent=`麥克風：${labels[model.mic]}　收聽：${labels[model.listen]}　尚未接通`;
}
function renderMessages(forceBottom=false){
  const previous=messages.scrollTop,channel=model.channel;messages.replaceChildren();
  if(!model.logs[channel].length)messages.append(node('p',model.room?'還沒有訊息，打聲招呼吧！':'先建立或加入房間。','chat-empty'));
  for(const m of model.logs[channel]){const item=node('article',undefined,'chat-message'+(m.sender===model.room?.me.id?' chat-own':''));
    const meta=node('div',`${m.sender===model.room?.me.id?'你　':''}${m.nickname}　${new Date(m.time).toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit'})}`,'chat-meta');
    item.append(meta,node('p',m.text));messages.append(item);
  }
  if(forceBottom||model.bottom[channel])messages.scrollTop=messages.scrollHeight;else messages.scrollTop=previous;
}
function ding(){try{const Audio=window.AudioContext||window.webkitAudioContext;const ctx=new Audio(),osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=660;gain.gain.setValueAtTime(.035,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.12);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.13);osc.onended=()=>ctx.close();}catch{}}
create.onclick=()=>connect('create');join.onclick=()=>connect('join');leave.onclick=disconnect;draw.onclick=()=>roomAction('draw').catch(()=>{});restart.onclick=()=>roomAction('restart').catch(()=>{});
toggle.onclick=()=>setOpen(!model.open);close.onclick=()=>setOpen(false);team.onclick=()=>select('team');all.onclick=()=>select('all');
input.oninput=()=>{model.errors[model.channel]='';model.drafts[model.channel]=input.value;renderLabels();};input.oncompositionstart=()=>composing=true;input.oncompositionend=()=>{composing=false;compositionEnded=Date.now();};
input.onkeydown=e=>{if(shouldSend(e,composing)){e.preventDefault();submit();}};form.onsubmit=e=>{e.preventDefault();submit();};retry.onclick=()=>{const failed=model.failures[model.channel];if(failed)transmit(failed.packet);};sound.onchange=()=>model.sound=sound.checked;
messages.onscroll=()=>{if(!model.open||mutedByOverlay)return;model.bottom[model.channel]=messages.scrollHeight-messages.clientHeight-messages.scrollTop<24;if(model.bottom[model.channel])model.unread[model.channel]=0;renderLabels();};more.onclick=()=>{model.bottom[model.channel]=true;model.unread[model.channel]=0;renderMessages(true);renderLabels();};
// Native DOM text input handles IME and virtual keyboards; events never reach the canvas.
for(const event of ['pointerdown','pointerup','pointermove','mousedown','mouseup','touchstart','touchmove','touchend','wheel','keydown','keyup'])root.addEventListener(event,e=>e.stopPropagation());
root.addEventListener('focusin',()=>emit({type:'focus',active:true}));root.addEventListener('focusout',()=>queueMicrotask(()=>emit({type:'focus',active:root.contains(document.activeElement)})));
function viewport(){const v=window.visualViewport;root.style.setProperty('--chat-vh',(v?.height||innerHeight)+'px');root.style.setProperty('--chat-top',(v?.offsetTop||0)+'px');root.classList.toggle('chat-keyboard',(v?.height||innerHeight)<450&&document.activeElement===input);}
input.addEventListener('focus',()=>{roomTools.open=false;viewport();});input.addEventListener('blur',viewport);
window.visualViewport?.addEventListener('resize',viewport);window.visualViewport?.addEventListener('scroll',viewport);viewport();
window.addEventListener('pagehide',()=>{clearTimeout(timer);});
export const Chat={
 move(raw){
   const r=model.room
   if(!r?.game)return
   const packet=JSON.parse(raw)
   packet.match=r.match
   packet.id=crypto.randomUUID()
   roomAction('move',packet).catch(e=>emit({type:'move_error',message:e.message}))
 },
 roomsAvailable(trial){const config=window.ZIDE_CONFIG||{};return config.roomService!==false && !(trial && config.offlineTrial);},
 configure(provider){identity=provider;},
 connectGodot(fn){callback=fn;context();launchStartedRoom();emit({type:'unread',count:model.unread.all+model.unread.team});},
 authenticate(trial=false){root.hidden=!this.roomsAvailable(trial);renderLabels();},logout:clearIdentity,
 setContext(modeName){gameMode=modeName;mode.value=modeName;capacity.hidden=modeName!=='game2';if(model.room&&model.room.mode!==modeName)disconnect();renderVoice();renderLabels();},
 leave:disconnect,openLobby,togglePanel(){if(model.room)setOpen(!model.open);else error('請先在大廳建立或加入房間');},
 // Called by the existing lottery UI; only the server chooses a team, never a client-supplied team field.
 drawForGame(){if(!model.room){emit({type:'draw_error',message:'房間尚未連線'});return;}roomAction('draw').then(()=>emit({type:'draw',team:model.room?.me.team||'',role:model.room?.me.role||''})).catch(e=>emit({type:'draw_error',message:e.message}));},
 newLocalMatch(){if(model.room){epoch++;clearTimeout(timer);model.reset();input.value='';roomAction('renew').then(()=>{if(model.room?.me.team)select('team');}).catch(()=>{disconnect();error('新對局聊天尚未連線。遊戲可繼續，回入口後重新加入。');});}},
 setPlaying(value){inGame=value;renderLabels();if(value&&!model.room)status.textContent='多人聊天請先回入口加入房間，再開始遊戲。';},
 overlay(active){mutedByOverlay=active;model.visible=!active;root.classList.toggle('chat-covered',active);document.body.classList.toggle('chat-docked',model.open&&!root.hidden&&!active);window.dispatchEvent(new Event('resize'));},
 room(){return model.room;}
};
window.ZideChat=Chat;renderVoice();renderLabels();
