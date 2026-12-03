// Render selected frames of a timeline: node tools/stills.mjs <storyDir> <outDir> <w> <h> <frame...>   (also writes telemetry.json)
import fs from 'node:fs'; import path from 'node:path'; import { open, grab } from '../render.mjs';
const [dir, out, w, h, ...frames] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const { p, close } = await open('player.html', +w, +h, { dirs: { '/data/': path.resolve(dir) }, query: '&tl=/data/timeline.json' }); const tels = [];
for (const n of frames.map(Number)) { const t0 = Date.now(); const { tel, png } = await grab(p, n); fs.writeFileSync(path.join(out, `f${String(n).padStart(5, '0')}.png`), png); tels.push(tel); console.log('frame', n, ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
fs.writeFileSync(path.join(out, 'telemetry.json'), JSON.stringify(tels)); await close();
