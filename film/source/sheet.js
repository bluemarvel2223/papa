// Sheet furniture for "How an Item Travels": border, header, title block, parts list, notes column, hand shadow, stamp.
import { g, f, S, line, knock, rect, text, textW, LW, FONT, TAU, cam, camMatrix } from './draw.js';
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const SW = 5000, SH = 2800;
export const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);

export function border(u = 1) {
  line(rect(46, 46, SW - 46, SH - 46), { w: LW.hair, closed: true, u: stag(u, 0, 3), nib: false });
  line(rect(84, 84, SW - 84, SH - 84), { w: LW.out * 1.3, closed: true, u: stag(u, 1, 3), nib: false });
  const uz = stag(u, 2, 3);
  for (let i = 1; i < 10; i++) { const x = 84 + (SW - 168) * i / 10; line([[x, 46], [x, 84]], { w: LW.hair, u: uz, nib: false }); line([[x, SH - 84], [x, SH - 46]], { w: LW.hair, u: uz, nib: false }); }
  for (let i = 1; i < 6; i++) { const y = 84 + (SH - 168) * i / 6; line([[46, y], [84, y]], { w: LW.hair, u: uz, nib: false }); line([[SW - 84, y], [SW - 46, y]], { w: LW.hair, u: uz, nib: false }); }
  if (uz > .5) {
    for (let i = 0; i < 10; i++) { const x = 84 + (SW - 168) * (i + .5) / 10; text(String(10 - i), x, 75, { size: 22, align: 'center', font: FONT.tech, v: .8, nib: false }); text(String(10 - i), x, SH - 56, { size: 22, align: 'center', font: FONT.tech, v: .8, nib: false }); }
    for (let i = 0; i < 6; i++) { const y = 84 + (SH - 168) * (i + .5) / 6 + 8; text('FEDCBA'[i], 65, y, { size: 22, align: 'center', font: FONT.tech, v: .8, nib: false }); text('FEDCBA'[i], SW - 65, y, { size: 22, align: 'center', font: FONT.tech, v: .8, nib: false }); }
  }
}

export const HEAD = { x: 200, y: 300 };
export function header(u = 1, u2 = 1) {
  const { x, y } = HEAD;
  text('TDS CORRUPTION TRACKER', x, y, { size: 128, font: FONT.hand, ls: 12, u });
  const w = textW('TDS CORRUPTION TRACKER', 128, FONT.hand, 12);
  line([[x, y + 32], [x + w, y + 32]], { w: LW.out, u: u2, nib: false });
  line([[x, y + 42], [x + w, y + 42]], { w: LW.hair, u: u2, nib: false });
  text('FIG. 1 · HOW AN ITEM TRAVELS', x + 2, y + 98, { size: 40, font: FONT.tech, weight: 700, ls: 8, u: clamp(u2 * 2) });
  text('AN INSTRUMENT FOR WEIGHING EVIDENCE. IT DOES NOT PICK A SIDE.', x + 2, y + 142, { size: 25, font: FONT.tech, ls: 2, u: clamp(u2 * 2 - 1), v: .9 });
}

// Title block (bottom right)
export const TB = { x0: 3880, y0: SH - 500, x1: SW - 84, y1: SH - 84 };
export function titleBlock(o = {}) {
  const { x0, y0, x1, y1 } = TB, u = o.u ?? 1;
  const rows = [y0, y0 + 100, y0 + 180, y0 + 250, y1];
  line(rect(x0, y0, x1, y1), { w: LW.out * 1.2, closed: true, u: stag(u, 0, 4), nib: false });
  for (let i = 1; i < rows.length - 1; i++) line([[x0, rows[i]], [x1, rows[i]]], { w: LW.det, u: stag(u, i, 5), nib: false });
  const cm = x0 + 520, c3a = x0 + 330, c3b = x0 + 640;
  line([[cm, rows[1]], [cm, rows[2]]], { w: LW.det, u: stag(u, 2, 5), nib: false });
  line([[c3a, rows[2]], [c3a, rows[3]]], { w: LW.det, u: stag(u, 3, 5), nib: false }); line([[c3b, rows[2]], [c3b, rows[3]]], { w: LW.det, u: stag(u, 3, 5), nib: false });
  const lab = (s, x, y) => text(s, x + 10, y + 22, { size: 15, font: FONT.tech, v: .75, u: clamp(u * 3 - 1.2), ls: 1.5, nib: false });
  lab('TITLE', x0, rows[0]); lab('DRAWING', x0, rows[1]); lab('REVIEWED BY', cm, rows[1]); lab('DWG. NO.', x0, rows[2]); lab('SCALE', c3a, rows[2]); lab('SHEET', c3b, rows[2]); lab('STATUS', x0, rows[3]);
  const uv = clamp(u * 2 - 1);
  text('TDS CORRUPTION TRACKER', x0 + 22, rows[0] + 78, { size: 50, font: FONT.hand, ls: 4, u: uv, nib: false });
  text('HOW AN ITEM TRAVELS', x0 + 22, rows[1] + 60, { size: 32, font: FONT.hand, u: uv, nib: false });
  text('THE OWNER', cm + 20, rows[1] + 60, { size: 32, font: FONT.hand, u: uv, nib: false });
  text('TDS-001', x0 + 22, rows[2] + 52, { size: 30, font: FONT.hand, u: uv, nib: false });
  text('NOT TO SCALE', c3a + 20, rows[2] + 52, { size: 28, font: FONT.hand, u: uv, nib: false });
  text('1 OF 1', c3b + 20, rows[2] + 52, { size: 30, font: FONT.hand, u: uv, nib: false });
  const us = o.status ?? 0;
  if (us > 0) text('OPEN · UPDATED WEEKLY', x0 + 24, rows[3] + 104, { size: 46, font: FONT.tech, weight: 700, ls: 5, u: us });
  return { rows };
}

export const PARTS = [
  ['1', 'HOPPER', 'WEEKLY SEARCH · REVIEW INBOX'],
  ['2', 'CHECK GATE', 'PRIMARY RECORD · WIRE REPORT'],
  ['3', 'LADDER OF PROOF', '3 · 2 · 1 · 0 POINTS'],
  ['4', 'TRAY', 'CONSIDERING'],
  ['5', 'SELECTOR', 'ACCEPTED · CONSIDERING · DISMISSED'],
  ['6', 'SCALE', 'AGAINST ← NET → FOR'],
];
export function partsList(u = 1) {
  if (u <= 0) return;
  const x0 = TB.x0, x1 = TB.x1, y1 = TB.y0 - 40, rh = 40, y0 = y1 - rh * (PARTS.length + 1);
  line(rect(x0, y0, x1, y1), { w: LW.det, closed: true, u: stag(u, 0, 3), nib: false });
  const cols = [x0 + 70, x0 + 430];
  for (const c of cols) line([[c, y0], [c, y1]], { w: LW.hair, u: stag(u, 1, 3), nib: false });
  for (let i = 1; i <= PARTS.length; i++) line([[x0, y0 + rh * i], [x1, y0 + rh * i]], { w: LW.hair, u: stag(u, 1, 3), nib: false });
  const ut = stag(u, 2, 3), hy = y0 + rh - 11;
  text('NO.', x0 + 12, hy, { size: 17, font: FONT.tech, u: ut, v: .8, nib: false }); text('PART', cols[0] + 12, hy, { size: 17, font: FONT.tech, u: ut, v: .8, nib: false });
  text('WHAT IT HOLDS', cols[1] + 12, hy, { size: 17, font: FONT.tech, u: ut, v: .8, nib: false });
  PARTS.forEach((r, i) => { const y = y0 + rh * (i + 2) - 11, uu = clamp(ut * 1.5 - i * .06);
    text(r[0], x0 + 35, y, { size: 24, font: FONT.hand, align: 'center', u: uu, nib: false });
    text(r[1], cols[0] + 12, y, { size: 24, font: FONT.hand, u: uu, nib: false });
    text(r[2], cols[1] + 12, y, { size: 22, font: FONT.hand, u: uu, nib: false }); });
  text('PARTS LIST', x0, y0 - 16, { size: 24, font: FONT.tech, weight: 700, ls: 3, u: ut, nib: false });
}

export function wrap(str, size, maxW, font = FONT.hand) {
  const words = str.split(' '), out = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (textW(t, size, font) > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}
// Notes column: list = [[text, u], ...]
export const NOTES = { x0: 3880, y0: 200 };
export function notes(list, u = 1) {
  const { x0, y0 } = NOTES;
  text('GENERAL NOTES', x0, y0, { size: 28, font: FONT.tech, weight: 700, ls: 3, u, nib: false });
  line([[x0, y0 + 14], [x0 + 330, y0 + 14]], { w: LW.thin, u, nib: false });
  const fixed = ['GRADES: DOCUMENTED 3 · REPORTED 2 · INFERENCE 1 · DENIAL 0.', 'A MISSING RECORD IS NOT EVIDENCE.'];
  let y = y0 + 64, n = 1;
  const all = [...fixed.map(s => [s, u]), ...list];
  for (const [s, uu] of all) {
    const ls = wrap(s.toUpperCase(), 27, 930);
    if (uu > 0) {
      text(n + '.', x0, y, { size: 27, font: FONT.hand, u: clamp(uu * 4), nib: false });
      ls.forEach((l, i) => text(l, x0 + 46, y + i * 37, { size: 27, font: FONT.hand, u: clamp(uu * ls.length - i), nib: false }));
    }
    y += ls.length * 37 + 16; n++;
  }
}

// Hand shadow with a pen (fx R channel); the pen tip touches the paper at (nx, ny)
export function handShadow(nx, ny, a = 1, rot = 0) {
  if (a <= 0) return;
  const off = h => [nx + 34 * h, ny + 46 * h];
  const P = (x, y, h) => { const c = Math.cos(rot), s = Math.sin(rot); const [ox, oy] = off(h); return S(ox + c * x - s * y, oy + s * x + c * y); };
  f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'lighter'; f.lineCap = 'round';
  const cap = (x0, y0, h0, x1, y1, h1, r, al) => { const A = P(x0, y0, h0), B2 = P(x1, y1, h1); f.strokeStyle = `rgba(255,0,0,${al})`; f.lineWidth = r * 2 * cam.z; f.beginPath(); f.moveTo(A[0], A[1]); f.lineTo(B2[0], B2[1]); f.stroke(); };
  f.filter = `blur(${5 * cam.z}px)`;
  cap(0, 0, 0, 200, -330, 1.2, 7, .5 * a);
  f.filter = `blur(${11 * cam.z}px)`;
  const al = .42 * a;
  cap(38, -62, .5, 120, -128, .9, 15, al); cap(56, -40, .5, 150, -96, .9, 16, al); cap(72, -22, .5, 160, -64, .9, 15, al);
  cap(24, -80, .6, 70, -160, .9, 14, al); cap(150, -120, .9, 190, -150, 1, 62, al); cap(200, -160, 1, 460, -300, 1.3, 58, al);
  f.filter = 'none'; f.lineCap = 'butt';
}

// Rubber stamp (fx B channel = the film's only red)
export function stamp(x, y, s, a, word = 'ACCEPTED', rot = -.12) {
  if (a <= 0) return;
  f.globalCompositeOperation = 'lighter';
  camMatrix(f, x, y, rot);
  f.scale(s, s);
  f.font = `700 92px ${FONT.tech}`; f.letterSpacing = '12px';
  const tw = f.measureText(word).width, hw = tw / 2 + 52;
  f.strokeStyle = `rgba(0,0,255,${a})`; f.lineWidth = 10; f.strokeRect(-hw, -68, hw * 2, 136);
  f.lineWidth = 3.5; f.strokeRect(-hw + 15, -53, hw * 2 - 30, 106);
  f.fillStyle = `rgba(0,0,255,${a})`; f.textAlign = 'center'; f.textBaseline = 'middle';
  f.fillText(word, 6, 5); f.letterSpacing = '0px';
  f.setTransform(1, 0, 0, 1, 0, 0);
}
