// The instrument: hopper → belt → check gate → ladder of proof → tray + selector → chute → scale.
// Every part takes a draw-on progress P (0–1) and draws in drafting order: centre lines → outlines → detail → hatching → dimensions → balloon → label.
import { g, f, S, line, knock, fillV, hatch, circ, rect, xf, text, textW, dim, balloon, LW, FONT, TAU, cam, lw, fxShadow, fxUnshadow, solid } from './draw.js';
import { clamp, stag } from './sheet.js';
const lerp = (a, b, t) => a + (b - a) * t;

export const G = 1900;                 // ground line
export const BT = 1300;                // belt top
export const CARD = { w: 110, h: 150 };
export const HOP = { x: 560, rim: 860, throat: 1060, neck: 1110 };
export const BELT = { x0: 460, x1: 1640, r: 40 };
export const GATE = { x: 1085, top: 880 };
export const LAD = { rl: 1720, rr: 1860, top: 600, bot: 1400 };
export const RUNG = { doc: 760, rep: 960, inf: 1160, den: 1440, unit: 150 };
export const TRAY = { x0: 2330, x1: 2700, y: 760 };
export const SEL = { x: 2515, y: 1130, r: 160 };
export const CHUTE = { a: [2700, 790], b: [3250, 1050], w: 64 };
export const SC = { x: 3000, py: 1470, half: 400, post: 150, pan: 130 };

// ——— shapes ———
export function cardPts(cx, by, rot = 0) {
  const { w, h } = CARD, k = 26;
  return xf([[-w / 2, 0], [w / 2, 0], [w / 2, -h + k], [w / 2 - k, -h], [-w / 2, -h]], cx, by, rot);
}
// card: o = {u, v, dash, lines (0-1), rot}
export function card(cx, by, o = {}) {
  const u = o.u ?? 1, rot = o.rot || 0, v = o.v ?? 1, dash = o.dash;
  if (u <= 0) return;
  const P = cardPts(cx, by, rot);
  if (!dash) knock(P);
  line(P, { w: LW.det, closed: true, u, v, dash });
  const { w, h } = CARD, k = 26;
  line(xf([[w / 2 - k, -h], [w / 2 - k, -h + k], [w / 2, -h + k]], cx, by, rot), { w: LW.thin, u: clamp(u * 2 - 1), v, dash, nib: false });
  const ul = o.lines ?? 1;
  for (let i = 0; i < 4; i++) {
    const y = -h + 50 + i * 24, x1 = i === 3 ? 10 : w / 2 - 16;
    line(xf([[-w / 2 + 16, y], [x1, y]], cx, by, rot), { w: LW.hair, u: clamp(ul * 4 - i) * clamp(u * 2 - 1), v: v * .9, dash: dash ? 'hidden' : undefined, nib: false });
  }
  if (o.label !== false) text(o.label || 'ITEM', cx - w / 2 + 16, by - h + 32, { size: 20, font: FONT.tech, weight: 700, ls: 2, u: clamp(u * 2 - 1), v, rot, nib: false });
}
// weight: trapezoid + knob, height = points × 40
export function weightPts(cx, by, pts) {
  const hh = Math.max(14, pts * 40), b = 66, t = 52;
  return [[cx - b, by], [cx + b, by], [cx + t, by - hh], [cx - t, by - hh]];
}
export function weight(cx, by, pts, o = {}) {
  const u = o.u ?? 1, v = o.v ?? 1, dash = o.dash; if (u <= 0) return;
  const P = weightPts(cx, by, pts), hh = Math.max(14, pts * 40);
  const knob = circ(cx, by - hh - 14, 15, 28);
  if (!dash) { knock(P); knock(knob); }
  line(P, { w: LW.out, closed: true, u, v, dash });
  line(knob, { w: LW.det, u: clamp(u * 2 - 1), v, dash, nib: false });
  if (!dash && o.hatch !== false) hatch(P, { sp: 13, u: clamp(u * 2 - 1), v: .55 * v });
  if (o.num !== false) {
    knock(rect(cx - 22, by - hh / 2 - 22, cx + 22, by - hh / 2 + 22));
    text(String(pts), cx, by - hh / 2 + 15, { size: 42, align: 'center', font: FONT.hand, u: clamp(u * 2 - 1), v, nib: false });
  }
}
// the real weight: soft volume, glow and a cast shadow that falls across the lines (the one thing that leaves the drawing language)
export function realWeight(cx, by, pts, real, lift = 0, rot = 0) {
  const hh = pts * 40;
  const R = q => xf(q.map(([x, y]) => [x - cx, y - by]), cx, by, rot);
  const P = R(weightPts(cx, by, pts)), kc = R([[cx, by - hh - 14]])[0], knob = circ(kc[0], kc[1], 15, 28);
  const sh = lift * 70 + 10;
  if (real > 0) {
    fxShadow(P.map(([x, y]) => [x + sh * .7, y + sh]), .55 * real, 10 + lift * 18);
    fxShadow(circ(kc[0] + sh * .7, kc[1] + sh, 15, 20), .4 * real, 8);
  }
  // body: one gradient across the whole shape (light from top-left)
  g.setTransform(1, 0, 0, 1, 0, 0);
  const [ax, ay] = S(cx - 66, by - hh - 30), [bx, byy] = S(cx + 66, by);
  const gr = g.createLinearGradient(ax, ay, bx, byy);
  const hi = lerp(0, .82, real), mid = lerp(0, .46, real), lo = lerp(0, .2, real);
  gr.addColorStop(0, `rgb(${hi * 255 | 0},${hi * 255 | 0},${hi * 255 | 0})`);
  gr.addColorStop(.45, `rgb(${mid * 255 | 0},${mid * 255 | 0},${mid * 255 | 0})`);
  gr.addColorStop(1, `rgb(${lo * 255 | 0},${lo * 255 | 0},${lo * 255 | 0})`);
  const body = () => { g.beginPath(); P.forEach((q, i) => { const [x, y] = S(q[0], q[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath();
    const [kx, ky] = S(kc[0], kc[1]); g.moveTo(kx + 15 * cam.z, ky); g.arc(kx, ky, 15 * cam.z, 0, TAU); };
  g.fillStyle = gr; body(); g.fill('nonzero');
  if (real > 0) {   // glow
    g.save(); g.globalCompositeOperation = 'lighter'; g.filter = `blur(${22 * cam.z}px)`;
    g.fillStyle = `rgba(255,255,255,${.2 * real})`; body(); g.fill('nonzero'); g.restore(); g.filter = 'none';
  }
  line(P, { w: LW.out * lerp(1, 1.25, real), closed: true });
  line(knob, { w: LW.det, nib: false });
  const nc = R([[cx, by - hh / 2 + 15]])[0];
  text(String(pts), nc[0], nc[1], { size: 42, align: 'center', font: FONT.hand, v: lerp(1, .12, real), rot, nib: false });
  if (real > 0) fxUnshadow(P);
}
// the pale unexposed mark the real weight leaves where it was drawn
export function imprint(cx, by, pts, a = 1) {
  if (a <= 0) return;
  const P = weightPts(cx, by, pts);
  fillV(P, .07 * a);
  line(P, { w: LW.thin, closed: true, v: .3 * a, dash: 'hidden', nib: false });
}

// ——— parts ———
export function ground(P) {
  if (P <= 0) return;
  line([[200, G], [3700, G]], { w: LW.out, u: stag(P, 0, 2) });
  hatch(rect(200, G, 3700, G + 46), { sp: 16, u: stag(P, 1, 2), v: .6 });
}

export function hopper(P) {
  if (P <= 0) return;
  const { x, rim, throat, neck } = HOP, L = 0, c = stag(P, 0, 7), o = stag(P, 1, 7), d = stag(P, 2, 7), h = stag(P, 3, 7), dm = stag(P, 4, 7), bl = stag(P, 5, 7), lb = stag(P, 6, 7);
  line([[x, 560], [x, BT + 40]], { w: LW.hair, dash: 'center', u: c, v: .8 });
  const L1 = [[x - 210, rim], [x - 60, throat], [x - 60, neck]], R1 = [[x + 210, rim], [x + 60, throat], [x + 60, neck]];
  line(L1, { w: LW.out, u: o }); line(R1, { w: LW.out, u: o });
  line([[x - 230, rim], [x - 190, rim]], { w: LW.out, u: o, nib: false }); line([[x + 190, rim], [x + 230, rim]], { w: LW.out, u: o, nib: false });
  // review-inbox slot (vertical) with flap
  line([[x - 70, 600], [x - 70, rim - 10]], { w: LW.det, u: d }); line([[x + 70, 600], [x + 70, rim - 10]], { w: LW.det, u: d });
  line([[x - 92, 600], [x - 50, 600]], { w: LW.det, u: d, nib: false }); line([[x + 50, 600], [x + 92, 600]], { w: LW.det, u: d, nib: false });
  // weekly-search chute (inclined)
  line([[150, 640], [x - 214, rim - 6]], { w: LW.det, u: d }); line([[150, 720], [x - 250, rim + 40]], { w: LW.det, u: d });
  // hanger post + arm
  line([[270, G], [270, rim + 30]], { w: LW.out, u: o }); line([[270, rim + 30], [x - 190, rim + 30]], { w: LW.det, u: o, nib: false });
  hatch([[x - 210, rim], [x - 60, throat], [x - 60, neck], [x - 76, neck], [x - 76, throat + 6], [x - 228, rim + 6]], { sp: 9, u: h, v: .7 });
  hatch([[x + 210, rim], [x + 60, throat], [x + 60, neck], [x + 76, neck], [x + 76, throat + 6], [x + 228, rim + 6]], { sp: 9, u: h, v: .7 });
  dim([x - 210, rim], [x + 210, rim], -90, '420', { u: dm, size: 26 });
  balloon([x + 150, rim + 50], [x + 330, rim - 120], 1, { u: bl });
  text('REVIEW INBOX', x - 30, 580, { size: 30, u: lb, align: 'center' });
  text('WEEKLY SEARCH', 180, 610, { size: 30, u: lb, rot: .55 });
}

export function belt(P, phase = 0) {
  if (P <= 0) return;
  const { x0, x1, r } = BELT, cy = BT + r, c = stag(P, 0, 5), o = stag(P, 1, 5), d = stag(P, 2, 5), lb = stag(P, 4, 5);
  line([[x0 - 70, cy], [x1 + 70, cy]], { w: LW.hair, dash: 'center', u: c, v: .7 });
  for (const xc of [x0, x1]) {
    line(circ(xc, cy, r, 48), { w: LW.out, u: o });
    const a0 = phase / r;
    for (let k = 0; k < 3; k++) { const a = a0 + k * TAU / 3; line([[xc, cy], [xc + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8)]], { w: LW.thin, u: d, nib: false }); }
    line([[xc, cy], [xc, G]], { w: LW.det, u: o, nib: false });
    line([[xc - 50, G], [xc + 50, G]], { w: LW.det, u: o, nib: false });
  }
  line([[x0, BT], [x1, BT]], { w: LW.out, u: o }); line([[x0, BT + 2 * r], [x1, BT + 2 * r]], { w: LW.out, u: o });
  // cleats move with the belt
  const sp = 90, off = ((phase % sp) + sp) % sp;
  if (d > 0) for (let x = x0 + off; x < x1; x += sp) line([[x, BT], [x, BT + 12]], { w: LW.thin, nib: false, u: d });
  line([[(x0 + x1) / 2, BT + 2 * r], [(x0 + x1) / 2, G]], { w: LW.det, u: o, nib: false });
  text('BELT', x0 + 90, BT + 2 * r + 52, { size: 26, u: lb, font: FONT.tech, ls: 4, v: .9 });
}

export function gate(P, match = 0) {
  if (P <= 0) return;
  const { x, top } = GATE, c = stag(P, 0, 6), o = stag(P, 1, 6), d = stag(P, 2, 6), h = stag(P, 3, 6), bl = stag(P, 4, 6), lb = stag(P, 5, 6);
  line([[x, top - 80], [x, BT]], { w: LW.hair, dash: 'center', u: c, v: .7 });
  for (const px of [x - 190, x + 190]) { line([[px, top], [px, BT]], { w: LW.out, u: o }); line([[px - 26, top], [px + 26, top]], { w: LW.det, u: o, nib: false }); }
  const bar = rect(x - 220, top - 40, x + 220, top);
  line(bar, { w: LW.out, closed: true, u: o }); hatch(bar, { sp: 10, u: h, v: .6 });
  // hanging reference plate: the record
  line([[x - 40, top], [x - 40, top + 40]], { w: LW.thin, u: d, nib: false }); line([[x + 40, top], [x + 40, top + 40]], { w: LW.thin, u: d, nib: false });
  const pl = rect(x - 70, top + 40, x + 70, top + 210);
  knock(pl); line(pl, { w: LW.det, closed: true, u: d });
  for (let i = 0; i < 4; i++) line([[x - 52, top + 100 + i * 24], [i === 3 ? x + 4 : x + 52, top + 100 + i * 24]], { w: LW.hair, u: clamp(d * 4 - i), nib: false });
  text('RECORD', x - 52, top + 76, { size: 20, font: FONT.tech, weight: 700, ls: 2, u: d, nib: false });
  // projection lines record → card (phantom), then MATCH
  if (match > 0) {
    for (let i = 0; i < 4; i++) {
      const y0 = top + 100 + i * 24, y1 = BT - CARD.h + 50 + i * 24, xr = i === 3 ? x + 4 : x + 52;
      const uu = clamp(match * 2.2 - i * .3);
      line([[x - 52, y0], [x - 39, y1]], { w: LW.hair, dash: 'phantom', u: uu, v: .9, nib: uu < 1 });
      line([[xr, y0], [xr - 6, y1]], { w: LW.hair, dash: 'phantom', u: uu, v: .9, nib: false });
    }
    const um = clamp(match * 3 - 2);
    if (um > 0) { text('✓ MATCH', x + 210, top + 150, { size: 36, u: um }); line([[x + 200, top + 162], [x + 90, top + 140]], { w: LW.hair, u: um, nib: false }); }
  }
  balloon([x - 190, top + 160], [x - 330, top + 60], 2, { u: bl });
  text('CHECK GATE', x - 150, top - 62, { size: 30, u: lb });
  text('PRIMARY RECORD · WIRE REPORT', x - 230, top - 112, { size: 22, u: lb, font: FONT.tech, v: .85 });
}

const RUNGS = [['doc', 'DOCUMENTED', 3], ['rep', 'REPORTED', 2], ['inf', 'INFERENCE', 1], ['den', 'DENIAL', 0]];
// ladder: P = frame, ru = [doc, rep, inf, den] draw-on, plat = platform y
export function ladder(P, ru = [1, 1, 1, 1], plat = BT) {
  if (P <= 0) return;
  const { rl, rr, top, bot } = LAD, c = stag(P, 0, 4), o = stag(P, 1, 4), lb = stag(P, 3, 4);
  line([[(rl + rr) / 2, top - 60], [(rl + rr) / 2, bot + 40]], { w: LW.hair, dash: 'center', u: c, v: .7 });
  line([[rl, top], [rl, G]], { w: LW.out, u: o }); line([[rr, top], [rr, G]], { w: LW.out, u: o });
  line([[rl - 20, top], [rr + 20, top]], { w: LW.out, u: o, nib: false });
  line([[rl - 40, G], [rr + 40, G]], { w: LW.det, u: o, nib: false });
  // elevator platform
  if (o > .3) { const pp = rect(rl + 6, plat, rr - 6, plat + 22); knock(pp); line(pp, { w: LW.det, closed: true, nib: false }); hatch(pp, { sp: 8, v: .6 }); }
  RUNGS.forEach(([k, name, pts], i) => {
    const y = RUNG[k], u = ru[i]; if (u <= 0) return;
    if (pts > 0) {
      const L = pts * RUNG.unit, R = rect(rr, y, rr + L, y + 22);
      knock(R); line(R, { w: LW.out, closed: true, u: clamp(u * 2) }); hatch(R, { sp: 10, u: clamp(u * 2 - .5), v: .6 });
      dim([rr, y + 22], [rr + L, y + 22], 46, pts + ' PT' + (pts > 1 ? 'S' : ''), { u: clamp(u * 2 - .8), size: 24 });
    } else {
      line([[rr, y + 11], [rr + RUNG.unit, y + 11]], { w: LW.det, dash: 'phantom', u: clamp(u * 2) });
      text('0', rr + RUNG.unit + 18, y + 22, { size: 32, u: clamp(u * 2 - 1), nib: false });
    }
    text(name + ' · ' + pts, rr + 24, y - 18, { size: 30, u: clamp(u * 1.6 - .5) });
  });
  balloon([rl, top + 80], [rl - 140, top - 20], 3, { u: lb });
  text('LADDER OF PROOF', rl - 230, top - 90, { size: 30, u: lb });
}

export function tray(P, gateA = 0) {
  if (P <= 0) return;
  const { x0, x1, y } = TRAY, o = stag(P, 0, 4), d = stag(P, 1, 4), bl = stag(P, 2, 4), lb = stag(P, 3, 4);
  line([[x0 - 20, y], [x1 - 40, y]], { w: LW.out, u: o });
  line([[x0, y], [x0, y + 26], [x1 - 40, y + 26]], { w: LW.out, u: o, nib: false });
  hatch(rect(x0, y, x1 - 40, y + 26), { sp: 10, u: d, v: .6 });
  // gate flap hinged at its lower left corner
  const hx = x1 - 40, hy = y + 26, a = -Math.PI / 2 + gateA * 1.9;
  line([[hx, hy], [hx + Math.cos(a) * 120, hy + Math.sin(a) * 120]], { w: LW.out, u: o });
  line(circ(hx, hy, 8, 16), { w: LW.thin, u: d, nib: false });
  // support
  line([[x0 + 60, y + 26], [x0 + 60, y + 150], [SEL.x - 40, SEL.y - 20]], { w: LW.det, u: o, nib: false });
  balloon([x0 + 120, y + 26], [x0 + 60, y + 150], 4, { u: bl });
  text('AWAITING REVIEW', x0 + 10, y + 70, { size: 30, u: lb });
}
// selector: ang −1 = DISMISSED, 0 = CONSIDERING, 1 = ACCEPTED
export function selector(P, ang = 0) {
  if (P <= 0) return;
  const { x, y, r } = SEL, o = stag(P, 0, 4), d = stag(P, 1, 4), bl = stag(P, 2, 4), lb = stag(P, 3, 4);
  const A = a => -Math.PI / 2 + a * .62;
  line(circ(x, y, r + 30, 60, A(-1.25), A(1.25)), { w: LW.det, u: o });
  line(circ(x, y, r + 10, 60, A(-1.25), A(1.25)), { w: LW.hair, u: o, nib: false });
  for (const a of [-1, 0, 1]) { const q = A(a); line([[x + Math.cos(q) * (r + 10), y + Math.sin(q) * (r + 10)], [x + Math.cos(q) * (r + 46), y + Math.sin(q) * (r + 46)]], { w: LW.det, u: d, nib: false }); }
  const lab = (s, a, al) => { const q = A(a); text(s, x + Math.cos(q) * (r + 62), y + Math.sin(q) * (r + 62) + 8, { size: 24, font: FONT.tech, weight: 700, ls: 2, u: lb, align: al, nib: false }); };
  lab('DISMISSED', -1, 'right'); lab('CONSIDERING', 0, 'center'); lab('ACCEPTED', 1, 'left');
  // base
  const base = [[x - 70, y + 40], [x + 70, y + 40], [x + 40, y], [x - 40, y]];
  knock(base); line(base, { w: LW.out, closed: true, u: o }); hatch(base, { sp: 9, u: d, v: .6 });
  line([[x, y + 40], [x, G]], { w: LW.det, u: o, nib: false });
  // lever
  const q = A(ang), tip = [x + Math.cos(q) * r, y + Math.sin(q) * r];
  line([[x, y], tip], { w: LW.out * 1.3, u: o });
  line(circ(tip[0], tip[1], 14, 24), { w: LW.det, u: o, nib: false });
  line(circ(x, y, 12, 20), { w: LW.det, u: o, nib: false });
  balloon([x + 60, y + 20], [x + 210, y + 110], 5, { u: bl });
  return tip;
}

export function chute(P) {
  if (P <= 0) return;
  const [a, b] = [CHUTE.a, CHUTE.b], w = CHUTE.w, o = stag(P, 0, 3), d = stag(P, 1, 3);
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  line([a, b], { w: LW.out, u: o });
  line([[a[0] + nx * -w, a[1] + ny * -w], [b[0] + nx * -w, b[1] + ny * -w]], { w: LW.det, u: o, dash: 'hidden', nib: false });
  for (let i = 1; i < 6; i++) { const t = i / 6, p = [a[0] + dx * t, a[1] + dy * t]; line([p, [p[0], p[1] + 34]], { w: LW.thin, u: d, nib: false }); }
  line([[a[0] + dx * .5, a[1] + dy * .5 + 34], [a[0] + dx * .5, G]], { w: LW.thin, u: d, nib: false, dash: 'hidden' });
}

// scale: net (beam/needle), read (shown number), pre = pre-loaded weights
export function scale(P, net = 0, o = {}) {
  if (P <= 0) return {};
  const { x, py, half, post, pan } = SC, c = stag(P, 0, 6), oo = stag(P, 1, 6), d = stag(P, 2, 6), h = stag(P, 3, 6), bl = stag(P, 4, 6), lb = stag(P, 5, 6);
  const th = net * .022;                     // beam tilt (right side down for FOR)
  const ca = Math.cos(th), sa = Math.sin(th);
  const end = s => [x + s * half * ca, py + s * half * sa];
  line([[x, py - 520], [x, G]], { w: LW.hair, dash: 'center', u: c, v: .7 });
  // column + base
  const col = [[x - 34, G], [x + 34, G], [x + 22, py + 30], [x - 22, py + 30]];
  knock(col); line(col, { w: LW.out, closed: true, u: oo }); hatch(col, { sp: 12, u: h, v: .55 });
  const base = rect(x - 170, G - 34, x + 170, G); knock(base); line(base, { w: LW.out, closed: true, u: oo }); hatch(base, { sp: 12, u: h, v: .55 });
  // fulcrum
  line([[x - 30, py + 34], [x, py], [x + 30, py + 34]], { w: LW.det, u: oo, nib: false, closed: true });
  // beam
  const L = end(-1), R = end(1), bw = 14;
  const beam = [[L[0] - sa * -bw, L[1] + ca * -bw], [R[0] - sa * -bw, R[1] + ca * -bw], [R[0] - sa * bw, R[1] + ca * bw], [L[0] - sa * bw, L[1] + ca * bw]];
  knock(beam); line(beam, { w: LW.out, closed: true, u: oo });
  // pan posts and pans (stay level)
  const pans = {};
  for (const [s, key] of [[-1, 'against'], [1, 'for']]) {
    const e = end(s), top = e[1] - post;
    line([[e[0], e[1] - bw], [e[0], top]], { w: LW.det, u: oo, nib: false });
    const pp = [[e[0] - pan, top], [e[0] + pan, top], [e[0] + pan - 20, top + 16], [e[0] - pan + 20, top + 16]];
    knock(pp); line(pp, { w: LW.out, closed: true, u: oo });
    pans[key] = [e[0], top];
  }
  // needle + dial
  const R0 = 300, A = a => -Math.PI / 2 + a;
  line(circ(x, py, R0, 80, A(-.62), A(.62)), { w: LW.det, u: d });
  for (let k = -9; k <= 9; k++) {
    const q = A(k * .062), r1 = k % 3 === 0 ? R0 + 34 : R0 + 18;
    line([[x + Math.cos(q) * R0, py + Math.sin(q) * R0], [x + Math.cos(q) * r1, py + Math.sin(q) * r1]], { w: k % 3 === 0 ? LW.det : LW.hair, u: d, nib: false });
    if (k % 3 === 0) text((k > 0 ? '+' : '') + k, x + Math.cos(q) * (R0 + 62), py + Math.sin(q) * (R0 + 62) + 9, { size: 24, align: 'center', font: FONT.tech, u: d, nib: false });
  }
  const nq = A(net * .062 * (o.needleK ?? 1));
  line([[x, py], [x + Math.cos(nq) * (R0 - 20), py + Math.sin(nq) * (R0 - 20)]], { w: LW.out, u: oo });
  line(circ(x, py, 10, 16), { w: LW.det, u: oo, nib: false });
  text('AGAINST', x - half - 80, py + 120, { size: 30, u: lb, align: 'center' });
  text('FOR', x + half + 60, py + 120, { size: 30, u: lb, align: 'center' });
  text('← ', x - 150, py - R0 - 110, { size: 30, u: lb, align: 'center', nib: false });
  text('NET', x, py - R0 - 110, { size: 30, u: lb, align: 'center' });
  text(' →', x + 150, py - R0 - 110, { size: 30, u: lb, align: 'center', nib: false });
  balloon([x + 34, py + 200], [x + 200, py + 290], 6, { u: bl });
  text('SCALE', x + 230, py + 300, { size: 30, u: lb });
  return pans;
}
