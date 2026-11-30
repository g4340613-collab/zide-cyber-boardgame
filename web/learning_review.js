import rules from '../data/card_rules.json';
import booklet from '../data/event_booklet.json';
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const teams={security:'資安防守',hacker:'駭客攻擊'};
const reasons={defended:'防守需求已完成',infected:'防守需求未完成',first_shortage:'先行隊伍未完成需求',response_complete:'後行隊伍完成需求',response_shortage:'後行隊伍未完成需求'};
export function cardNames(ids=[]) {
 const counts=new Map();for(const id of ids)counts.set(id,(counts.get(id)||0)+1);
 return [...counts].map(([id,count])=>(rules.technical[id]?.label||'未知技術卡')+(count>1?` × ${count}`:'')).join(' / ');
}
export function eventLesson(id) {
 const rule=rules.events[id];if(!rule)return null;
 return {title:rule.label,description:booklet.events[id]?.description||'此事件的背景說明尚待補充',defense:cardNames(rule.defense),attack:cardNames(rule.attack),score:rule.score};
}
function section(parent,title,text) {const box=node('section',undefined,'lesson-section');box.append(node('h4',title),node('p',text));parent.append(box);}
export function renderRound(parent,round) {
 const actual=round.round_index>0, info=round.public_summary||{};
 for(const id of round.event_asset_ids||[]) {
  const lesson=eventLesson(id);if(!lesson)continue;
  const details=node('details',undefined,'lesson');
  const summary=node('summary',`${actual?'第 '+round.round_index+' 輪':'開局事件'}　${lesson.title}`);details.append(summary);
  const body=node('div',undefined,'lesson-body');details.append(body);
  const image=node('img');image.src=`review_media/${id}.webp`;image.alt=lesson.title;image.loading='lazy';image.width=210;image.height=360;
  body.append(image);const content=node('div',undefined,'lesson-content');body.append(content);
  content.append(node('p',actual?'本輪遇到的事件':'起始桌面參考，未記錄此事件的回合判定','lesson-kicker'));
  section(content,'發生了什麼',lesson.description);
  section(content,'防守解法',lesson.defense);
  content.append(node('p','以上為卡牌的基本防守需求，同一技術出現多次代表需要多張。','lesson-note'));
  if(actual && info.kind==='learning_review') {
   section(content,'本輪判定',reasons[info.reason]||'已記錄');
   const phases=info.defense?[['團隊防守',info.defense]]:[[`${teams[info.first_team]||'先行隊伍'}（先行）`,info.first],[`${teams[info.first_team==='hacker'?'security':'hacker']}（後行）`,info.response]];
   for(const [title,coverage] of phases){
    if(!coverage)continue;
    const box=node('section',undefined,'lesson-coverage');box.append(node('h4',title));
    box.append(node('p','本輪需求　'+cardNames(coverage.required)));
    box.append(node('p',coverage.missing?.length?'尚缺　'+cardNames(coverage.missing):'✓  需求已補齊'));
    if(coverage.substituted?.length)box.append(node('p','ROOT 代替　'+cardNames(coverage.substituted)));
    content.append(box);
   }
   section(content,'下次可以怎麼做','先核對事件需求，再與隊友分配技術卡。對照上方「尚缺」項目，確認是否需要保留重複技術卡或使用特殊效果。');
   content.append(node('p','此處保存的是本機模擬判定，供學習回顧，不計入正式戰績。','lesson-note'));
  }
  parent.append(details);
 }
}
