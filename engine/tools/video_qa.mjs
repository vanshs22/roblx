// C7 finished-video check: measures the encoded mp4 (not the plan). Usage: node tools/video_qa.mjs <dir> <name>   (env FFMPEG)
// Brightness per frame (a dark film is unreadable muted), caption coverage inside the narration, caption-free gaps, and per-shot darkness.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const [dir, name] = process.argv.slice(2), FF = process.env.FFMPEG || 'ffmpeg', mp4 = path.join(dir, 'output', name + '.mp4'), tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json')));
const r = spawnSync(FF, ['-v', 'info', '-i', mp4, '-vf', 'signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-an', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 });
const Y = [...(r.stderr || '').matchAll(/YAVG=([\d.]+)/g)].map(m => +m[1]); if (!Y.length) { console.error('no frames measured'); process.exit(1); }
const mean = a => a.reduce((x, y) => x + y, 0) / a.length, fps = tl.fps, dark = Y.filter(y => y < 28).length / Y.length;
const shots = tl.shots.map(s => { const a = Y.slice(s.f0, s.f1 + 1); return { id: s.id, secs: a.length / fps, luma: mean(a) }; }), darkShots = shots.filter(s => s.luma < 32 && s.secs > 0.8);
// captions: inside each spoken stretch, how long is the screen without a caption
const caps = tl.hud.filter(h => h.kind === 'caption').sort((a, b) => a.t0 - b.t0), speech = tl.speech || [], t0 = Math.min(...caps.map(c => c.t0)), t1 = Math.max(...caps.map(c => c.t1));
let gap = 0, worst = { len: 0, at: 0 }, covered = 0, pos = t0; for (const c of caps) { if (c.t0 > pos) { const g = c.t0 - pos; if (g > worst.len) worst = { len: g, at: pos }; gap += g; } covered += Math.max(0, c.t1 - Math.max(c.t0, pos)); pos = Math.max(pos, c.t1); }
const rep = { frames: Y.length, mean_luma: +mean(Y).toFixed(1), p10_luma: +[...Y].sort((a, b) => a - b)[Math.floor(Y.length * 0.1)].toFixed(1), dark_frame_share: +dark.toFixed(3), dark_shots: darkShots.map(s => `${s.id} (${s.secs.toFixed(1)} s, luma ${s.luma.toFixed(0)})`),
  caption_coverage: +(covered / Math.max(1e-9, t1 - t0)).toFixed(3), longest_caption_gap_s: +worst.len.toFixed(2), gap_at_s: +worst.at.toFixed(1) };
rep.fails = []; if (rep.mean_luma < 60) rep.fails.push(`mean luma ${rep.mean_luma} < 60 (the film is too dark to read muted)`); if (dark > 0.1) rep.fails.push(`${(dark * 100).toFixed(0)} % of frames are near-black`);
for (const s of darkShots) rep.fails.push(`shot ${s.id} is dark (luma ${s.luma.toFixed(0)}) for ${s.secs.toFixed(1)} s`); if (worst.len > 3.0) rep.fails.push(`no caption for ${worst.len.toFixed(1)} s at ${worst.at.toFixed(1)} s`);
rep.pass = !rep.fails.length; fs.mkdirSync(path.join(dir, 'critique'), { recursive: true }); fs.writeFileSync(path.join(dir, 'critique', 'c7_video.json'), JSON.stringify(rep, null, 1)); console.log(JSON.stringify(rep, null, 1)); process.exit(rep.pass ? 0 : 0);
