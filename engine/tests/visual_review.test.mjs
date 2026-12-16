// visual_review.py: key-moment stills, clipping, near-duplicate shots and frozen runs on a synthetic film; subjective rubric stays empty.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const FF = process.env.FFMPEG || 'ffmpeg', tool = new URL('../tools/visual_review.py', import.meta.url).pathname, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vr-'));
const ff = a => { const r = spawnSync(FF, ['-hide_banner', '-loglevel', 'error', '-y', ...a], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); };
try {
  // 0-2 s noisy moving gradient, 2-4.5 s one frozen gray frame, 4.5-6 s pure white (clipped)
  ff(['-f', 'lavfi', '-i', 'testsrc2=s=90x160:r=30:d=2', path.join(tmp, 'a.mp4')]); ff(['-f', 'lavfi', '-i', 'color=c=gray:s=90x160:r=30:d=2.5', path.join(tmp, 'b.mp4')]); ff(['-f', 'lavfi', '-i', 'color=c=white:s=90x160:r=30:d=1.5', path.join(tmp, 'c.mp4')]);
  fs.writeFileSync(path.join(tmp, 'l.txt'), ['a', 'b', 'c'].map(x => `file '${path.join(tmp, x + '.mp4')}'`).join('\n'));
  ff(['-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'l.txt'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', path.join(tmp, 'film.mp4')]);
  fs.writeFileSync(path.join(tmp, 'timeline.json'), JSON.stringify({ fps: 30, duration: 6, shots: [{ id: 's0', f0: 0, f1: 60 }, { id: 's1', f0: 60, f1: 135 }, { id: 's2', f0: 135, f1: 180 }], hud: [{ kind: 'caption', t0: 1, t1: 2, text: 'hello' }], contacts: [{ t: 1.5, who: 'a', door: 'd' }] }));
  const r = spawnSync('python3', ['-I', tool, 'review', tmp, path.join(tmp, 'film.mp4')], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr);
  const j = JSON.parse(fs.readFileSync(path.join(tmp, 'review/visual/visual_review.json'), 'utf8'));
  assert.ok(j.key_moments >= 6, 'key moments: ' + j.key_moments);
  assert.ok(j.metrics.frozen_runs.length >= 1 && j.metrics.frozen_runs[0].t0 >= 1.8 && j.metrics.frozen_runs[0].t1 <= 4.6, 'frozen run not found: ' + JSON.stringify(j.metrics));
  assert.ok(j.metrics.clipping_share_max > 0.9, 'white tail should clip: ' + j.metrics.clipping_share_max);
  assert.ok(Object.keys(j.not_computed).length >= 1);
  assert.ok(Object.values(j.rubric.categories).every(c => c.score === null), 'code must not score subjective categories');
  assert.ok(fs.existsSync(path.join(tmp, 'review/visual/sheet_1.png')));
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
console.log('visual_review ok');
