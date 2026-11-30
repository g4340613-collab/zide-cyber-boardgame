// Browser-native controls keep seeking, replay and mobile playback familiar.
const root=document.createElement('div');root.className='tutorial-video-overlay';root.hidden=true;
root.innerHTML='<section class="tutorial-video-dialog" role="dialog" aria-modal="true" aria-labelledby="tutorial-title"><header><div><span class="tutorial-video-kicker">一起學會玩</span><h2 id="tutorial-title">影片教學</h2></div><button class="tutorial-video-close" type="button" aria-label="關閉影片">✕</button></header><nav aria-label="教學影片"><button type="button" data-mode="game1">遊戲 1　防守戰</button><button type="button" data-mode="game2">遊戲 2　攻防戰</button></nav><video controls playsinline preload="metadata" aria-label="實機操作教學影片"></video><p class="tutorial-video-note">Google 帳號登入後實錄，從建立房間開始。以本機原型與機器人示範，以章節剪輯呈現操作，附中文字幕，無旁白或錄製音軌。可暫停、拖曳或全螢幕觀看。</p><p class="tutorial-video-error" role="status"></p></section>';
document.body.append(root);
const video=root.querySelector('video'), close=root.querySelector('.tutorial-video-close'), buttons=[...root.querySelectorAll('[data-mode]')], error=root.querySelector('.tutorial-video-error');
let selected='';
function choose(mode){if(!['game1','game2'].includes(mode))return;selected=mode;error.textContent='';buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));video.src=`tutorial_media/${mode}.mp4?v=google-20261116`;video.load();video.play().catch(()=>{error.textContent='請按播放鍵開始觀看。';});}
function dismiss(){video.pause();video.removeAttribute('src');video.load();root.hidden=true;document.getElementById('canvas')?.focus();}
buttons.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.mode)));close.addEventListener('click',dismiss);root.addEventListener('click',e=>{if(e.target===root)dismiss();});root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();dismiss();}});
video.addEventListener('error',()=>{if(!root.hidden&&selected)error.textContent='影片無法載入，請重新整理後再試。';});
window.ZideVideo={open(mode){root.hidden=false;choose(mode);close.focus();},close:dismiss};
