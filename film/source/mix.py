"""Mix for "TDS Corruption Tracker · Fig. 1": foley (paper, pen, brass, wood) + narration + score ducked under it → out/mix.wav
Foley synthesis adapted from the Lemo-Opuscar blueprint demo (MIT, see LICENSE). Run: "$LIB/.venv/bin/python" mix.py"""
import sys, os, json, numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, os.path.join(ROOT, 'core/audio'))
import sfx
from sfx import SR, t_, noise, bp, lp, hp, norm, env_exp, add, compress, limit
rng = np.random.default_rng(7)
ev = json.load(open(os.path.join(HERE, 'events.json')))
DUR = ev['dur'] + .9
N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def nz(d): return rng.standard_normal(int(round(d * SR)))
def tt(d): return np.arange(int(round(d * SR))) / SR
def ex(d, tau): return np.exp(-tt(d) / tau)
# ——— paper and drafting tools ———
def pen(d, v=1.0):
    """Technical pen on paper: 2–6 kHz grainy noise + irregular amplitude from the paper fibres"""
    d = max(d, .05); x = bp(nz(d), 1800, 6500, 2)
    grain = np.clip(lp(rng.standard_normal(len(x)), 60) * 6 + 1, .2, 2)
    e = np.minimum(1, tt(d) / .015) * np.minimum(1, (d - tt(d)) / .03)
    return norm(x * grain * e) * .5 * v
def letter(d, v=1.0):
    """Writing: a string of short strokes"""
    out = np.zeros(int(d * SR) + SR // 10); p = 0.0
    while p < d:
        L = rng.uniform(.04, .11); s = pen(L, rng.uniform(.5, 1)); i = int(p * SR); out[i:i + len(s)] += s[:len(out) - i]; p += L + rng.uniform(.02, .07)
    return out * v
def hatchs(d, v=1.0):
    out = np.zeros(int(d * SR) + SR // 10); p = 0.0
    while p < d:
        s = pen(.05, rng.uniform(.6, 1)); i = int(p * SR); out[i:i + len(s)] += s[:len(out) - i]; p += 1 / 13
    return out * v
def compass(d, v=1.0):
    x = pen(d, .8); q = tt(d)
    sq = np.sin(2 * np.pi * (2600 + 80 * np.sin(2 * np.pi * 5 * q)) * q) * .05 * np.sin(np.pi * q / d)
    return (x + sq) * v
def slide(d, v=1.0, f=900):
    """Wooden T-square sliding on paper: low-passed noise + fine chatter"""
    q = tt(d); x = lp(nz(d), f) * (1 + .3 * np.sin(2 * np.pi * 31 * q)); e = np.sin(np.pi * np.minimum(1, q / d)) ** .7
    return norm(x * e) * .5 * v
def unroll():
    d = .6; q = tt(d); x = hp(nz(d), 1500) * (np.abs(lp(rng.standard_normal(len(q)), 40)) * 5) * np.minimum(1, q / .05)
    roll = lp(nz(d), 400) * .6
    return norm((x + roll) * (1 - q / d) ** .5) * .6
def fit(x, d): n = int(round(d * SR)); return np.pad(x, (0, max(0, n - len(x))))[:n]
def slap():
    d = .4; x = fit(sfx.thump(1, 95) * .9, d)
    c = hp(nz(d), 1200) * ex(d, .012); return norm(x + c * .9) * .9
def paperpuff(v=1.0):
    d = .5; q = tt(d); x = lp(nz(d), 250) * np.sin(np.pi * q / d) ** 2 + hp(nz(d), 3000) * ex(d, .05) * .15
    return norm(x) * .5 * v
def swell(d, v=1.0):
    q = tt(d); x = bp(nz(d), 300, 1500) * (q / d) ** 2; return norm(x) * .25 * v
# ——— machine (brass, wood, chain)———
def brass(v=1.0, p=1.0):
    d = .09; q = tt(d)
    x = hp(nz(d), 3000) * ex(d, .0012) + sum(a * np.sin(2 * np.pi * f * p * q + rng.random() * 6) * ex(d, tau) for f, a, tau in [(3100, .6, .014), (5200, .4, .009), (1700, .3, .02)])
    return norm(x) * v
def tick(v=1.0):
    d = .07; q = tt(d)
    tock = np.sin(2 * np.pi * 900 * q) * ex(d, .008) * .6 + lp(nz(d), 2000) * ex(d, .004) * .4
    return norm(brass(.7, 1.3)[:len(q)] + tock) * v
def bellows(v=1.0, d=.45):
    q = tt(d); return norm(lp(nz(d), 700) * np.sin(np.pi * q / d) ** 2) * .35 * v
def chain(d):
    out = np.zeros(int(d * SR) + SR // 10)
    for k in range(int(d * 14)):
        s = brass(rng.uniform(.08, .18), rng.uniform(1.6, 2.4)); i = int((k / 14 + rng.uniform(0, .02)) * SR); out[i:i + len(s)] += s[:len(out) - i]
    return out
def winddown(d):
    out = np.zeros(int(d * SR) + SR // 5); p = 0.0; gap = .14
    while p < d:
        s = tick(.8); i = int(p * SR); out[i:i + len(s)] += s[:len(out) - i]; p += gap; gap *= 1.35
    return out
def rubberstamp():
    d = .5; x = fit(sfx.thump(1, 60), d) + hp(nz(d), 800) * ex(d, .01) * .7 + lp(nz(d), 1500) * ex(d, .04) * .3
    return norm(x)
def drop(v=1.0):
    d = .08; q = tt(d); x = lp(nz(d), 2500) * ex(d, .006) + np.sin(2 * np.pi * rng.uniform(700, 1100) * q) * ex(d, .012) * .4
    return norm(x) * v
def rainbed(d):
    q = tt(d); x = bp(nz(d), 1500, 7000) * .5 + lp(nz(d), 500) * .3
    e = np.minimum(1, q / 1.0) * np.minimum(1, (d - q) / 1.5); return norm(x) * e * .12
def cap():
    d = .06; q = tt(d); return norm(hp(nz(d), 2000) * ex(d, .003) + np.sin(2 * np.pi * 2400 * q) * ex(d, .01) * .5) * .8
def room(d):
    return norm(lp(sfx.brown(d), 400)) * .02
# ——— this film's extra sounds ———
def ratchet(v=1.0): return brass(.55 * v, 1.9) + fit(tick(.35 * v), .09)
def clunk(v=1.0, f=85):
    d = .45; x = fit(sfx.thump(1, f), d) + fit(brass(.5, .7), d) * .5 + lp(nz(d), 900) * ex(d, .02) * .4
    return norm(x) * v
def rustle(d, v=1.0):
    q = tt(d); x = bp(nz(d), 500, 4000) * np.abs(lp(rng.standard_normal(len(q)), 9)) * 4 * np.sin(np.pi * q / d) ** .8
    return norm(x) * .35 * v
def roll(d):
    q = tt(d); rumble = lp(nz(d), 220) * (1 + .5 * np.sin(2 * np.pi * 7 * q * (1 + q)))
    return norm(rumble * np.minimum(1, q / .1) * np.minimum(1, (d - q) / .08)) * .6
def air(d): return lp(sfx.whoosh(d, .5), 1800)
# ——— events → foley ———
G = {'pen': .55, 'letter': .5, 'hatch': .45}
for e in ev['ev']:
    t, ty, v, d, pan = e['t'], e['type'], e.get('v', 1.0), e.get('d', .5), e.get('pan', 0)
    if ty == 'pen': add(FX, pen(d, v), t, G['pen'], pan)
    elif ty == 'letter': add(FX, letter(d, v), t, G['letter'], pan)
    elif ty == 'hatch': add(FX, hatchs(d, v), t, G['hatch'])
    elif ty == 'tick': add(FX, tick(v), t, .32, -.1)
    elif ty == 'ratchet': add(FX, ratchet(v), t, .3, .15)
    elif ty == 'click': add(FX, brass(v), t, .6)
    elif ty == 'flutter': add(FX, paperpuff(.8) + fit(sfx.whoosh(.3, .3), .5), t, .5)
    elif ty == 'slap': add(FX, slap(), t, .85 if t < 10 else .55)
    elif ty == 'slide': add(FX, slide(d, .8), t, .6)
    elif ty == 'clunk': add(FX, clunk(1.0, 70 if t > 33 else 90), t, 1.0 if t > 33 else .7)
    elif ty == 'rustle': add(FX, rustle(d, v), t, .55, .2)
    elif ty == 'detent': add(FX, brass(1.0, .9), t, .7); add(FX, cap(), t + .02, .4)
    elif ty == 'air': add(FX, air(d), t, .35, .3)
    elif ty == 'stamp': add(FX, sfx.whoosh(.22, .4)[:int(.22 * SR)], t - .2, .35); add(FX, rubberstamp(), t, 1.0)
    elif ty == 'swell': add(FX, swell(d), t, .6)
    elif ty == 'creak': add(FX, sfx.creak(.6), t, .4, .2)
    elif ty == 'roll': add(FX, roll(d), t, .7, .2)
add(FX, room(DUR - .2), 0, 1.0)
# ——— narration ———
vo_spans = []
for e in ev['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voices', e['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = soxr.resample(y, sr, SR)
    y = hp(y, 80); y = compress(norm(y, .9), thr=.3, ratio=3)
    add(VO, y, e['t'], 1.0); vo_spans.append((e['t'], e['t'] + len(y) / SR))
# ——— score + ducking ———
mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav'))
M = np.zeros((N, 2)); M[:min(N, len(mus))] = mus[:N]
duck = np.ones(N)
for a, b in vo_spans:
    i0, i1 = int((a - .15) * SR), int((b + .25) * SR); duck[max(0, i0):i1] = .36
from scipy.ndimage import uniform_filter1d
duck = uniform_filter1d(duck, int(.25 * SR))
M *= duck[:, None]
fxd = 1 - (1 - duck) * .5
mix = M * .9 + FX * .5 * fxd[:, None] + VO * .72
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def rms(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
def arms(x):
    a = np.abs(x).mean(1) if x.ndim > 1 else np.abs(x); s = x[a > 1e-3]; return rms(s)
print('mix', mix.shape, 'music', round(arms(M * .9), 1), 'fx', round(arms(FX * .5), 1), 'vo (active)', round(arms(VO * .72), 1))
