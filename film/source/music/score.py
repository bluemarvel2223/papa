"""Original score for "TDS Corruption Tracker · Fig. 1": a small invention in A minor, 96 bpm (beat 0.625 s, bar 2.5 s).
Cue map (TREATMENT.md §6): A 0 · B 5 · C 15 · D 25 (silence from 28.75) · E 30 (stamp dry; bassoon pedal; tutti at 33.75) · F 37.5 (round, open fifth).
Run: "$LIB/.venv/bin/python" music/score.py   → music/score.wav (48 kHz stereo)
"""
import sys, os
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR

HERE = os.path.dirname(os.path.abspath(__file__))
S.seed(11)
BEAT = .625; BAR = 4 * BEAT; S16 = BEAT / 4; E8 = BEAT / 2
DUR = 47.0
def B(n, beat=0.0): return (n - 1) * BAR + beat * BEAT
EV = []
def seq(inst, t0, notes, step, vel=.7, pan=0., dur=None, g=1.0, accent=True):
    for i, n in enumerate(notes):
        if n is None: continue
        v = vel * (1.08 if accent and i % 4 == 0 else .93)
        EV.append((t0 + i * step, inst, n, dur or step * 1.1, min(1, v), pan, g))
def tr(notes, s): return [None if n is None else S.name(S.midi(n) + s) for n in notes]
def hold(inst, t, notes, d, vel=.6, pan=0., g=1.0):
    for n in notes: EV.append((t, inst, n, d, vel, pan, g))

# the motive: a weight placed, then the pan settling (rise, fall, small overshoot)
M  = ['A4', 'C5', 'E5', 'A5', 'G5', 'E5', 'C5', 'E5', 'F5', 'E5', 'D5', 'C5', 'B4', 'C5', 'D5', 'B4']
M2 = ['E4', 'G4', 'B4', 'E5', 'D5', 'B4', 'G#4', 'B4', 'C5', 'B4', 'A4', 'G#4', 'E4', 'G#4', 'A4', 'B4']
HP, BS = .18, -.28

# ——— A (bars 1–2, 0–5): the motive alone, in eighths — a line drawn on an empty sheet ———
seq('harpsichord', B(1), M[:8], E8, vel=.62, pan=HP)
seq('harpsichord', B(2), M[8:], E8, vel=.62, pan=HP)
hold('harpsichord', B(2, 2), ['A2', 'E3'], 1.2, .45, -.05)           # 3.75: card drops in

# ——— B (bars 3–6, 5–15): the belt — the invention starts; pizzicato on every escapement beat ———
seq('harpsichord', B(3), M, S16, vel=.68, pan=HP)
seq('harpsichord', B(4), M2, S16, vel=.68, pan=HP)
seq('bassoon_stac', B(4), tr(M, -24), S16, vel=.6, pan=BS)
seq('harpsichord', B(5), ['C5', 'E5', 'A5', 'E5', 'F5', 'A5', 'D6', 'A5', 'B5', 'G5', 'E5', 'G5', 'C6', 'G5', 'E5', 'C5'], S16, vel=.7, pan=HP)
seq('bassoon_stac', B(5), ['A2', 'E3', 'D3', 'A2', 'G2', 'D3', 'C3', 'G2'], E8, vel=.62, pan=BS)
seq('harpsichord', B(6), ['D5', 'F5', 'A5', 'F5', 'E5', 'G#5', 'B5', 'G#5', 'A5', 'E5', 'C5', 'E5', 'B4', 'G#4', 'E4', 'G#4'], S16, vel=.72, pan=HP)
seq('bassoon_stac', B(6), ['F2', 'A2', 'E2', 'G#2', 'A2', 'C3', 'E2', 'E2'], E8, vel=.64, pan=BS)
for b in range(3, 7):
    for k in range(4):
        root = {3: 'A3', 4: 'E3', 5: 'A3', 6: 'E3'}[b]
        EV.append((B(b, k), 'cellos_pizz', root, .3, .5 if k else .58, -.12, .8))
# 12.5: the calipers close — a two-note chime
hold('harpsichord', B(6), ['E5', 'B5'], .4, .6, .3)

# ——— C (bars 7–10, 15–25): the ladder — full counterpoint descending, a rung per beat ———
DESC = [['A5', 'E5', 'C5', 'E5'], ['G5', 'D5', 'B4', 'D5'], ['F5', 'C5', 'A4', 'C5'], ['E5', 'B4', 'G#4', 'B4']]
for b in range(7, 11):
    seq('harpsichord', B(b), sum(DESC, []), S16, vel=.66 if b < 10 else .6, pan=HP)
bass = ['A2', 'G2', 'F2', 'E2']
for b in range(7, 10):
    seq('bassoon_stac', B(b), [x for n in bass for x in (n, S.name(S.midi(n) + 12))], E8, vel=.62, pan=BS)
    seq('cellos_spic', B(b), [x for n in bass for x in (S.name(S.midi(n) + 12), None)], E8, vel=.6, pan=-.35, g=.85)
    seq('violins_spic', B(b), [None, 'C5', None, 'B4', None, 'A4', None, 'G#4'], E8, vel=.55, pan=.38, g=.8)
# 20.0: the card becomes a weight — a low accented chord on the downbeat of bar 9
hold('bassoon', B(9), ['A2'], .9, .7, BS)
hold('cellos_spic', B(9), ['A2', 'E3'], .3, .75, -.3)
# bar 10 thins: the denial floats away, the weight slides to the tray (cadence on 25)
seq('bassoon_stac', B(10), ['F2', None, 'E2', None, 'D2', None, 'E2', None], E8, vel=.55, pan=BS)

# ——— D (bars 11–12, 25–30): it waits — bassoon alone, then nothing from 28.75 ———
EV.append(dict(t=B(11), inst='bassoon', pitch='A2', dur=1.8, vel=.5, pan=BS, attack=.08))
EV.append(dict(t=B(11, 3), inst='bassoon', pitch='C3', dur=1.1, vel=.46, pan=BS))
EV.append(dict(t=B(12), inst='bassoon', pitch='B2', dur=1.2, vel=.42, pan=BS, release=.35))
hold('harpsichord', B(11), ['A4'], .5, .42, HP)
hold('harpsichord', B(11, 2), ['C5'], .5, .38, HP)
# silence 28.75 → 30.8 (the stamp lands at 30.0 with nothing under it)

# ——— E (bars 13–15, 30–37.5): the weight becomes real ———
EV.append(dict(t=30.8, inst='bassoon', pitch='E2', dur=2.95, vel=.62, pan=-.1, attack=.5))       # pedal while it rolls
EV.append(dict(t=31.6, inst='cellos', pitch='E3', dur=2.15, vel=.42, pan=-.3, attack=.8, release=.2))
T = 33.75                                                                                       # lands on the FOR pan
hold('harpsichord', T, ['A2', 'E3', 'A3', 'C#4', 'E4', 'A4'], 1.2, .78, .05)                   # A major: it moves
hold('bassoon', T, ['A2'], 1.25, .72, BS)
hold('cellos_spic', T, ['A2'], .3, .8, -.35); hold('violins_spic', T, ['A4', 'E5'], .3, .72, .38)
EV.append(dict(t=T, inst='violins', pitch='C#5', dur=2.4, vel=.42, pan=.35, attack=.05))
EV.append(dict(t=T, inst='cellos', pitch='A2', dur=3.0, vel=.45, pan=-.3, attack=.05))
# the needle settles: motive in sixteenths, tutti, rising to bar 16
seq('harpsichord', B(15), M, S16, vel=.66, pan=HP)
seq('violins_pizz', B(15), M[::2], E8, vel=.55, pan=.35, g=.8)
seq('bassoon_stac', B(15), ['A2', 'E2', 'A2', 'C3', 'D3', 'C3', 'B2', 'E2'], E8, vel=.58, pan=BS)

# ——— F (bars 16–18, 37.5–45): the motive as a round, ending on an open fifth ———
seq('harpsichord', B(16), M, E8 * 1.0, vel=.52, pan=HP, dur=.3)                                # under v9 — light
seq('bassoon_stac', B(16, 2), tr(M[:12], -12), E8, vel=.46, pan=BS)
seq('violins_pizz', B(17), M[:12], E8, vel=.46, pan=.38, g=.8)
seq('cellos_pizz', B(17, 2), tr(M[:8], -12), E8, vel=.44, pan=-.35, g=.8)
EV.append(dict(t=B(16), inst='cellos', pitch='A2', dur=6.5, vel=.32, pan=-.3, attack=1.0, release=.6))
END = B(18, 3)                                                                                  # 44.375: the next card drops
hold('harpsichord', END, ['A2', 'E3', 'A3', 'E4'], 2.5, .6, .05)
hold('violins', END, ['E5'], 2.4, .38, .35); hold('cellos', END, ['A2'], 2.4, .4, -.3)
EV.append(dict(t=END, inst='bassoon', pitch='A2', dur=2.2, vel=.48, pan=BS, release=.6))

# ——— render ———
for i, e in enumerate(EV):    # drop anything that would sound inside the silence 28.75–30.8
    t = e['t'] if isinstance(e, dict) else e[0]
    assert not (28.75 <= t < 30.8), ('note in the silence', e)
mix = S.render(EV, dur=DUR)
mix = S.room(mix, size=.35, mix=.16)
q = np.arange(len(mix)) / SR                              # make sure the silence is real (reverb tails fade by 29.4)
g = np.ones(len(mix)); g[(q >= 28.75) & (q < 30.8)] = 0
from scipy.ndimage import uniform_filter1d
g = np.minimum(g, uniform_filter1d(g, int(.6 * SR)) * 2); g = np.clip(g, 0, 1)
mix *= g[:, None]
mix /= max(1e-9, np.abs(mix).max()) / .9
sf.write(os.path.join(HERE, 'score.wav'), mix.astype(np.float32), SR)
print('score', mix.shape, 'events', len(EV))
print(S.credits(sorted({(e['inst'] if isinstance(e, dict) else e[1]) for e in EV})))
