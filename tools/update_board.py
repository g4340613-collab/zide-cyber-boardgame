"""Install the supplied short CDM board without changing its artwork or aspect."""
from pathlib import Path
from PIL import Image
import hashlib,json,shutil
ROOT=Path(__file__).resolve().parents[1]
source=Path('/Users/wei/Downloads/資得其樂桌遊附件/短版資得其樂遊戲板.png')
archive=ROOT/'source_archive/board_20261015';archive.mkdir(parents=True,exist_ok=True)
(archive.parent/'.gdignore').touch()
for src,dest in [(ROOT/'assets/board/cdm.webp',archive/'previous_cdm.webp'),(ROOT/'data/room.json',archive/'previous_room.json'),(source,archive/source.name)]:
 if not dest.exists():shutil.copy2(src,dest)
image=Image.open(source)
assert abs(image.width/image.height-1738/905)<.001
out=ROOT/'assets/board/cdm.webp'
image.save(out,'WEBP',lossless=True,method=6)
room=json.loads((ROOT/'data/room.json').read_text())
# Coordinates measured on the supplied 1738x905 reference, normalized to UV.
points={'user':(531,289),'app':(1164,291),'network':(1609,287),'device':(295,777),'data':(1584,778)}
rects={'user':[.035,.13,.33,.30],'app':[.38,.16,.35,.27],'network':[.75,.06,.22,.38],'device':[.02,.49,.21,.46],'data':[.775,.49,.20,.46]}
for region in room['regions']:
 x,y=points[region['id']];region['uv']=[round(x/1738,7),round(y/905,7)];region['rect']=rects[region['id']]
# Safe interior below the printed title and inside the fence.
room['play_area_uv']=[460/1738,490/905,816/1738,297/905]
room['played_card_max_width']=.14
room['region_token_width']=.074
(ROOT/'data/room.json').write_text(json.dumps(room,ensure_ascii=False,indent=2)+'\n')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
manifest={'version':'2026-10-15-short','source':str(source),'archived_original':str((archive/source.name).relative_to(ROOT)),'source_sha256':sha(source),'source_size':list(image.size),'texture':'res://assets/board/cdm.webp','texture_size':list(image.size),'texture_sha256':sha(out),'reference_size':[1738,905],'marker_centers_px':points,'play_safe_rect_px':[460,490,816,297],'notes':'Lossless format conversion only; original card pools and rules unchanged.'}
(ROOT/'data/board_art.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print('Installed short board:',image.size,sha(out))
