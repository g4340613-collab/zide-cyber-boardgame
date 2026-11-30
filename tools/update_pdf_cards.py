"""Install reviewed 70x120 mm PDF pages; preserve originals and stable gameplay IDs.
Requires Pillow, numpy, pypdf and Poppler pdftoppm. Never infers deck quantities.
"""
from pathlib import Path
from collections import deque
import argparse, hashlib, json, shutil, subprocess
import numpy as np
from PIL import Image
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / 'source_archive/cards_20261014'
OLD = ARCHIVE / 'previous'
SIZE = (840, 1440)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')


def mask_exterior(im):
    """Only edge-connected white beyond the printed rounded black outline is clear."""
    a = np.array(im.convert('RGBA'))
    white = a[:, :, :3].min(axis=2) >= 235
    h, w = white.shape
    seen = np.zeros((h, w), dtype=bool)
    queue = deque()
    for x, y in [(x, y) for x in range(w) for y in (0, h-1)] + [(x, y) for y in range(h) for x in (0, w-1)]:
        if white[y, x] and not seen[y, x]:
            queue.append((x, y)); seen[y, x] = True
    while queue:
        x, y = queue.popleft()
        for nx, ny in ((x-1, y), (x+1, y), (x, y-1), (x, y+1)):
            if 0 <= nx < w and 0 <= ny < h and white[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True; queue.append((nx, ny))
    assert seen.sum() < w*h*.025, 'Unexpected outer margin; inspect PDF instead of trimming content'
    a[seen, 3] = 0
    return Image.fromarray(a), int(seen.sum())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, default=Path('/Users/wei/Downloads/資得其樂桌遊附件'))
    parser.add_argument('--render-cache', type=Path, default=ROOT/'tmp/pdfs/card_update_20261014/rendered')
    args = parser.parse_args()
    mapping = json.loads((ROOT/'data/pdf_card_pages.json').read_text())
    current = json.loads((ROOT/'data/assets.json').read_text())
    ARCHIVE.mkdir(parents=True, exist_ok=True)
    (ARCHIVE.parent/'.gdignore').touch()
    if not OLD.exists():
        assert current['version'] == 1, 'Original migration snapshot required'
        OLD.mkdir()
        for name in ('assets.json', 'card_rules.json', 'card_frames.json'):
            shutil.copy2(ROOT/'data'/name, OLD/name)
        for card in current['cards']:
            src = ROOT/card['texture'].removeprefix('res://')
            dest = OLD/src.relative_to(ROOT); dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dest)
        shutil.copy2(ROOT/'assets/cards/back.svg', OLD/'assets/cards/back.svg')
    original = json.loads((OLD/'assets.json').read_text())
    original_rules = json.loads((OLD/'card_rules.json').read_text())
    cards = {c['id']:c for c in original['cards']}
    manifest = {'version':2, 'artwork_version':'2026-10-14-pdf', 'physical_size_mm':[70,120],
                'deck_multiplicities_confirmed':False, 'cards':[], 'backs':{}, 'sources':[]}
    covered = set(); outputs = {}; page_report = []
    args.render_cache.mkdir(parents=True, exist_ok=True)
    (ROOT/'tmp/.gdignore').touch()
    for doc in mapping['documents']:
        source = ARCHIVE/doc['file']
        candidates = list(args.source.rglob(doc['file'])) if args.source.exists() else []
        if candidates:
            incoming = candidates[0]
            assert sha(incoming) == doc['sha256'], f'PDF changed: review the page map first: {incoming}'
            if not source.exists(): shutil.copy2(incoming, source)
        assert source.exists() and sha(source) == doc['sha256'], f'Missing reviewed PDF: {source}'
        pdf = PdfReader(source)
        assert len(pdf.pages) == len(doc['pages'])+1
        for page in pdf.pages:
            assert abs(float(page.mediabox.width)/float(page.mediabox.height)-7/12) < .00001
        prefix = args.render_cache/source.stem
        # Poppler pads numbering to the document page count (2-page files use -1).
        for n in range(1,len(pdf.pages)+1):
            unpadded=Path(f'{prefix}-{n}.png'); padded=Path(f'{prefix}-{n:02}.png')
            if unpadded.exists() and not padded.exists(): unpadded.rename(padded)
        fingerprint = args.render_cache/(source.stem+'.sha256')
        cache_valid = fingerprint.exists() and fingerprint.read_text() == doc['sha256']
        if not cache_valid or not all(Path(f'{prefix}-{n:02}.png').exists() for n in range(1,len(pdf.pages)+1)):
            subprocess.run(['pdftoppm','-scale-to-x',str(SIZE[0]),'-scale-to-y',str(SIZE[1]),'-png',str(source),str(prefix)],check=True)
            for n in range(1,len(pdf.pages)+1):
                unpadded=Path(f'{prefix}-{n}.png'); padded=Path(f'{prefix}-{n:02}.png')
                if unpadded.exists() and unpadded != padded: unpadded.replace(padded)
            fingerprint.write_text(doc['sha256'])
        provenance = {'source_pdf':str(source.relative_to(ROOT)), 'source_document':doc['file'], 'source_pdf_sha256':doc['sha256']}
        manifest['sources'].append({**provenance,'page_count':len(pdf.pages),'back_page':1,'kind':doc['kind']})
        occurrences = {}
        for page, cid in enumerate(doc['pages'],2): occurrences.setdefault(cid,[]).append(page)
        for page, cid in [(1,'back_'+doc['kind'])]+list(enumerate(doc['pages'],2)):
            entry = {**provenance,'page':page,'id':cid,'kind':doc['kind'],'side':'back' if page==1 else 'front'}
            if cid in outputs:
                # Two repeated illustrations remain aliases, not invented deck quantities.
                entry['alias_of_page']=occurrences[cid][0]; page_report.append(entry); continue
            raw = Path(f'{prefix}-{page:02}.png')
            im, cleared = mask_exterior(Image.open(raw))
            assert im.size == SIZE
            old = cards.get(cid,{})
            path = old.get('texture','res://assets/cards/'+cid+'.webp')
            out = ROOT/path.removeprefix('res://'); out.parent.mkdir(parents=True,exist_ok=True)
            same = out.exists() and Image.open(out).convert('RGBA').tobytes()==im.tobytes()
            if not same: im.save(out,'WEBP',lossless=True,method=6)
            entry.update(texture=path,texture_size=list(SIZE),sha256=sha(out),render_sha256=sha(raw),transparent_exterior_pixels=cleared)
            outputs[cid]=entry; page_report.append(entry)
            if page==1:
                manifest['backs'][doc['kind']]=entry
            else:
                label = old.get('label',doc.get('labels',{}).get(cid,cid))
                card = {**old,**entry,'label':label,'source_page':page,'duplicate_source_pages':occurrences[cid][1:],
                        'physical_count':None,'effect_verified':old.get('effect_verified',False)}
                card.pop('side'); card.pop('page')
                if old: card['previous_source']={k:v for k,v in old.items() if k!='texture'}
                # Legacy DOCX relationship belongs to previous_source, never to this PDF.
                for key in ('relationship','media','document_order','source_size','source_file'): card.pop(key,None)
                manifest['cards'].append(card); covered.add(cid)
        print(doc['kind'],len(occurrences),'fronts + back',flush=True)
    assert set(cards).issubset(covered), 'Never drop an existing gameplay ID'
    assert len(covered)==88 and len(manifest['backs'])==6 and len(page_report)==96
    rules = original_rules
    for group in ('events','technical'):
        for cid, rule in rules[group].items():
            rule['previous_source_sha256']=rule['source_sha256']
            rule['source_sha256']=outputs[cid]['sha256']
            rule['source_media']=outputs[cid]['source_pdf']+'#page='+str(outputs[cid]['page'])
    rules['artwork_review']={'version':'2026-10-14-pdf','method':'Reviewed PDF renders and source-image similarity, stable IDs; gameplay requirements unchanged','mapping':'res://data/pdf_card_pages.json'}
    write_json(ROOT/'data/assets.json',manifest)
    write_json(ROOT/'data/card_rules.json',rules)
    write_json(ROOT/'data/card_frames.json',{}) # Exterior already alpha-masked at exact 70:120 size.
    write_json(ROOT/'qa/cards_20261014/page_inventory.json',page_report)
    print('Installed 88 front textures + 6 backs; 96 source pages; existing gameplay IDs/quantities preserved.')

if __name__=='__main__': main()
