import { W, H, ov, inkC, fxC, ovC } from './draw.js';
import { makePaper } from './paper.js';
import { renderFilm, DUR, EV, setLines, subs, texts } from './film.js';
const out = document.getElementById('c');
const comp = makePaper(out, W, H);
const Q = new URLSearchParams(location.search);
await Promise.all(['400 40px Architects', '400 40px B612', '700 40px B612'].map(s => document.fonts.load(s)));
const lines = await (await fetch('lines.json')).json();
const durs = await (await fetch('voices/dur.json')).json();
setLines(lines, durs);
window.render = t => {
  const o = renderFilm(t);
  if (Q.has('nosub')) ov.clearRect(0, 0, W, H);
  comp(inkC, fxC, ovC, o);
};
window.TEXTS = t => { window.render(t); return texts(); };
window.DUR = DUR; window.EV = EV; window.SUBS = subs();
window.READY = true;
