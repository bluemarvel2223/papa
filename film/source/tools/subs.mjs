// Read window.SUBS from the page → subs.json (the .srt and the burned-in NOTE boxes share it). Run from $LIB: node <film>/tools/subs.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIB = process.env.LIB || '/root/lemo-opuscar';
const { chromium } = await import(path.join(LIB, 'node_modules/playwright-core/index.mjs'));
const { serve, pageURL } = await import(path.join(LIB, 'core/render/serve.mjs')); const { EXE, ARGS } = await import(path.join(LIB, 'core/render/browser.mjs'));
const { server, port } = await serve(LIB); const b = await chromium.launch({ executablePath: EXE, args: ARGS }); const p = await b.newPage();
await p.goto(pageURL(LIB, port, HERE)); await p.waitForFunction(() => window.READY === true);
const subs = await p.evaluate(() => window.SUBS); fs.writeFileSync(path.join(HERE, 'subs.json'), JSON.stringify(subs, null, 1));
console.log(subs.map(s => `${s.t0.toFixed(2)}-${s.t1.toFixed(2)} ${s.text}`).join('\n')); await b.close(); server.close();
