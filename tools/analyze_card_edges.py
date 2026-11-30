"""Read-only raster analysis. Writes display contours, never rewrites card artwork.
The renderer crops to the outside ink outline and masks only the external margin.
"""
from pathlib import Path
from PIL import Image
import numpy as np
import json, hashlib
ROOT=Path(__file__).resolve().parents[1]
if json.loads((ROOT/'data/assets.json').read_text()).get('version',1)>1:
    raise SystemExit('PDF cards are already masked at 70:120. Do not apply legacy DOCX cropping.')
paths=sorted((ROOT/'assets/cards').glob('*.webp'))+[ROOT/'assets/board/root.webp']
frames={}
for path in paths:
    im=np.asarray(Image.open(path).convert('RGB')); h,w=im.shape[:2]
    dark=im.max(axis=2)<115
    spans=[]
    for y in range(h):
        xs=np.flatnonzero(dark[y])
        spans.append([int(xs[0]),int(xs[-1])] if len(xs)>1 and xs[-1]-xs[0]>w*.55 else None)
    valid=[y for y,s in enumerate(spans) if s]
    top,bottom=valid[0],valid[-1]
    assert all(spans[y] for y in range(top,bottom+1)), path
    left=min(spans[y][0] for y in valid);right=max(spans[y][1] for y in valid)
    assert (right-left)>w*.85 and (bottom-top)>h*.9, path
    frames['res://'+str(path.relative_to(ROOT))]={
      'source_sha256':hashlib.sha256(path.read_bytes()).hexdigest(),
      'size':[w,h], 'rect':[left,top,right-left+1,bottom-top+1],
      'outline':[[max(0,spans[y][0]-left),min(right-left,spans[y][1]-left)] for y in range(top,bottom+1)]}
(ROOT/'data/card_frames.json').write_text(json.dumps(frames,separators=(',',':')))
print('Display contours:',len(frames),'original images unchanged')
