// Floor share of the frame (Phase 4: at most about 25 %). Reads the telemetry rows render_film.mjs wrote (tel-*.jsonl, field `floor`) and the shots of the timeline.
// Usage: node tools/set_review.mjs <storyDir> [cap=0.25]   -> per-shot mean floor share, a WARN for shots above the cap, and the film's mean. Exit 0 always (style).
import fs from 'node:fs'; import path from 'node:path';
const [dir, cap = 0.25] = process.argv.slice(2), tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'))), rows = [];
for (const f of fs.readdirSync(path.join(dir, 'frames')).filter(f => /^tel-.*\.jsonl$/.test(f))) for (const l of fs.readFileSync(path.join(dir, 'frames', f), 'utf8').split('\n').filter(Boolean)) { const r = JSON.parse(l); if (r.floor !== undefined) rows.push(r); }
if (!rows.length) { console.log('no floor telemetry (render with --tel N)'); process.exit(0); }
let over = 0; const per = tl.shots.map(s => { const v = rows.filter(r => r.n >= s.f0 && r.n <= s.f1).map(r => r.floor); return { id: s.id, floor: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null }; }).filter(x => x.floor !== null);
for (const x of per) if (x.floor > cap) { over++; console.log(`warn ${x.id} floor ${(x.floor * 100).toFixed(0)} % of the frame (cap ${cap * 100} %)`); }
const mean = per.reduce((a, x) => a + x.floor, 0) / per.length; console.log(`floor share: mean ${(mean * 100).toFixed(0)} %, ${over} of ${per.length} shots above ${cap * 100} %`);
