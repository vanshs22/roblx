// Pre-render visual review (C4): renders 3 real frames per shot at low resolution with the object-ID pass, checks what the pixels actually show,
// and writes critique/c4.json, critique/c4.md and a contact sheet of every shot's middle frame (critique/preview*.png) for the agent to read,
// plus continuity sheets: critique/cutsNN.png (each cut: last frame of shot A beside first frame of shot B, with words) and critique/shots3-NN.png (every shot's 3 frames).
// Usage: node tools/review.mjs <storyDir>   (run after build_story.mjs; the full render only starts when C1..C4 pass)
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { open, grab } from '../render.mjs'; import { tone, raw } from './tone.mjs';
import { framesOf, cutPairs, wordsIn, pixelStats, headMean, clipIssue, faceLightIssue, lightEvents, lightJumps, colorDrift, bandFor } from './review_checks.mjs'; import { lampLevel } from '../src/timeline.js';
const dir = process.argv[2], strictLook = process.argv.includes('--strict-look'), look = JSON.parse(fs.readFileSync(new URL('../../skills/roblox-story-studio/data/profiles.json', import.meta.url))).look_targets, bands = look.mood_bands, FF = process.env.FFMPEG || 'ffmpeg', tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'))), W = 360, H = 640;
const outDir = path.join(dir, 'critique/preview'); fs.mkdirSync(outDir, { recursive: true });
const { p, close } = await open('player.html', W, H, { dirs: { '/data/': path.resolve(dir) }, query: '&tl=/data/timeline.json' });
const errors = [], warns = [], mids = [], files = {}, shotL = [], skin = [], E = (s, n, rule, msg) => errors.push({ shot: s.id, frame: n, rule, msg }), Wn = (s, n, rule, msg) => warns.push({ shot: s.id, frame: n, rule, msg });
const luma = f => { const r = spawnSync(FF, ['-v', 'info', '-i', f, '-vf', 'signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/YAVG=([\d.]+)/); return r ? +r[1] : NaN; };
const setMood = id => id && JSON.parse(fs.readFileSync(new URL(`../sets/${id}.json`, import.meta.url))).mood;
// a planned hide (tl.hides) is meant to be partly covered; C0 measures how much
const isHiding = (id, t) => (tl.hides || []).some(h => h.who === id && t >= h.t0 - 0.6 && !(tl.posture[id] || []).some(e => e.pose === 'stand' && e.t > h.t0 && e.t <= t - 1.6));   // arriving and standing up are part of the hide
for (const s of tl.shots) {
  const world = tl.worlds.find(w => s.f0 / tl.fps >= w.t0 - 1e-6 && s.f0 / tl.fps < w.t1) || tl.worlds.at(-1), night = ['night', 'horror'].includes(world?.mood || '');
  const frames = framesOf(s), interior = world?.mood === 'interior' || setMood(world?.set) === 'interior';
  const tones = [], px = []; files[s.id] = [];
  for (const n of frames) {
    const { tel, png } = await grab(p, n), file = path.join(outDir, `${s.id}_f${n}.png`); fs.writeFileSync(file, png); files[s.id].push(file); if (n === frames[Math.floor(frames.length / 2)]) mids.push(file);
    const ch = tel.characters || {}, subj = s.intent.subjects.filter(id => ch[id]);
    for (const [id, c] of Object.entries(ch)) {
      if (subj.includes(id)) {
        if (s.intent.crop) { if (c.headY1 > 0.99) E(s, n, 'crop_cut_head', `${id}: the head is cut by the top of the frame (a close-up may lose the lower body, never the head)`); }
        else if (!c.inFrame && c.offFrameFraction > 0.03) E(s, n, 'subject_not_whole', `${id} is not whole in the real render (${(c.offFrameFraction * 100).toFixed(0)} % outside the frame)`);
        else if (c.alonePx >= 80 && c.visibleFraction < (subj.length >= 4 ? 0.45 : 0.7) && !isHiding(id, n / tl.fps) && !s.intent.cover) E(s, n, 'subject_hidden', `${id} is only ${(c.visibleFraction * 100).toFixed(0)} % visible in the object-ID pass (something is in front of them)`);
        if (c.inFrame && c.bboxNDC.y1 > 0.97) Wn(s, n, 'headroom', `${id}'s head touches the top of the frame`);
      } else if (!c.inFrame && c.offFrameFraction > 0.02 && c.offFrameFraction < 0.98 && c.alonePx >= 80 && c.visibleFraction > 0.05) E(s, n, 'bystander_cut', `${id} is cut by the frame edge (${(c.offFrameFraction * 100).toFixed(0)} % outside)`);
    }
    const seen = Object.entries(ch).filter(([, c]) => c.alonePx >= 80 && c.visibleFraction > 0.3 && c.bboxNDC.x1 > -1 && c.bboxNDC.x0 < 1).length, allowed = subj.length + (s.intent.foreground || []).length;
    if (!s.crowd && seen > allowed) E(s, n, 'extra_people', `${seen} people visible but the shot is about ${allowed}: hide them (solo) or name them as subjects`);
    const im = await p.evaluate(() => window.ids()); px.push({ n, ...pixelStats(raw(png, im.w, im.h), Buffer.from(im.b64, 'base64'), im.w, im.h, im.ids, ch, look.clip.near_white) });
    tones.push(tone(png)); const y = luma(file); if (!(y >= (night ? 14 : 40) && y <= 215) && n / tl.fps < tl.duration - 0.6) E(s, n, 'exposure', `mean brightness ${y.toFixed(0)}/255 is outside the readable range`);
  }
  // exposure band: the shot's tone must read as its mood (a night room is dark, a day street is not); warn, or error with --strict-look
  // lamp-aware: the band comes from the lamp level at the shot's middle frame (bandFor: an interior with its lamps up is judged by the mood's lit band)
  const band = bandFor(bands, world?.mood || 'day', lampLevel(tl, 'all', frames[Math.floor(frames.length / 2)] / tl.fps), interior), mL = tones.reduce((a, b) => a + b.mean, 0) / tones.length, p95 = Math.max(...tones.map(x => x.p95)), mid = frames[Math.floor(frames.length / 2)];
  if (band && (mL < band.mean_L[0] || mL > band.mean_L[1] || (band.p95_max && p95 > band.p95_max))) (strictLook ? E : Wn)(s, mid, 'exposure_band', `${band.name}: mean L* ${mL.toFixed(0)} (band ${band.mean_L.join('-')}), p95 ${p95.toFixed(0)}${band.p95_max ? ` (max ${band.p95_max})` : ''}: ${mL > band.mean_L[1] || p95 > (band.p95_max ?? 1e9) ? 'too bright' : 'too dark'} for the mood`);
  // CLIP: the worst preview frame, the frame as a whole or any subject's own pixels
  for (const f of px) { const sub = Math.max(0, ...s.intent.subjects.map(id => f.chars[id]).filter(c => c?.px >= look.clip.min_px).map(c => c.hot / c.px)), m = clipIssue(f.clip, sub, look.clip); if (m) { (strictLook ? E : Wn)(s, f.n, 'CLIP', m); break; } }
  // FACE_LIGHT: the first subject's face over the 3 frames
  const who = s.intent.subjects[0], face = who && headMean(px.map(f => f.chars[who]?.head).filter(Boolean));
  if (face?.n >= look.face_light.min_px) { const m = faceLightIssue(face.L, mL, interior, look.face_light); if (m) (strictLook ? E : Wn)(s, mid, 'FACE_LIGHT', `${who}: ${m}`); }
  shotL.push({ id: s.id, world: world?.id, t0: s.f0 / tl.fps, t1: s.f1 / tl.fps, L: mL });
  for (const id of Object.keys(px[0]?.chars || {})) { const h = headMean(px.map(f => f.chars[id].head)); if (h.n >= look.face_light.min_px) skin.push({ shot: s.id, world: world?.id, t0: s.f0 / tl.fps, t1: s.f1 / tl.fps, who: id, L: h.L, C: h.C }); }
}
const ev = lightEvents(tl), byId = Object.fromEntries(tl.shots.map(s => [s.id, s])), midOf = id => { const f = framesOf(byId[id]); return f[Math.floor(f.length / 2)]; };
for (const j of lightJumps(shotL, ev, look.light_jump.max_dL)) (strictLook ? E : Wn)(byId[j.b], midOf(j.b), 'LIGHT_JUMP', `mean L* ${j.dL > 0 ? '+' : ''}${j.dL.toFixed(0)} from ${j.a} with no lamp event or flash between (max ${look.light_jump.max_dL})`);
for (const d of colorDrift(skin, ev, look.skin_drift.max_rel)) (strictLook ? E : Wn)(byId[d.b], midOf(d.b), 'COLOR_DRIFT', `${d.who}'s face changes colour from ${d.a}: L* ${d.from[0].toFixed(0)}->${d.to[0].toFixed(0)}, chroma ${d.from[1].toFixed(0)}->${d.to[1].toFixed(0)} (max ${look.skin_drift.max_rel * 100} %) with no lamp event between`);
await close();
const sheets = []; for (let i = 0; i < mids.length; i += 24) { const pre = path.join(dir, `critique/preview${i / 24}`); const r = spawnSync('python3', [path.resolve(path.dirname(new URL(import.meta.url).pathname), 'sheet.py'), FF, pre, '8', '216', ...mids.slice(i, i + 24)], { encoding: 'utf8' }); if (!r.status) sheets.push(`${pre}0.png`); }
const grid = (out, cols, every, cells) => { const r = spawnSync('python3', [path.resolve(path.dirname(new URL(import.meta.url).pathname), 'grid.py'), out, String(cols), String(W), String(H), String(every)], { input: JSON.stringify(cells), encoding: 'utf8' }); if (r.status) console.error('grid.py: ' + r.stderr); else sheets.push(out); };
const pad = k => String(k).padStart(2, '0'), at = (id, n) => path.join(outDir, `${id}_f${n}.png`), pairs = cutPairs(tl.shots, tl.fps, tl.hud);
for (let k = 0; k * 6 < pairs.length; k++) grid(path.join(dir, `critique/cuts${pad(k)}.png`), 4, 2, pairs.slice(k * 6, k * 6 + 6).flatMap(c => [[at(c.a, c.fa), `${c.a} END f${c.fa}: ${c.wa || '-'}`], [at(c.b, c.fb), `> ${c.b} START f${c.fb}: ${c.wb || '-'}`]]));
for (let k = 0; k * 4 < tl.shots.length; k++) grid(path.join(dir, `critique/shots3-${pad(k)}.png`), 3, 0, tl.shots.slice(k * 4, k * 4 + 4).flatMap(s => files[s.id].map((f, i) => [f, `${s.id} ${['start', 'middle', 'end'][i]} f${framesOf(s)[i]}${i ? '' : ': ' + (wordsIn(tl.hud, s.f0 / tl.fps, (s.f1 + 1) / tl.fps) || '-')}`])));
const res = { ok: !errors.length, shots: tl.shots.length, frames_checked: mids.length * 3, errors, warns, sheets: sheets.map(f => path.relative(dir, f)) };
fs.writeFileSync(path.join(dir, 'critique/c4.json'), JSON.stringify(res, null, 1));
fs.writeFileSync(path.join(dir, 'critique/c4.md'), `# C4 real-render review (before the full render)\n\n${res.ok ? 'PASS' : 'FAIL'}: ${res.shots} shots, 3 frames each\n${errors.slice(0, 40).map(e => `- ${e.shot}@${e.frame} ${e.rule}: ${e.msg}`).join('\n')}\n${warns.slice(0, 40).map(e => `- warn ${e.shot}@${e.frame} ${e.rule}: ${e.msg}`).join('\n')}\n\nContact sheets (one middle frame per shot, 8 per row; cutsNN: each cut, end of A beside start of B; shots3-NN: every shot start/middle/end): ${res.sheets.join(', ')}\nThe agent must still read the sheets: heights readable, wind visible, faces and badges legible.\n`);
console.log(fs.readFileSync(path.join(dir, 'critique/c4.md'), 'utf8')); console.log(`warn types: ${JSON.stringify(warns.reduce((o, w) => ({ ...o, [w.rule]: (o[w.rule] || 0) + 1 }), {}))}\nsheets:\n${sheets.map(f => path.resolve(f)).join('\n')}`); process.exit(res.ok ? 0 : 1);
