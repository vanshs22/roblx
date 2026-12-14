// Storyboard frames: one real frame per shot (the middle, post chain on), contact sheets for the director and clean sheets for viewers.
// Usage: node tools/storyboard.mjs <storyDir> [--w 540] [--h 960] [--per 8] [--at mid|start|end]
// Needs timeline.json (run tools/build_story.mjs first). Writes <dir>/storyboard/: s00_b0s0.png ..., sheet-N.png (annotated), clean-N.png (frames only), index.md.
import fs from 'node:fs'; import path from 'node:path'; import puppeteer from 'puppeteer-core'; import { open, grab } from '../render.mjs';
const A = process.argv.slice(2), arg = (n, d) => { const i = A.indexOf('--' + n); return i >= 0 ? A[i + 1] : d; };
const dir = path.resolve(A[0]), W = +arg('w', 540), H = +arg('h', 960), per = +arg('per', 8), where = arg('at', 'mid');
const tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'))), out = path.join(dir, 'storyboard'); fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) if (/^(s\d|sheet|clean|index)/.test(f)) fs.rmSync(path.join(out, f));
const beats = JSON.parse(fs.readFileSync(path.join(dir, 'beats.json'))), cap = s => tl.hud.filter(h => h.kind === 'caption' && h.t0 >= s.f0 / tl.fps - 0.05 && h.t0 < (s.f1 + 1) / tl.fps).map(h => h.text).join(' ');
const { p, close } = await open('player.html', W, H, { dirs: { '/data/': dir }, query: '&tl=/data/timeline.json&tel=0' });
const rows = [];
for (const [k, s] of tl.shots.entries()) {
  const n = where === 'start' ? s.f0 + 4 : where === 'end' ? s.f1 - 4 : Math.round((s.f0 + s.f1) / 2), { png } = await grab(p, Math.min(Math.max(n, s.f0), s.f1)), f = `s${String(k).padStart(2, '0')}_${s.id}.png`;
  fs.writeFileSync(path.join(out, f), png); rows.push({ f, s, cap: cap(s), line: beats[s.beat]?.line || '' }); process.stdout.write(`${s.id} `);
}
await close(); console.log();
const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])), cw = 230, ch = Math.round(cw * H / W);
const cell = (r, i, note) => `<div class=c><img src="${r.f}" width=${cw} height=${ch}>${note ? `<div class=t><b>${r.s.id}</b> ${(r.s.f0 / tl.fps).toFixed(1)}s ${((r.s.f1 - r.s.f0 + 1) / tl.fps).toFixed(1)}s<br>${esc(r.s.intent.subjects.join('+'))} · ${r.s.intent.size}${r.s.intent.crop ? '·crop' : ''} · ${r.s.intent.angle}${r.s.intent.move?.kind ? ' · ' + r.s.intent.move.kind : ''}<br><i>${esc((r.s.purpose || '').slice(0, 90))}</i></div>` : ''}</div>`;
const css = `<style>body{margin:0;background:#15161a;font:11px/1.3 Arial;color:#ddd}.g{display:flex;flex-wrap:wrap;gap:8px;padding:8px;width:${per * (cw + 8) + 8}px}.c{width:${cw}px}.c img{display:block;border-radius:4px}.t{padding:3px 2px;min-height:64px}.t i{color:#9ab}</style>`;
const shotTo = async (browser, name, html, w, h) => { fs.writeFileSync(path.join(out, name + '.html'), html); const pg = await browser.newPage(); await pg.setViewport({ width: w, height: h }); await pg.goto('file://' + path.join(out, name + '.html')); await new Promise(r => setTimeout(r, 300)); const hh = await pg.evaluate(() => document.body.scrollHeight); await pg.setViewport({ width: w, height: hh }); await pg.screenshot({ path: path.join(out, name + '.png') }); await pg.close(); fs.rmSync(path.join(out, name + '.html')); };
const browser = await puppeteer.launch({ executablePath: process.env.PUPPETEER_EXECUTABLE_PATH, headless: true, args: ['--no-sandbox', '--allow-file-access-from-files'] });
const sheets = []; for (let i = 0; i < rows.length; i += per * 2) {
  const part = rows.slice(i, i + per * 2), k = i / (per * 2), width = per * (cw + 8) + 8;
  await shotTo(browser, `sheet-${k}`, `${css}<div class=g>${part.map((r, j) => cell(r, j, true)).join('')}</div>`, width, 800);
  await shotTo(browser, `clean-${k}`, `${css}<div class=g>${part.map((r, j) => cell(r, j, false)).join('')}</div>`, width, 800); sheets.push(k);
}
await browser.close();
fs.writeFileSync(path.join(out, 'index.md'), `# Storyboard frames (${rows.length} shots, ${tl.duration.toFixed(1)} s)\n\nsheet-N.png: annotated (director). clean-N.png: frames only (viewers: show nothing else).\n\n| shot | t | who | size | caption words | line |\n|---|---|---|---|---|---|\n${rows.map(r => `| ${r.s.id} | ${(r.s.f0 / tl.fps).toFixed(1)} | ${r.s.intent.subjects.join('+')} | ${r.s.intent.size}/${r.s.intent.angle} | ${r.cap} | ${r.line.slice(0, 60)} |`).join('\n')}\n`);
console.log('wrote', sheets.map(k => `sheet-${k}.png clean-${k}.png`).join(' '), 'in', out);
