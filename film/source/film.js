// Whole-film timeline: 96 BPM (beat = 0.625 s). Camera, acting, subtitles and sound events all come from here.
import { W, H, g, f, ov, setCam, clear, proj, nibs, line, text, LW, FONT, S, cam, rect, circ } from './draw.js';
import { SW, SH, TB, NOTES, border, header, titleBlock, partsList, notes, handShadow, stamp, wrap, clamp } from './sheet.js';
import { G, BT, CARD, HOP, BELT, GATE, LAD, RUNG, TRAY, SEL, CHUTE, SC, card, weight, realWeight, imprint, ground, hopper, belt, gate, ladder, tray, selector, chute, scale } from './machine.js';
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const ei = t => Math.pow(clamp(t), 3);
const back = (t, s = 1.9) => { t = clamp(t) - 1; return 1 + (s + 1) * t * t * t + s * t * t; };
export const BEAT = 60 / 96, BAR = BEAT * 4;
export const SEC = { A: 0, B: 5, C: 15, D: 25, E: 30, F: 37.5 };
export const DUR = 45;
const bt = (s, k) => SEC[s] + (k - 1) * BEAT;       // section, beat (1-based)

// ——— camera: monotone tracks, hard cuts between segments ———
function mono(keys) {
  const n = keys.length, xs = keys.map(k => k[0]), ys = keys.map(k => k[1]); const d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  return t => { if (t <= xs[0]) return ys[0]; if (t >= xs[n - 1]) return ys[n - 1]; let i = 0; while (t > xs[i + 1]) i++; const h = xs[i + 1] - xs[i], u = (t - xs[i]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h * m[i + 1]; };
}
const trk = keys => { const fs = [0, 1, 2].map(j => mono(keys.map(k => [k[0], k[1][j]]))); return t => fs.map(q => q(t)); };
const CAMS = [
  [0, trk([[0, [870, 930, 1.1]], [4.6, [900, 960, 1.1]], [10.0, [1180, 1060, 1.3]], [12.5, [1240, 1065, 1.3]], [15.0, [1560, 1080, 1.3]]])],
  [SEC.C, trk([[SEC.C, [1800, 1215, 1.9]], [17.2, [1880, 1080, 1.55]], [19.8, [1960, 990, 1.5]], [21.0, [1990, 1190, 1.5]], [23.7, [2000, 1180, 1.5]], [25.0, [2230, 920, 1.45]]])],
  [SEC.D, trk([[SEC.D, [2560, 860, 1.25]], [30.0, [2560, 860, 1.25]], [31.6, [2610, 885, 1.25]], [33.75, [3150, 1140, 1.25]], [SEC.F, [3200, 1170, 1.45]]])],
  [SEC.F, t => { const k = eio(seg(t, SEC.F, 41.6)); const z = Math.exp(lerp(Math.log(1.45), Math.log(.386), k)); return [lerp(3200, 2500, k), lerp(1170, 1400, k), z]; }],
];
function camAt(t) {
  let c = CAMS[0][1]; for (const [t0, fn] of CAMS) if (t >= t0) c = fn;
  let [x, y, z] = c(t);
  if (t >= 30 && t < 30.4) { const k = (t - 30) / .4; y += 7 * Math.sin(k * 18) * (1 - k); x += 3 * Math.sin(k * 23) * (1 - k); }   // stamp bump
  return { x, y, z };
}

// ——— narration / subtitles ———
export let LINES = [], DURS = {};
export const VO = { v1: 1.2, v2: 5.6, v3: 10.6, v4: 15.85, v5: 21.2, v6: 25.6, v7: 27.3, v8: 31.8, v9: 37.9, v10: 41.2 };
const NOTE = {
  v1: 'Fig. 1: an instrument for weighing evidence.', v2: 'Items arrive from the weekly search, or the review inbox.',
  v3: 'Each is checked against a primary record, or a wire report.', v4: 'Then graded. Documented: 3. Reported: 2. Inference: 1.',
  v5: 'A denial, from anyone with a stake, weighs nothing.', v6: 'Then it waits.', v7: 'A person decides.',
  v8: 'Only accepted items move the scale.', v9: 'It measures what has been found. Not guilt.', v10: 'It never says case closed. Updated weekly.',
};
const SUBPOS = { v1: [1080, 70, 760], v2: [1180, 56, 690], v3: [1180, 56, 690], v4: [1250, 800, 620], v5: [1300, 760, 580], v6: [80, 60, 880], v7: [80, 60, 880], v8: [1150, 56, 720], v9: [110, 820, 640], v10: [110, 820, 640] };
export function setLines(lines, dur) { LINES = lines; DURS = dur; }
export function subs() {
  const ids = Object.keys(VO);
  return ids.map((id, i) => { const t0 = VO[id]; let t1 = Math.max(t0 + (DURS[id] || 2) + .6, t0 + 1.8); const nx = ids[i + 1]; if (nx) t1 = Math.min(t1 + .5, VO[nx] - .1); else t1 = Math.min(t1 + 1, DUR - .05); if (id === 'v7') t1 = Math.min(t1, 29.6); return { id, n: i + 1, t0, t1, text: NOTE[id] }; });
}
function subtitle(n, str, u, a, x0, y0, maxW = 880) {
  if (a <= 0) return;
  const c = ov; c.setTransform(1, 0, 0, 1, 0, 0);
  c.font = `400 38px Architects`;
  const ls = wrap(str, 38, maxW), tw = Math.max(...ls.map(l => c.measureText(l).width));
  const w = 124 + tw + 36, h = 58 + ls.length * 46;
  x0 = Math.min(x0, W - 40 - w);
  c.globalAlpha = a;
  c.fillStyle = 'rgba(12,28,62,.6)'; c.fillRect(x0, y0, w, h);
  c.strokeStyle = 'rgba(232,240,250,.9)'; c.lineWidth = 1.2; c.strokeRect(x0 + .5, y0 + .5, w, h);
  c.lineWidth = .8; c.strokeRect(x0 + 5.5, y0 + 5.5, w - 10, h - 10);
  c.beginPath(); c.moveTo(x0 + 108, y0 + 16); c.lineTo(x0 + 108, y0 + h - 16); c.stroke();
  c.beginPath(); c.moveTo(x0, y0 + h); c.lineTo(x0 - 18, y0 + h + 18); c.stroke();
  c.fillStyle = 'rgba(234,241,250,1)'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `700 17px B612`; c.letterSpacing = '3px'; c.fillText('NOTE', x0 + 56, y0 + 28);
  c.font = `700 30px B612`; c.letterSpacing = '0px'; c.fillText(String(n), x0 + 55, y0 + 60);
  c.textAlign = 'left'; c.font = `400 38px Architects`;
  const total = ls.reduce((s, l) => s + l.length, 0); let acc = 0;
  ls.forEach((l, i) => {
    const k = clamp((u * total - acc) / l.length); acc += l.length;
    if (k <= 0) return;
    const yy = y0 + 50 + i * 46, lw = c.measureText(l).width;
    c.save(); c.beginPath(); c.rect(x0 + 124, yy - 30, lw * k + 4, 46); c.clip(); c.fillText(l, x0 + 124, yy + 4); c.restore();
    if (k < 1) { const nx = x0 + 124 + lw * k, gr = c.createRadialGradient(nx, yy, 0, nx, yy, 14); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(nx - 14, yy - 14, 28, 28); c.fillStyle = 'rgba(234,241,250,1)'; }
  });
  c.globalAlpha = 1; c.textBaseline = 'alphabetic';
}

// ——— the item's journey ———
const STEP = { b1: 65, b2: (1790 - 1080) / 4 };
function beltPhase(t) {   // belt surface travel: steps on the beat with a 0.35-beat ease-out
  let p = 0;
  for (let k = 0; k < 8; k++) p += STEP.b1 * eo(seg(t, SEC.B + k * BEAT, SEC.B + (k + .35) * BEAT));
  for (let k = 0; k < 4; k++) p += STEP.b2 * eo(seg(t, 12.5 + k * BEAT, 12.5 + (k + .45) * BEAT));
  return p;
}
const PLAT0 = 15.4, PLAT1 = 19.6;
function platY(t) { return lerp(BT, RUNG.doc, eio(seg(t, PLAT0, PLAT1))); }
const WX = { rung: 1990, tray: 2470 };
// the weight on its way after the stamp: returns {x, by, rot, lift}
function realPath(t) {
  const [ax, ay] = CHUTE.a, [bx, by] = CHUTE.b, ang = Math.atan2(by - ay, bx - ax);
  const lift = .5 * eo(seg(t, 30.8, 31.6));
  if (t < 32.0) return { x: WX.tray, y: TRAY.y - 18 * lift, rot: 0, lift };
  if (t < 32.5) { const k = ei(seg(t, 32.0, 32.5)); return { x: lerp(WX.tray, ax, k), y: lerp(TRAY.y - 9, ay, k * k), rot: ang * ss(seg(t, 32.3, 32.5)), lift }; }
  if (t < 33.3) { const k = ei(seg(t, 32.5, 33.3)) * .7 + seg(t, 32.5, 33.3) * .3; return { x: lerp(ax, bx, k), y: lerp(ay, by, k), rot: ang, lift }; }
  return null;
}

// ——— sound events ———
export const EV = [];
function ev(t, type, o = {}) { EV.push({ t: +t.toFixed(3), type, ...o }); }
{
  ev(0.0, 'pen', { d: .9, v: 1 });                                   // the centre line
  for (const [t, d, v] of [[.6, .5, .7], [1.0, .6, .8], [1.5, .5, .7], [1.9, .4, .6], [2.3, .5, .5]]) ev(t, 'pen', { d, v });
  ev(2.2, 'hatch', { d: .6 }); ev(2.75, 'letter', { d: .6, v: .6 }); ev(3.05, 'letter', { d: .5, v: .5 });
  ev(3.2, 'flutter', { v: .6 }); ev(3.75, 'slap', { v: 1 });
  for (const [t, d] of [[2.7, .4], [3.4, .6], [4.0, .5], [4.6, .4]]) ev(t, 'pen', { d, v: .5 });
  for (let k = 0; k < 8; k++) ev(SEC.B + k * BEAT, 'tick', { v: k % 2 ? .7 : 1 });
  for (const [t, d] of [[6.8, .5], [7.3, .5], [7.8, .4], [8.2, .4], [8.6, .5]]) ev(t, 'pen', { d, v: .6 });
  ev(8.9, 'hatch', { d: .4 }); ev(9.1, 'letter', { d: .5, v: .6 }); ev(9.4, 'letter', { d: .4, v: .5 });
  for (let i = 0; i < 4; i++) ev(10.75 + i * .33, 'pen', { d: .3, v: .45 });
  ev(12.0, 'letter', { d: .4, v: .8 }); ev(12.5, 'click', { v: 1 });
  for (let k = 0; k < 4; k++) ev(12.5 + k * BEAT, 'tick', { v: 1.1 });
  for (const [t, d] of [[11.6, .5], [12.1, .4], [13.0, .5], [13.6, .4], [14.0, .3]]) ev(t, 'pen', { d, v: .45 });
  for (let k = 0; k < 14; k++) ev(PLAT0 + k * (PLAT1 - PLAT0) / 14, 'ratchet', { v: .55 });
  for (const t of [16.82, 18.12, 19.36]) { ev(t, 'pen', { d: .5, v: .9 }); ev(t + .02, 'click', { v: .55 }); ev(t + .3, 'letter', { d: .5, v: .55 }); }
  ev(19.65, 'slide', { d: .3 }); ev(20.0, 'clunk', { v: 1 });
  ev(20.62, 'flutter', { v: .35 }); ev(21.0, 'pen', { d: .5, v: .4 }); ev(22.85, 'air', { d: 1.1 });
  for (const [t, d] of [[22.0, .5], [22.6, .5], [23.2, .4], [23.6, .5], [24.2, .4]]) ev(t, 'pen', { d, v: .45 });
  ev(23.4, 'letter', { d: .6, v: .5 }); ev(24.0, 'slide', { d: .8 }); ev(24.85, 'clunk', { v: .45 });
  ev(27.0, 'rustle', { d: 1.2 }); ev(28.1, 'ratchet', { v: 1 }); ev(28.25, 'ratchet', { v: .9 }); ev(28.45, 'detent', { v: 1 }); ev(28.8, 'rustle', { d: .8, v: .5 });
  ev(30.0, 'stamp', { v: 1 });
  ev(30.8, 'swell', { d: 1.0 }); ev(31.6, 'creak', { d: .4 }); ev(32.0, 'roll', { d: 1.3 }); ev(33.75, 'clunk', { v: 1.25 }); ev(33.8, 'creak', { d: .9, v: .7 });
  for (let i = 0; i < 6; i++) ev(33.85 + i * .19 * (1 + i * .25), 'tick', { v: .6 - i * .07 });
  ev(35.0, 'letter', { d: .7, v: .7 });
  ev(37.6, 'rustle', { d: 2.4, v: .45 });
  ev(41.2, 'letter', { d: 1.3, v: .7 });
  ev(44.0, 'flutter', { v: .4 }); ev(44.375, 'slap', { v: .55 });
  for (const id of Object.keys(VO)) ev(VO[id], 'vo', { id });
  EV.sort((a, b) => a.t - b.t);
}

// ——— on-screen text that must be readable (readcheck) ———
let TX = [];
function tx(id, str, x, y, size, pass) {   // box from sheet coords
  const [sx, sy] = S(x, y), w = str.length * size * .55 * cam.z, h = size * 1.2 * cam.z;
  TX.push({ id, text: str, x0: sx, y0: sy - h, x1: sx + w, y1: sy + h * .2, pass });
}
export function texts() { return TX; }

// ——— render one frame ———
export function renderFilm(t) {
  const c = camAt(t); setCam(c); proj.k = 0; clear(); TX = [];
  border(1); header(1, 1);
  const sb = subs();
  notes(sb.map(s => [s.text, seg(t, s.t0 + .1, s.t0 + 1.4)]), 1);
  partsList(1);
  titleBlock({ status: seg(t, 41.2, 42.6) });
  // the centre line: the first stroke of the film
  line([[120, BT + 40], [3720, BT + 40]], { w: LW.hair, dash: 'center', u: eo(seg(t, 0, 1.4)), v: .85 });
  ground(seg(t, .4, 24));

  // card in the hopper / on the belt (drawn first so the hopper's lines read in front)
  const ph = beltPhase(t);
  let cx = HOP.x + ph, cby = BT;
  const showCard = t >= 2.95 && t < 20.35;
  if (showCard) {
    if (t < 3.75) { const k = seg(t, 3.15, 3.75); cby = lerp(560, BT, k * k); }
    else if (t >= 3.75 && t < 3.95) cby = BT - 10 * Math.sin(seg(t, 3.75, 3.95) * Math.PI);
    if (t >= SEC.C) { cx = 1790; cby = platY(t); }
    if (t >= 19.65) cx = lerp(1790, WX.rung, eio(seg(t, 19.65, 19.95)));
    const fade = 1 - seg(t, 20.0, 20.35);
    card(cx, cby, { u: seg(t, 2.95, 3.25), v: fade, lines: 1 });
  }
  // the next card, at the very end
  if (t >= 43.9) { const k = seg(t, 43.95, 44.375); card(HOP.x, t < 44.375 ? lerp(560, BT, k * k) : BT, { u: seg(t, 43.9, 44.05) }); }

  hopper(seg(t, .6, 3.4));
  belt(seg(t, 2.6, 5.2), ph);
  gate(seg(t, 6.8, 9.6), seg(t, 10.7, 12.4));
  ladder(seg(t, 11.5, 14.4), [seg(t, 16.8, 17.6), seg(t, 18.1, 18.9), seg(t, 19.35, 20.1), seg(t, 20.6, 21.3)], platY(t));
  if (showCard && t >= SEC.C && t < 19.65) {   // the card rides in front of the rails
    card(cx, cby, { v: 1 });
  }

  // denial ghost: drawn only in phantom line, then lifts away weightless
  if (t >= 20.6 && t < 24.2) {
    const k = seg(t, 22.85, 24.1), a = (1 - ss(k)) * seg(t, 20.6, 21.0);
    card(2085, RUNG.den - 110 * eo(k), { dash: 'hidden', v: .85 * a, label: 'DENIAL', u: 1 });
  }

  // downstream parts
  tray(seg(t, 22.0, 24.0), eo(seg(t, 31.6, 32.0)) * (1 - seg(t, 34.0, 35.0)));
  const tip = selector(seg(t, 22.4, 24.6), back(seg(t, 28.1, 28.5), 1.4));
  chute(seg(t, 23.0, 24.6));
  const netK = back(seg(t, 33.75, 34.9), 2.2);
  const pans = scale(seg(t, 23.0, 25.0), 3 * netK);
  // pre-loaded weights on both pans (2 points each)
  if (pans.for) {
    const u = seg(t, 24.2, 25.0);
    weight(pans.against[0] + 50, pans.against[1], 2, { u });
    weight(pans.for[0] - 62, pans.for[1], 2, { u });
  }
  const netShown = t < 35.0 ? 0 : 3;
  if (t >= 35.0) {
    const u = seg(t, 35.0, 35.7);
    text('NET +3', SC.x + 70, SC.py - 220, { size: 40, u });
    tx('net', 'NET +3', SC.x + 70, SC.py - 220, 40);
  }

  // the item as a weight
  if (t >= 20.0 && t < 30.8) {
    let x = WX.rung;
    if (t >= 24.0) x = lerp(WX.rung, WX.tray, eio(seg(t, 24.0, 24.85)));
    weight(x, RUNG.doc, 3, { u: seg(t, 20.0, 20.4) });
  }
  if (t >= 30.8) {
    imprint(WX.tray, TRAY.y, 3, seg(t, 31.0, 31.8));
    const real = ss(seg(t, 30.8, 31.6));
    const p = realPath(t);
    if (p) realWeight(p.x, p.y, 3, real, p.lift, p.rot);
    else if (pans.for) {
      // falling from the chute onto the FOR pan, then riding it
      const k = seg(t, 33.3, 33.75), [bx, by] = CHUTE.b, tx0 = pans.for[0] + 62, ty0 = pans.for[1];
      const x = lerp(bx, tx0, k), y = lerp(by, ty0, k * k) - (k < 1 ? 60 * Math.sin(k * Math.PI) * .4 : 0);
      const rot = Math.atan2(CHUTE.b[1] - CHUTE.a[1], CHUTE.b[0] - CHUTE.a[0]) * (1 - ss(k));
      realWeight(x, y, 3, 1, lerp(.5, .2, ss(k)), rot);
    }
  }

  // the decision: a hand's shadow with a pen moves the lever
  const ha = seg(t, 27.0, 27.9) * (1 - seg(t, 28.7, 29.5));
  if (ha > 0) {
    const ent = 1 - eo(seg(t, 27.0, 27.9)), ext = ei(seg(t, 28.7, 29.5));
    handShadow(tip[0] + 260 * ent + 240 * ext, tip[1] + 220 * ent + 260 * ext, ha * .95, -.25);
  }

  // the stamp: the film's only red
  if (t >= 30.0) {
    const k = seg(t, 30.0, 30.08);
    stamp(2330, 480, lerp(1.1, 1, k), clamp(k * 1.2), 'ACCEPTED');
    if (t >= 30.1) tx('stamp', 'ACCEPTED', 2030, 520, 92);
  }
  if (t >= 12.2 && t < 15) tx('match', '✓ MATCH', GATE.x + 210, GATE.top + 150, 36);
  if (t >= 41.2) tx('status', 'OPEN · UPDATED WEEKLY', TB.x0 + 24, TB.y0 + 250 + 104, 46);

  nibs();
  // subtitles
  for (const s of sb) {
    if (t < s.t0 || t > s.t1 + .25) continue;
    const a = clamp((s.t1 + .25 - t) / .25), u = clamp((t - s.t0) / .35);
    const [x, y, mw] = SUBPOS[s.id];
    subtitle(s.n, s.text, u, a, x, y, mw);
  }
  return { sheet: [SW, SH], cam: { ...cam }, seed: 7 };
}
