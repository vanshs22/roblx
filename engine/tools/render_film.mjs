// Render a built story (timeline.json) to PNG frames with parallel workers; resumable (existing frames are skipped).
// Usage: node tools/render_film.mjs <storyDir> [--w 720] [--h 1280] [--workers 6] [--tel 3] [--from 0] [--to N] [--out frames] [--q 1] [--final] [--lens 0.006]
// --q N accumulates N sub-frames per frame (motion blur, DOF, AA; slow under software GL: 4 preview, 8 stills, 24-48 final). Use a separate --out: existing frames are skipped.
// --final forces q >= 8 (shutter narrows on fast motion and jitters per frame, so fast limbs blur instead of ghosting).
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { open, grab } from '../render.mjs';
const A = process.argv.slice(2), arg = (n, d) => { const i = A.indexOf('--' + n); return i >= 0 ? A[i + 1] : d; };
if (process.env.RENDER_CHUNK) {   // worker mode
  const [dir, out, w, h, tel, f0, f1, sub = ''] = JSON.parse(process.env.RENDER_CHUNK);
  const { p, close } = await open('player.html', w, h, { dirs: { '/data/': path.resolve(dir) }, query: `&tl=/data/timeline.json&tel=${tel}${sub}` }); const log = fs.createWriteStream(path.join(out, `tel-${f0}.jsonl`), { flags: 'a' });
  for (let n = f0; n <= f1; n++) { const f = path.join(out, `f${String(n).padStart(5, '0')}.png`); if (fs.existsSync(f)) continue; const { tel: t, png } = await grab(p, n); fs.writeFileSync(f + '.tmp', png); fs.renameSync(f + '.tmp', f); if (t.characters) log.write(JSON.stringify(t) + '\n'); }
  log.end(); await close(); process.exit(0);
}
const dir = A[0], W = +arg('w', 720), H = +arg('h', 1280), workers = +arg('workers', 6), tel = +arg('tel', 3), out = path.resolve(dir, arg('out', 'frames')), q = A.includes('--final') ? Math.max(8, +arg('q', 1)) : +arg('q', 1), sub = (q > 1 ? `&q=${q}` : '') + (arg('lens') !== undefined ? `&lens=${+arg('lens')}` : '');
const tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'))), total = tl.shots.at(-1).f1 + 1, from = +arg('from', 0), to = Math.min(+arg('to', total - 1), total - 1);
fs.mkdirSync(out, { recursive: true });
const todo = []; for (let n = from; n <= to; n++) if (!fs.existsSync(path.join(out, `f${String(n).padStart(5, '0')}.png`))) todo.push(n);
console.log(`${todo.length} of ${to - from + 1} frames to render at ${W}x${H} with ${workers} workers`); if (!todo.length) process.exit(0);
const size = Math.ceil(todo.length / (workers * 4)), chunks = []; for (let i = 0; i < todo.length; i += size) chunks.push([todo[i], todo[Math.min(i + size, todo.length) - 1]]);
let next = 0, done = 0, failed = 0; const t0 = Date.now();
const run = () => new Promise(res => {
  const c = chunks[next++]; if (!c) return res();
  const ch = spawn('node', [new URL(import.meta.url).pathname], { env: { ...process.env, RENDER_CHUNK: JSON.stringify([dir, out, W, H, tel, c[0], c[1], sub]) }, stdio: ['ignore', 'inherit', 'inherit'] });
  ch.on('exit', code => { if (code) { failed++; console.error('chunk', c, 'failed (rerun to resume)'); } else done++; console.log(`chunks ${done}/${chunks.length}, ${((Date.now() - t0) / 1000).toFixed(0)} s`); res(run()); });
});
await Promise.all(Array.from({ length: workers }, run)); process.exit(failed ? 1 : 0);
