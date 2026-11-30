"""Build paper-card cues from Kenney CC0 recordings. Requires numpy and soundfile."""
import hashlib
import json
from pathlib import Path
import numpy as np
import soundfile as sf
ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'tools/audio_sources/kenney'
OUT = ROOT / 'assets/audio/sfx'
RATE = 44100

def recording(name):
    x, rate = sf.read(SOURCE / (name + '.ogg'), always_2d=True)
    assert rate == RATE
    x = x.mean(axis=1)
    spectrum = np.fft.rfft(x)
    hz = np.fft.rfftfreq(len(x), 1 / RATE)
    spectrum *= (hz * hz / (hz * hz + 75 ** 2)) / np.sqrt(1 + (hz / 7500) ** 8)
    x = np.fft.irfft(spectrum, len(x))
    active = np.flatnonzero(abs(x) > max(abs(x)) * .025)
    return x[max(0, active[0] - 350):min(len(x), active[-1] + 1300)]

def mix(parts):
    clips = [(int(offset * RATE), recording(name), gain) for offset, name, gain in parts]
    result = np.zeros(max(start + len(clip) for start, clip, _ in clips))
    for start, clip, gain in clips:
        result[start:start + len(clip)] += clip * gain
    fade_in = min(int(.012 * RATE), len(result) // 2)
    fade_out = min(int(.045 * RATE), len(result) // 2)
    result[:fade_in] *= np.sin(np.linspace(0, np.pi / 2, fade_in)) ** 2
    result[-fade_out:] *= np.sin(np.linspace(np.pi / 2, 0, fade_out)) ** 2
    result *= .32 / max(abs(result))
    result[0] = result[-1] = 0
    return result

RECIPES = {
    'click': [(0, 'card-place-2', .5)],
    'deal': [(0, 'card-slide-1', 1)],
    'play': [(0, 'card-place-1', 1)],
    'discard': [(0, 'card-shove-1', 1)],
    'flip': [(0, 'card-fan-1', 1)],
    'special': [(0, 'card-slide-3', .6), (.16, 'card-place-3', .7)],
    'settle': [(0, 'card-place-1', .7), (.12, 'card-place-2', .6)],
    'win': [(0, 'card-fan-1', .6), (.22, 'card-place-2', .7), (.4, 'card-place-3', .5)],
    'warning': [(0, 'card-place-2', .4), (.16, 'card-place-2', .3)],
}
if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    report = {}
    for name, parts in RECIPES.items():
        audio = mix(parts)
        if name in ['click', 'warning']: audio *= .5
        sf.write(OUT / (name + '.wav'), audio, RATE, subtype='PCM_16')
        report[name] = {'sources': parts, 'seconds': len(audio) / RATE, 'peak': float(max(abs(audio)))}
    report['source_sha256'] = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in SOURCE.glob('*.ogg')}
    (OUT / 'provenance.json').write_text(json.dumps(report, indent=2))
    print('Prepared 9 paper-card cues with zero endpoints and 9.9 dB headroom')
