import './tutorial_video.js';
import { renderRound } from './learning_review.js';
import { Chat } from './chat.js';
import { createClient } from '@supabase/supabase-js';

// Only this shell owns authentication tokens. Godot receives nickname/status, never credentials.
const cfg = window.ZIDE_CONFIG || {};
let client = null, callback = null, currentUser = null, profile = null;
let signedOutRequested = sessionStorage.getItem("zide-explicit-logout") === "1";
let epoch = 0, authSequence = 0, lastUserId = null, page = 0, filter = null;
let state = { status: 'signed_out', nickname: '', development: false };
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
function emit(value, persist = false) {
  if (persist) state = value;
  if (value.status === 'authenticated') Chat.authenticate(!!value.development);
  if (value.status === 'overlay_open') Chat.overlay(true);
  if (value.status === 'overlay_closed') Chat.overlay(false);
  if (callback) callback(JSON.stringify(value));
}
function notify(message) { emit({status:'error', message}); }
function clearPrivateState() {
  Chat.logout();
  epoch++; currentUser = null; profile = null; page = 0; filter = null;
  document.getElementById('account-overlay')?.remove();
  emit({status:'signed_out', nickname:'', development:false}, true);
}
function overlay(title) {
  document.getElementById('account-overlay')?.remove();
  const backdrop = el('section', undefined, 'account-overlay'); backdrop.id = 'account-overlay';
  backdrop.setAttribute('role','dialog'); backdrop.setAttribute('aria-modal','true');
  const panel = el('div', undefined, 'account-panel'); backdrop.append(panel);
  panel.append(el('h2',title)); document.body.append(backdrop);
  emit({status:'overlay_open'});
  return panel;
}
function closeOverlay() { document.getElementById('account-overlay')?.remove(); emit({status:'overlay_closed'}); }
function btn(parent, title, action) {
  const button = el('button',title); button.type='button';button.addEventListener('click', action);parent.append(button);return button;
}
async function loadProfile(user, sequence) {
  if (sequence !== authSequence) return;
  if (lastUserId !== user.id) { clearPrivateState(); lastUserId = user.id; }
  currentUser = user; const ticket = epoch;
  const { data, error } = await client.rpc('ensure_profile');
  if (ticket !== epoch || sequence !== authSequence) return;
  if (error) { notify('登入已驗證，但玩家資料載入失敗。請確認 migration 已套用，或重新登入。'); return; }
  profile = Array.isArray(data) ? data[0] : data;
  if (!profile.nickname_confirmed) return nicknameDialog();
  emit({status:'authenticated',nickname:profile.nickname,development:false},true);
}
function nicknameDialog(editing = false) {
  if (!client || !currentUser || (editing && state.development)) {
    notify('請先使用 Google 帳號登入，再更改暱稱。');return;
  }
  const panel = overlay(editing ? '更改暱稱' : '第一次來，怎麼稱呼你？');
  panel.classList.add('nickname-panel');
  panel.append(el('p',editing ? '新的名字會顯示在遊戲中。' : '取一個遊戲中使用的名字。'));
  const form=el('form');panel.append(form);
  const label=el('label','遊戲暱稱'); const input=el('input');
  input.id='player-nickname';input.autocomplete='nickname';input.value=profile?.nickname || '玩家';label.htmlFor=input.id;label.append(input);form.append(label);
  const hint=el('p','1～24 字','nickname-hint');form.append(hint);input.setAttribute('aria-describedby','nickname-error');
  const errorLine=el('p','', 'account-message');errorLine.id='nickname-error';errorLine.setAttribute('role','status');form.append(errorLine);
  const actions=el('div',undefined,'nickname-actions');form.append(actions);
  const cancel=btn(actions,editing ? '取消' : '登出',editing ? closeOverlay : logout);
  const submit=btn(actions,editing ? '儲存暱稱' : '確認暱稱',()=>{});submit.type='submit';submit.className='account-primary';
  let pending=false;
  input.addEventListener('keydown',event=>{if(event.key==='Enter' && (event.isComposing || event.keyCode===229))event.preventDefault();});
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(pending)return;
    const nickname=input.value.trim();
    if (!nickname || [...nickname].length>24) {errorLine.textContent='請輸入 1～24 字。';input.focus();return;}
    const ticket=epoch;const id=currentUser?.id;if (!id)return;
    pending=true;submit.disabled=true;cancel.disabled=true;input.disabled=true;submit.textContent='儲存中…';errorLine.textContent='';
    try {
      const {data,error}=await client.from('profiles').update({nickname,nickname_confirmed:true}).eq('id',id).select('id,nickname,nickname_confirmed').single();
      if(ticket!==epoch || currentUser?.id!==id)return;
      if(error)throw error;
      profile=data;
      if(panel.isConnected)closeOverlay();
      emit({status:'authenticated',nickname:data.nickname,development:false},true);
    } catch {
      if(ticket===epoch && panel.isConnected)errorLine.textContent='暱稱未儲存，請檢查網路後再試一次。';
    } finally {
      pending=false;submit.disabled=false;cancel.disabled=false;input.disabled=false;submit.textContent=editing ? '儲存暱稱' : '確認暱稱';
    }
  });
  input.focus();input.select();
}
async function login() {
  if(!client){notify('尚未設定 Supabase URL、publishable key 與 Google provider。可使用開發替身測試房間。真實登入尚未驗證。');return;}
  signedOutRequested=false;sessionStorage.removeItem('zide-explicit-logout');
  const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:cfg.redirectUrl || new URL('./index.html',location.href).href,scopes:'openid email profile',queryParams:{prompt:'select_account'}}});
  if(error)notify('Google 登入無法啟動，請稍後重試或檢查 OAuth 設定。');
}
async function logout() {
  // Erase private UI synchronously; late requests cannot repopulate another account's view.
  authSequence++;lastUserId=null;signedOutRequested=true;sessionStorage.setItem('zide-explicit-logout','1');clearPrivateState();
  if(client){
    client.auth.stopAutoRefresh();
    try{const {error}=await client.auth.signOut({scope:'local'});if(error)notify('本機已登出。伺服器撤銷請求未確認，可稍後重試。');}
    finally{localStorage.removeItem('zide-auth-v1');localStorage.removeItem('zide-auth-v1-code-verifier');}
  }
}
async function save(payload) {
  if(!client || !currentUser){notify('未同步：請先使用 Google 帳號登入。');return;}
  const ticket=epoch;
  // Educational snapshots remain unverified. Ownership and accepted fields are enforced by the RPC.
  const params=Object.fromEntries(['p_request_id','p_mode','p_player_count','p_seat','p_appearance','p_self_role','p_duration_seconds','p_event_ids','p_demo_actions','p_rounds'].map(k=>[k,payload[k]]));
  const {data,error}=await client.rpc('save_learning_record',params);
  if(ticket!==epoch)return;
  if(error){emit({status:'save_result',message:error.code==='PGRST202'?'回顧尚未同步，請先套用學習紀錄資料庫更新。':'回顧尚未同步，請在選單按「保存測試紀錄」重試。'});return;}
  emit({status:'save_result',message:'✓  本局事件回顧已同步',recordId:data});
}
const roleLabels={chief:'資安長',insider:'內鬼（僅自己可見）',engineer:'藍隊工程師（僅自己可見）',security:'資安團隊',hacker:'駭客團隊'};
async function history() {
  if(!client || !currentUser){notify('請先登入 Google 帳號，再查看自己的雲端紀錄。');return;}
  const ticket=epoch, requestedPage=page, requestedFilter=filter;
  const panel=overlay('我的紀錄');panel.classList.add('learning-panel');
  const header=el('div',undefined,'account-controls');panel.append(header);
  const select=el('select');select.setAttribute('aria-label','依模式篩選');
  for(const [value,label] of [['','所有模式'],['game1','Game 1'],['game2','Game 2']]) {const option=el('option',label);option.value=value;select.append(option);}
  select.value=filter||'';select.onchange=()=>{filter=select.value||null;page=0;history();};header.append(select);
  btn(header,'關閉',closeOverlay);
  const list=el('div',undefined,'record-list');panel.append(list);list.append(el('p','正在讀取雲端紀錄…'));
  const [{data,error},{data:stats,error:statsError}]=await Promise.all([client.rpc('my_history',{p_mode:filter,p_page:page}),client.rpc('my_verified_statistics')]);
  if(ticket!==epoch || !panel.isConnected || requestedPage!==page || requestedFilter!==filter)return;
  list.replaceChildren();
  if(error){list.append(el('p','讀取失敗，沒有使用其他帳號或本機快取代替。'));btn(list,'重試',history);return;}
  const statsLine=statsError?'正式戰績暫時無法讀取':`正式已驗證對局 ${stats.completed} 場　勝場 ${stats.wins}　${stats.completed ? '勝率 '+Math.round(stats.wins/stats.completed*100)+'%' : '尚無勝率'}`;
  list.append(el('p',statsLine,'statistics'));
  if(!data.items.length)list.append(el('p','還沒有此模式的紀錄。登入後完成每輪判定，事件回顧會自動保存。','empty-state'));
  for(const item of data.items){
    const article=el('article',undefined,'record');list.append(article);
    article.append(el('strong',`${item.mode.toUpperCase()}　${item.is_test?'原型測試':'正式對局'}`));
    article.append(el('p',new Date(item.started_at).toLocaleString('zh-TW')));
    const completed=item.status==='completed' && item.verification_status==='verified' && !item.is_test;
    article.append(el('p',`${completed?'已完成':'未完成'} / ${item.verification_status==='verified'?'已驗證':'未驗證'}　${Math.floor((item.duration_seconds||0)/60)} 分 ${(item.duration_seconds||0)%60} 秒`));
    article.append(el('p',`我的陣營／身分：${roleLabels[item.self_role]||'未揭露'}　結果：${completed ? ({win:'勝利',loss:'落敗',draw:'平手'}[item.personal_result]||'待確認') : '未結算'}`));
    const rounds=item.rounds.filter(r=>r.round_index>0);
    article.append(el('p',rounds.length ? `已記錄 ${rounds.length} 輪，展開事件查看解法` : '舊紀錄僅有開局事件，沒有回合判定','lesson-note'));
    for(const round of rounds.length?rounds:item.rounds)renderRound(article,round);
  }
  const nav=el('div',undefined,'account-controls');panel.append(nav);
  const prev=btn(nav,'上一頁',()=>{page--;history();});prev.disabled=page===0;
  nav.append(el('span',`${page+1} / ${Math.max(1,Math.ceil(data.total/10))} 頁`));
  const next=btn(nav,'下一頁',()=>{page++;history();});next.disabled=(page+1)*10>=data.total;
}
Chat.configure(async()=> {
  if(state.development)return {development:true};
  if(!client || !currentUser)return null;
  const {data}=await client.auth.getSession();
  return data.session?{token:data.session.access_token}:null;
});
window.ZideCloud={
 development(active){if(active){state={status:'authenticated',development:true,nickname:'開發測試玩家'};Chat.authenticate(true);}else{Chat.logout();state={status:'signed_out',development:false,nickname:''};}},
 connectGodot(fn){callback=fn;emit(state);},
 request(action,json){
   let payload={};try{payload=JSON.parse(json||'{}');}catch{notify('資料格式錯誤');return;}
   const handlers={login,logout,save:()=>save(payload),history,rename:()=>nicknameDialog(true)};
   Promise.resolve(handlers[action]?.()).catch(()=>notify('服務暫時無法連線。操作尚未確認完成。'));
 }
};
async function initialize() {
  const url=new URL(location.href);const error=url.searchParams.get('error')||new URLSearchParams(location.hash.slice(1)).get('error');
  if(error){for(const k of ['error','error_code','error_description'])url.searchParams.delete(k);url.hash='';window.history.replaceState({},'',url);state={status:'error',message:'Google 登入已取消或未獲授權。請重新選擇登入。'};}
  if(!cfg.supabaseUrl || !cfg.publishableKey)return;
  if(signedOutRequested){localStorage.removeItem('zide-auth-v1');localStorage.removeItem('zide-auth-v1-code-verifier');}
  client=createClient(cfg.supabaseUrl,cfg.publishableKey,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true,autoRefreshToken:true,storageKey:'zide-auth-v1'}});
  client.auth.onAuthStateChange((event,session)=>{
    const sequence=++authSequence;
    // Run outside the auth callback lock; do not await another Supabase request inside it.
    setTimeout(()=>{
      if(sequence!==authSequence)return;
      if(signedOutRequested && session){localStorage.removeItem('zide-auth-v1');return;}
      if(!session){lastUserId=null;clearPrivateState();if(error)emit({status:'error',message:'Google 登入已取消或未獲授權。請重新選擇登入。'},true);return;}
      if(event==='TOKEN_REFRESHED' && currentUser?.id===session.user.id)return;
      loadProfile(session.user,sequence).catch(()=>notify('玩家資料無法讀取，請重新登入。'));
    },0);
  });
  const {error:sessionError}=await client.auth.getSession();
  if(sessionError)notify('登入狀態無法還原。請重新使用 Google 帳號登入。');
  if(url.searchParams.has('code')){url.searchParams.delete('code');window.history.replaceState({},'',url);}
}
initialize().catch(()=>notify('登入初始化失敗，請檢查公開設定。'));
