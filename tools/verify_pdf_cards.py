"""Verify the installed PDF migration without modifying assets."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
read=lambda p:json.loads((ROOT/p).read_text())
m=read('data/assets.json');rules=read('data/card_rules.json');old=read('source_archive/cards_20261014/previous/assets.json');old_rules=read('source_archive/cards_20261014/previous/card_rules.json');pages=read('qa/cards_20261014/page_inventory.json')
results=[]
def check(ok,label):
 results.append({'test':label,'passed':bool(ok)})
 if not ok:print('FAIL:',label)
check(m['version']==2 and len(m['cards'])==88 and len(m['backs'])==6,'88 faces and six backs')
by_id={c['id']:c for c in m['cards']}
check(set(c['id'] for c in old['cards'])<=by_id.keys(),'all 85 previous gameplay IDs retained')
for c in m['cards']+list(m['backs'].values()):
 p=ROOT/c['texture'].removeprefix('res://');im=Image.open(p)
 check(im.size==(840,1440),c['id']+' exact 70:120 size')
 check(sha256(p.read_bytes()).hexdigest()==c['sha256'],c['id']+' artwork hash')
 check(im.mode=='RGBA' and im.getchannel('A').getextrema()==(0,255),c['id']+' exterior-only transparency')
 check(c.get('source_page',c.get('page'))>= (1 if c['id'].startswith('back_') else 2),c['id']+' PDF page reference')
for group in ('events','technical'):
 for cid, before in old_rules[group].items():
  now=rules[group][cid]
  semantic=lambda row:{k:v for k,v in row.items() if k not in ('source_sha256','previous_source_sha256','source_media')}
  check(semantic(before)==semantic(now),cid+' reviewed rules unchanged')
  check(now['source_sha256']==by_id[cid]['sha256'],cid+' rule source guard matches new art')
check(m['backs']['attack']['sha256']==m['backs']['defense']['sha256']==m['backs']['root']['sha256'],'technical and ROOT backs identical')
check(len(pages)==96 and sum('alias_of_page' in p for p in pages)==2,'every PDF page accounted for, two aliases')
check(by_id['event_008']['duplicate_source_pages']==[11] and by_id['defense_003']['duplicate_source_pages']==[12],'duplicate pages never invent copies')
check(all(c['physical_count'] is None for c in m['cards']),'no invented physical quantities')
check(read('data/card_frames.json')=={},'legacy crops disabled for full-ratio PDF textures')
for source in m['sources']:
 p=ROOT/source['source_pdf'];check(sha256(p.read_bytes()).hexdigest()==source['source_pdf_sha256'],'original PDF preserved: '+p.name)
report={'checks':len(results),'failed':sum(not r['passed'] for r in results),'results':results}
(ROOT/'qa/cards_20261014/asset_results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(f"PDF_ASSETS_QA {report['checks']} checks; failures={report['failed']}")
raise SystemExit(bool(report['failed']))
