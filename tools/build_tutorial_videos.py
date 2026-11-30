#!/usr/bin/env python3
"""Encode real Godot Movie Maker captures with step captions. Never synthesizes game frames.
Run tools/record_gameplay.gd for each mode first; see docs/gameplay_video_20261109.md.
"""
import argparse, json, subprocess, tempfile
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
FONT = ROOT / 'assets/fonts/GenSenRounded2TW-B.otf'
FPS = 24


def wrap(text, limit=49):
    lines, line, width = [], '', 0
    for char in text:
        size = 0.55 if ord(char) < 128 else 1
        if width + size > limit:
            lines.append(line)
            line, width = '', 0
        line += char
        width += size
    if line:
        lines.append(line)
    return '\n'.join(lines)


def build(ffmpeg, capture_dir, mode):
    recording = capture_dir / f'zide-{mode}-live.avi'
    cues = json.loads((ROOT / f'output/gameplay_recording/{mode}_steps.json').read_text())
    if cues['source'] != 'running Godot game; injected mouse/keyboard input; no fixture results':
        raise ValueError('Expected live game capture provenance')
    if not recording.is_file():
        raise FileNotFoundError(recording)
    steps = cues['steps']
    output = ROOT / f'web/tutorial_media/{mode}.mp4'
    output.parent.mkdir(parents=True, exist_ok=True)
    pending = output.with_suffix('.pending.mp4')
    with tempfile.TemporaryDirectory(prefix='zide-captions-') as temp:
        temp = Path(temp)
        title = temp / 'title.txt'
        title.write_text('實機操作錄影  /  ' + ('遊戲 1　資安防守戰' if mode == 'game1' else '遊戲 2　資安攻防戰') + '  /  本機試玩 / 展示席代操作', encoding='utf-8')
        filters = ['pad=1280:920:0:0:color=0x153f39', f"drawtext=fontfile='{FONT}':textfile='{title}':fontsize=17:fontcolor=0xf5d994:x=24:y=813"]
        for i, step in enumerate(steps):
            textfile = temp / f'caption-{i}.txt'
            textfile.write_text(wrap(step['caption'].replace('；', '，')), encoding='utf-8')
            start = 0 if i == 0 else step['frame'] / FPS
            end = steps[i+1]['frame'] / FPS if i+1 < len(steps) else 10000
            filters.append(f"drawtext=fontfile='{FONT}':textfile='{textfile}':fontsize=23:fontcolor=white:x=24:y=847:line_spacing=4:enable='gte(t,{start})*lt(t,{end})'")
        subprocess.run([ffmpeg, '-hide_banner', '-loglevel', 'warning', '-y', '-i', str(recording), '-vf', ','.join(filters), '-an', '-c:v', 'libx264', '-preset', 'fast', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(pending)], check=True)
    pending.replace(output)
    print(output)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--ffmpeg', default='ffmpeg')
    parser.add_argument('--capture-dir', type=Path, default=Path('/tmp'))
    parser.add_argument('--mode', choices=['game1', 'game2', 'both'], default='both')
    args = parser.parse_args()
    for game in ['game1', 'game2'] if args.mode == 'both' else [args.mode]:
        build(args.ffmpeg, args.capture_dir, game)
