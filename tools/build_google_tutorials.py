#!/usr/bin/env python3
"""Edit actual Google-authenticated browser captures into captioned tutorials.

No game frames or outcomes are generated. Source times are recorded in the
manifest so every edit can be traced to the original screen recording.
"""
import argparse
import json
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FONT = ROOT / 'assets/fonts/GenSenRounded2TW-B.otf'


def build(ffmpeg, manifest_path):
    manifest = json.loads(manifest_path.read_text())
    assert manifest['source'] == 'Google-authenticated browser UI screen recording'
    output = ROOT / ('web/tutorial_media/' + manifest['mode'] + '.mp4')
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='zide-google-video-') as folder:
        temp = Path(folder)
        segments = []
        for i, clip in enumerate(manifest['clips']):
            caption = temp / f'caption-{i}.txt'
            caption.write_text(clip['caption'], encoding='utf-8')
            title = temp / 'title.txt'
            title.write_text(manifest['title'] + '  /  Google 帳號登入後實錄  /  本機原型與機器人示範', encoding='utf-8')
            segment = temp / f'{i}.mp4'
            filters = [
                'crop=2816:1300:0:242', 'scale=1600:738', 'fps=24',
                'pad=1600:860:0:0:color=0x153f39',
                f"drawtext=fontfile='{FONT}':textfile='{title}':fontsize=20:fontcolor=0xf5d994:x=28:y=752",
                f"drawtext=fontfile='{FONT}':textfile='{caption}':fontsize=27:fontcolor=white:x=28:y=786:line_spacing=5",
            ]
            subprocess.run([ffmpeg, '-hide_banner', '-loglevel', 'error', '-y',
                            '-ss', str(clip['start']), '-i', clip.get('recording', manifest['recording']),
                            '-t', str(clip['end'] - clip['start']), '-vf', ','.join(filters),
                            '-an', '-c:v', 'libx264', '-preset', 'fast', '-crf', '21',
                            '-pix_fmt', 'yuv420p', str(segment)], check=True)
            segments.append(segment)
        concat = temp / 'concat.txt'
        concat.write_text(''.join(f"file '{p}'\n" for p in segments))
        pending = output.with_suffix('.pending.mp4')
        subprocess.run([ffmpeg, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat',
                        '-safe', '0', '-i', str(concat), '-c', 'copy', '-movflags', '+faststart',
                        str(pending)], check=True)
        pending.replace(output)
    print(output)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('manifest', type=Path)
    parser.add_argument('--ffmpeg', default='ffmpeg')
    args = parser.parse_args()
    build(args.ffmpeg, args.manifest)
