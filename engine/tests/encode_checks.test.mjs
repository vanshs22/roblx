// encode.mjs final checks: FADE_END (picture pops back after the fade to black) and a readable message when motion_audit.py cannot run.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const FF = process.env.FFMPEG || 'ffmpeg', enc = new URL('../tools/encode.mjs', import.meta.url).pathname, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'enc-'));
const ff = a => { const r = spawnSync(FF, ['-hide_banner', '-loglevel', 'error', '-y', ...a], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); };
const shim = path.join(tmp, 'py'); fs.mkdirSync(shim); fs.writeFileSync(path.join(shim, 'cv2.py'), 'raise ImportError("cv2 shim: no OpenCV here")\n');
const story = (name, tailColor) => { const d = path.join(tmp, name), fr = path.join(d, 'frames'); fs.mkdirSync(fr, { recursive: true }); fs.mkdirSync(path.join(d, 'audio'));
  for (const [c, n, s0] of [['gray', 50, 0], ['black', 5, 50], [tailColor, 5, 55]]) ff(['-f', 'lavfi', '-i', `color=c=${c}:s=64x112:r=30`, '-frames:v', String(n), '-start_number', String(s0), path.join(fr, 'f%05d.png')]);
  ff(['-f', 'lavfi', '-i', 'sine=f=440:d=2', path.join(d, 'audio/mix.wav')]); fs.writeFileSync(path.join(d, 'timeline.json'), '{"profile":"comedy"}');
  const r = spawnSync('node', [enc, d], { encoding: 'utf8', env: { ...process.env, PYTHONPATH: shim } }); return { r, res: JSON.parse(fs.readFileSync(path.join(d, 'critique/final.json'))) }; };
try {
  const pop = story('pop', 'white');
  assert.ok(pop.res.fails.some(f => f.startsWith('FADE_END')), 'FADE_END did not fire on a pop-back: ' + JSON.stringify(pop.res.tail_rgb));
  assert.match(pop.res.motion.line, /motion_audit\.py did not run \(exit \d+\): ImportError: cv2 shim/, 'motion failure must name the python error: ' + pop.res.motion.line);
  assert.match(pop.r.stderr, /ImportError: cv2 shim/);
  const held = story('held', 'black');
  assert.ok(!held.res.fails.some(f => f.startsWith('FADE_END')), 'FADE_END fired on a held black end: ' + JSON.stringify(held.res.tail_rgb));
  assert.equal(held.res.tail_rgb.length, 10);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
console.log('encode_checks ok');
