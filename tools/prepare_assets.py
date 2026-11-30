"""Non-destructive OOXML image extraction; document order, not ZIP order.
Uses the explicitly supplied original artwork; never OCRs effects into rules.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import zipfile, xml.etree.ElementTree as ET, json, hashlib, shutil, posixpath
ROOT=Path(__file__).resolve().parents[1]
SOURCE=Path('/Users/wei/Downloads/資得其樂桌遊附件')
existing=ROOT/'data/assets.json'
if existing.exists():
 previous=json.loads(existing.read_text())
 if previous.get('version',1)>1:
  raise SystemExit('PDF artwork is active. Use tools/update_pdf_cards.py; legacy DOCX extraction would overwrite reviewed artwork.')
 for item in previous.get('sources',[]):
  candidate=Path(item['path'])
  if candidate.exists() and hashlib.sha256(candidate.read_bytes()).hexdigest()!=item['sha256']:
   raise SystemExit('Source changed: create a reviewed new manifest version before reassigning IDs: '+str(candidate))
W='http://schemas.openxmlformats.org/wordprocessingml/2006/main'
A='http://schemas.openxmlformats.org/drawingml/2006/main'
R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
V='urn:schemas-microsoft-com:vml'
manifest={'version':1,'deck_multiplicities_confirmed':False,'cards':[],'sources':[]}
for kind, name in [('event','事件卡（全部）.docx'),('attack','技術卡（攻擊）.docx'),('defense','技術卡（防守）.docx'),('special','特殊卡.docx')]:
 p=next(SOURCE.rglob(name)); z=zipfile.ZipFile(p)
 rels={n.attrib['Id']:posixpath.normpath('word/'+n.attrib['Target']) for n in ET.fromstring(z.read('word/_rels/document.xml.rels')) if n.attrib.get('TargetMode')!='External'}
 root=ET.fromstring(z.read('word/document.xml')); refs=[]
 for n in root.iter():
  ref=n.get('{'+R+'}embed') if n.tag=='{'+A+'}blip' else n.get('{'+R+'}id') if n.tag=='{'+V+'}imagedata' else None
  if ref: refs.append(ref)
 manifest['sources'].append({'path':str(p),'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'image_occurrences':len(refs)})
 for i, ref in enumerate(refs,1):
  cid=f'{kind}_{i:03d}'; raw=z.read(rels[ref]); out=ROOT/'assets/cards'/f'{cid}.webp'
  import io
  im=Image.open(io.BytesIO(raw)).convert('RGB'); wh=im.size; im.thumbnail((1000,1400));im.save(out,'WEBP',quality=91)
  manifest['cards'].append({'id':cid,'kind':kind,'label':f'{dict(event="事件",attack="攻擊",defense="防守",special="特殊")[kind]}卡 {i:02d} · 名稱待核對','texture':'res://'+str(out.relative_to(ROOT)),'source_document':str(p),'relationship':ref,'media':rels[ref],'document_order':i,'source_size':wh,'texture_size':im.size,'sha256':hashlib.sha256(raw).hexdigest(),'effect_verified':False,'physical_count':None})
for p in SOURCE.glob('*説明書*.docx'):
 z=zipfile.ZipFile(p);root=ET.fromstring(z.read('word/document.xml'))
 text='\n'.join(''.join(n.text or '' for n in para.iter('{'+W+'}t')) for para in root.iter('{'+W+'}p'))
 (ROOT/'docs'/f'{p.stem}.txt').write_text(text)
for name,out in [('CDM區域板.jpeg','cdm.webp'),('技術卡（萬能卡）.JPG','root.webp')]:
 p=next(SOURCE.rglob(name)); im=Image.open(p).convert('RGB');im.thumbnail((2048,2048));im.save(ROOT/'assets/board'/out,'WEBP',quality=94)
# Explicitly requested separation of the two original token drawings. Preserve circles.
im=Image.open(SOURCE/'資安團隊與駭客標記.JPG').convert('RGBA'); w,h=im.size
for name,box in [('hacker',(0.024,0.043,0.478,0.939)),('security',(0.515,0.043,0.97,0.939))]:
 crop=im.crop(tuple(round(v*(w if j%2==0 else h)) for j,v in enumerate(box)));crop=crop.resize((512,512))
 mask=Image.new('L',(512,512));ImageDraw.Draw(mask).ellipse((1,1,510,510),fill=255);crop.putalpha(mask);crop.save(ROOT/'assets/board'/f'{name}.png')
# Original score art, clipped to a circular display mesh at runtime.
im=Image.open(SOURCE/'計分籌碼.PNG').convert('RGBA'); w,h=im.size; im=im.crop((round(w*.015),round(h*.006),round(w*.98),round(h*.972))).resize((512,512));mask=Image.new('L',(512,512));ImageDraw.Draw(mask).ellipse((1,1,510,510),fill=255);im.putalpha(mask);im.save(ROOT/'assets/board/score.png')
# Neutral temporary backs have no role, faction, or content clues.
(ROOT/'assets/cards/back.svg').write_text('''<svg xmlns="http://www.w3.org/2000/svg" width="280" height="400" viewBox="0 0 280 400"><rect x="2" y="2" width="276" height="396" rx="18" fill="#173e40" stroke="#e2d0a4" stroke-width="4"/><rect x="17" y="17" width="246" height="366" rx="12" fill="none" stroke="#bc9d60" stroke-width="2"/><path d="M140 122L207 200L140 278L73 200Z" fill="none" stroke="#bc9d60" stroke-width="3"/><circle cx="140" cy="200" r="29" fill="none" stroke="#e2d0a4" stroke-width="3"/></svg>''')
root_source=next(SOURCE.rglob('技術卡（萬能卡）.JPG'))
manifest['cards'].append({'id':'root_001','kind':'root','label':'ROOT 萬能卡','texture':'res://assets/board/root.webp','source_file':str(root_source),'sha256':hashlib.sha256(root_source.read_bytes()).hexdigest(),'effect_verified':False,'physical_count':None})
(ROOT/'data/assets.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
models=[]
heights=[.382571,.380984,.415973,.355448,.358098,.398009]
for i in range(1,7):
 source=ROOT.parent/(f'char_{i:02d}_delivery_v01' if i!=1 else 'char_01_20260924_v02_rigged')/f'char_{i:02d}.glb'
 out=ROOT/'assets/models'/source.name;shutil.copy2(source,out)
 models.append({'id':f'char_{i:02d}','path':'res://'+str(out.relative_to(ROOT)),'source':str(source.relative_to(ROOT.parent)),'sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'idle':'seated_idle','hold':'seated_hold_cards','seat_surface_y':heights[i-1],'model_offset':[0,0,0],'model_yaw':0,'eye_offset_from_head':[0,.09,.10]})
(ROOT/'data/characters.json').write_text(json.dumps(models,indent=2))
print({k:sum(c['kind']==k for c in manifest['cards']) for k in ['event','attack','defense','special']})

# Update display-only contours after changing texture working copies.
import runpy
runpy.run_path(str(ROOT/'tools/analyze_card_edges.py'))
