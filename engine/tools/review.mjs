// Pre-render visual review (C4): renders 3 real frames per shot at low resolution with the object-ID pass, checks what the pixels actually show,
// and writes critique/c4.json, critique/c4.md and a contact sheet of every shot's middle frame (critique/preview*.png) for the agent to read.
// Usage: node tools/review.mjs <storyDir>   (run after build_story.mjs; the full render only starts when C1..C4 pass)
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { open, grab } from '../render.mjs';
const dir = process.argv[2], FF = process.env.FFMPEG || 'ffmpeg', tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'))), W = 360, H = 640;
const outDir = path.join(dir, 'critique/preview'); fs.mkdirSync(outDir, { recursive: true });
const { p, close } = await open('player.html', W, H, { dirs: { '/data/': path.resolve(dir) }, query: '&tl=/data/timeline.json' });
const errors = [], warns = [], mids = [], E = (s, n, rule, msg) => errors.push({ shot: s.id, frame: n, rule, msg }), Wn = (s, n, rule, msg) => warns.push({ shot: s.id, frame: n, rule, msg });
const luma = f => { const r = spawnSync(FF, ['-v', 'info', '-i', f, '-vf', 'signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/YAVG=([\d.]+)/); return r ? +r[1] : NaN; };
// a planned hide (tl.hides) is meant to be partly covered; C0 measures how much
const isHiding = (id, t) => (tl.hides || []).some(h => h.who === id && t >= h.t0 - 0.6 && !(tl.posture[id] || []).some(e => e.pose === 'stand' && e.t > h.t0 && e.t <= t - 1.6));   // arriving and standing up are part of the hide
for (const s of tl.shots) {
  const world = tl.worlds.find(w => s.f0 / tl.fps >= w.t0 - 1e-6 && s.f0 / tl.fps < w.t1) || tl.worlds.at(-1), night = ['night', 'horror'].includes(world?.mood || '');
  const frames = [s.f0 + 3, Math.round((s.f0 + s.f1) / 2), s.f1 - 3].filter((v, i, a) => v >= s.f0 && v <= s.f1 && a.indexOf(v) === i);
  for (const n of frames) {
    const { tel, png } = await grab(p, n), file = path.join(outDir, `${s.id}_f${n}.png`); fs.writeFileSync(file, png); if (n === frames[Math.floor(frames.length / 2)]) mids.push(file);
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
    const y = luma(file); if (!(y >= (night ? 14 : 40) && y <= 215)) E(s, n, 'exposure', `mean brightness ${y.toFixed(0)}/255 is outside the readable range`);
  }
}
await close();
const sheets = []; for (let i = 0; i < mids.length; i += 24) { const pre = path.join(dir, `critique/preview${i / 24}`); const r = spawnSync('python3', [path.resolve(path.dirname(new URL(import.meta.url).pathname), 'sheet.py'), FF, pre, '8', '216', ...mids.slice(i, i + 24)], { encoding: 'utf8' }); if (!r.status) sheets.push(`${pre}0.png`); }
const res = { ok: !errors.length, shots: tl.shots.length, frames_checked: mids.length * 3, errors, warns, sheets: sheets.map(f => path.relative(dir, f)) };
fs.writeFileSync(path.join(dir, 'critique/c4.json'), JSON.stringify(res, null, 1));
fs.writeFileSync(path.join(dir, 'critique/c4.md'), `# C4 real-render review (before the full render)\n\n${res.ok ? 'PASS' : 'FAIL'}: ${res.shots} shots, 3 frames each\n${errors.slice(0, 40).map(e => `- ${e.shot}@${e.frame} ${e.rule}: ${e.msg}`).join('\n')}\n${warns.slice(0, 20).map(e => `- warn ${e.shot}@${e.frame} ${e.rule}: ${e.msg}`).join('\n')}\n\nContact sheets (one middle frame per shot, 8 per row): ${res.sheets.join(', ')}\nThe agent must still read the sheets: heights readable, wind visible, faces and badges legible.\n`);
console.log(fs.readFileSync(path.join(dir, 'critique/c4.md'), 'utf8')); process.exit(res.ok ? 0 : 1);
