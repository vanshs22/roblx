// Encode + final checks (C5 audio, C6 video). Usage: node tools/encode.mjs <storyDir> [name]
// Two-pass loudness to -15 LUFS / -1.5 dBTP with a true-peak limiter, a light grade (vignette, contrast) unless the post chain (bible.look) already graded the frames, then measures the result and writes critique/final.{json,md}.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const [dir, name = 'video'] = process.argv.slice(2), FF = process.env.FFMPEG || 'ffmpeg', PY = process.env.PYTHON || 'python3', out = path.join(dir, `output/${name}.mp4`);
fs.mkdirSync(path.join(dir, 'output'), { recursive: true }); fs.mkdirSync(path.join(dir, 'critique'), { recursive: true });
const run = (args, o = {}) => spawnSync(FF, ['-hide_banner', '-nostats', ...args], { encoding: 'utf8', maxBuffer: 1 << 28, ...o });
const mix = path.join(dir, 'audio/mix.wav'), LN = 'I=-15:TP=-1.5:LRA=9';
const m = run(['-i', mix, '-af', `loudnorm=${LN}:print_format=json`, '-f', 'null', '-']).stderr, j = JSON.parse(m.slice(m.lastIndexOf('{'), m.lastIndexOf('}') + 1));
const af = `loudnorm=${LN}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,aresample=44100,alimiter=limit=0.8:level=0`;   // the limiter catches peaks the effects add after loudnorm
const tlHead = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'))), profile = tlHead.profile || 'comedy', vf = tlHead.look ? 'null' : profile === 'horror' ? 'vignette=PI/6,eq=contrast=1.08:saturation=1.05:gamma=1.08' : 'vignette=PI/6,eq=contrast=1.06:saturation=1.2';   // grade by genre: bright toy look for comedy, heavier and cooler for horror
const e = run(['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, 'frames/f%05d.png'), '-i', mix, '-vf', vf, '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-af', af, '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out]);
if (e.status) { console.error(e.stderr); process.exit(1); }
// ---- measure the file we are going to hand over
const eb = run(['-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr, last = eb.slice(eb.lastIndexOf('Summary:')), num = (re) => +(last.match(re)?.[1] ?? NaN);
const aud = { integrated_lufs: num(/I:\s+(-?[\d.]+) LUFS/), lra: num(/LRA:\s+([\d.]+) LU/), true_peak_dbfs: num(/Peak:\s+(-?[\d.]+) dBFS/) };
const sil = [...run(['-i', out, '-af', 'silencedetect=n=-45dB:d=1.2', '-f', 'null', '-']).stderr.matchAll(/silence_duration: ([\d.]+)/g)].map(x => +x[1]);
const blk = [...run(['-i', out, '-vf', 'blackdetect=d=0.1:pix_th=0.06', '-an', '-f', 'null', '-']).stderr.matchAll(/black_start:([\d.]+)/g)].map(x => +x[1]);
const frz = [...run(['-i', out, '-vf', 'freezedetect=n=0.0005:d=0.8', '-an', '-f', 'null', '-']).stderr.matchAll(/freeze_start: ([\d.]+)/g)].map(x => +x[1]);
const dur = +(run(['-i', out]).stderr.match(/Duration: (\d+):(\d+):([\d.]+)/)?.slice(1).reduce((a, v, i) => a + (+v) * [3600, 60, 1][i], 0) ?? 0);
const ma = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../skills/roblox-story-studio/tools/motion_audit.py');
const mo = spawnSync(PY, [ma, out, '--gate'], { encoding: 'utf8' }), moOut = (mo.stdout || '').trim(), motion = { pass: /MOTION GATE PASS/.test(moOut), line: moOut ? moOut.split('\n').slice(-2).join(' | ') : `motion_audit.py did not run (exit ${mo.status}): ${(mo.stderr || '').trim().split('\n').at(-1) || mo.error?.message || 'no output'}` };
if (!moOut) console.error(motion.line);
// FADE_END: the last 10 frames, decoded as rgb24 (signalstats YAVG reads black as 16): once the picture is black (< 8) it must stay black, no pop back (> +20)
const FW_ = 16, FH_ = 28, tail = run(['-loglevel', 'error', '-sseof', '-1', '-i', out, '-an', '-vf', `scale=${FW_}:${FH_}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { encoding: 'buffer' }).stdout || Buffer.alloc(0);
const tailMeans = []; for (let o = 0; o + FW_ * FH_ * 3 <= tail.length; o += FW_ * FH_ * 3) { let sum = 0; for (let q = o; q < o + FW_ * FH_ * 3; q++) sum += tail[q]; tailMeans.push(sum / (FW_ * FH_ * 3)); }
const last10 = tailMeans.slice(-10); let darkMin = Infinity, popBack = null; for (const [q, v] of last10.entries()) { if (darkMin < 8 && v > darkMin + 20 && popBack === null) popBack = q; if (v < 8) darkMin = Math.min(darkMin, v); }
const fails = [];
if (!(aud.integrated_lufs >= -16 && aud.integrated_lufs <= -14)) fails.push(`loudness ${aud.integrated_lufs} LUFS (want -16..-14, target -15)`);
if (!(aud.true_peak_dbfs <= -1)) fails.push(`true peak ${aud.true_peak_dbfs} dBFS (want <= -1)`);
if (sil.length) fails.push(`${sil.length} silent gap(s) over 1.2 s inside the mix`);
const blkMid = blk.filter(t => t < dur - 0.5);   // a planned fade to black may fill the last 0.5 s
if (blkMid.length) fails.push(`black frames at ${blkMid.join(', ')} s`);
if (frz.length) fails.push(`frozen picture at ${frz.join(', ')} s`);
if (!motion.pass) fails.push('motion gate failed: ' + motion.line);
if (popBack !== null) fails.push(`FADE_END: picture comes back after the fade to black (last 10 frames mean rgb ${last10.map(v => v.toFixed(0)).join(' ')})`);
// length: the pace profile (data/reference-bands.json) sets the window, not a constant. reel_short 15-60 s, episode and mystery_calm 60-180 s.
const bandsJson = JSON.parse(fs.readFileSync(new URL('../../skills/roblox-story-studio/data/reference-bands.json', import.meta.url))), tlj = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'))), pace = tlj.pace || (dur < 60 ? 'reel_short' : 'episode'), [lenLo, lenHi] = dur < 15 ? [5, 15] : bandsJson.profiles[pace].duration_s;   // under 15 s is a teaser
if (dur < lenLo || dur > lenHi) fails.push(`duration ${dur.toFixed(1)} s outside ${lenLo}..${lenHi} (${pace})`);
const res = { ok: !fails.length, file: path.relative(process.cwd(), out), duration_s: dur, audio: aud, silent_gaps: sil, black_at: blk, frozen_at: frz, motion, tail_rgb: last10.map(v => +v.toFixed(1)), fails };
fs.writeFileSync(path.join(dir, 'critique/final.json'), JSON.stringify(res, null, 1));
fs.writeFileSync(path.join(dir, 'critique/final.md'), `# Final checks (C5 audio, C6 video)\n\n${res.ok ? 'PASS' : 'FAIL'}\n- duration ${dur.toFixed(1)} s\n- loudness ${aud.integrated_lufs} LUFS, range ${aud.lra} LU, true peak ${aud.true_peak_dbfs} dBFS\n- motion: ${motion.line}\n- silent gaps: ${sil.length}, black frames: ${blk.length}, frozen picture: ${frz.length}\n${fails.map(f => '- FAIL ' + f).join('\n')}\n\nThe agent cannot hear audio: these are measurements, not listening.\n`);
console.log(JSON.stringify(res, null, 1)); process.exit(res.ok ? 0 : 1);
