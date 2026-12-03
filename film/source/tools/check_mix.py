"""Narration intelligibility on the final mix: cut out/mix.wav at each subtitle, transcribe with Whisper, compare with the script.
Run: HF_HUB_DISABLE_XET=1 "$LIB/.venv/bin/python" tools/check_mix.py [audio.wav]"""
import os, sys, json, re, numpy as np, soundfile as sf, soxr
from faster_whisper import WhisperModel
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
m = WhisperModel('base.en', device='cpu', compute_type='int8')
y, sr = sf.read(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'out', 'mix.wav'))
if y.ndim > 1: y = y.mean(1)
y = soxr.resample(y, sr, 16000)
subs = json.load(open(os.path.join(HERE, 'subs.json')))
L = {l['id']: l for l in json.load(open(os.path.join(HERE, 'lines.json')))}
W = {'three': '3', 'two': '2', 'one': '1'}
norm = lambda s: [W.get(w, w) for w in re.sub(r'[^a-z0-9 ]', ' ', s.lower().replace("'", '').replace('-', ' ')).split()]
bad = 0
for s, lid in zip(subs, sorted(L, key=lambda k: int(k[1:]))):
    seg = y[int(max(0, s['t0'] - .2) * 16000): int((s['t1'] + .2) * 16000)].astype(np.float32)
    got = ' '.join(x.text.strip() for x in m.transcribe(seg, beam_size=5, language='en')[0])
    want = L[lid].get('asr', L[lid]['text']); ok = norm(got) == norm(want); bad += not ok
    print('OK  ' if ok else 'DIFF', lid, '|', got)
print('mismatches:', bad); sys.exit(1 if bad else 0)
