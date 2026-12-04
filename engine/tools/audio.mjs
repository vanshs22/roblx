// Mix: voice + synthesized SFX on the timeline's events + wind bed + a quiet original score, music ducked under speech.
// Usage: node tools/audio.mjs <storyDir> [--music file.wav|mp3] [--music-db -26]   Writes <storyDir>/audio/mix.wav and audio/report.json
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const A = process.argv.slice(2), arg = (n, d) => { const i = A.indexOf('--' + n); return i >= 0 ? A[i + 1] : d; }, dir = A[0], FF = process.env.FFMPEG || 'ffmpeg', SR = 44100;
const tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'))), N = Math.ceil((tl.duration + 0.4) * SR); fs.mkdirSync(path.join(dir, 'audio'), { recursive: true });
const decode = f => { const b = execFileSync(FF, ['-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 30 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const voice = new Float32Array(N), v = decode(path.join(dir, 'voice/voice.mp3')); voice.set(v.subarray(0, N));
let seed = 12345; const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const sfx = new Float32Array(N), add = (buf, t, fn, len, g = 1) => { const i0 = Math.round(t * SR); for (let i = 0; i < len * SR && i0 + i < buf.length; i++) buf[i0 + i] += fn(i / SR, i) * g; };
const env = (x, a, d) => Math.min(1, x / a) * Math.exp(-x / d);
const KIND = {
  pop: (t) => Math.sin(2 * Math.PI * (500 + 900 * Math.exp(-t * 30)) * t) * env(t, 0.003, 0.05),
  sparkle: (t) => [1320, 1760, 2349, 3136].reduce((s, f, k) => s + Math.sin(2 * Math.PI * f * t) * env(Math.max(0, t - k * 0.06), 0.004, 0.18), 0) * 0.25,
  poof: (t) => rnd() * env(t, 0.01, 0.12) * 0.7,
  thud: (t) => Math.sin(2 * Math.PI * (90 - 40 * t) * t) * env(t, 0.003, 0.09) * 1.2,
  ding: (t) => (Math.sin(2 * Math.PI * 1568 * t) + 0.5 * Math.sin(2 * Math.PI * 2349 * t)) * env(t, 0.004, 0.45) * 0.5,
  rise: (t) => Math.sin(2 * Math.PI * (180 * t + 220 * t * t)) * Math.min(1, t / 0.08) * Math.max(0, 1 - t / 1.8) * 0.5 + rnd() * 0.12 * Math.min(1, t * 3) * Math.max(0, 1 - t / 1.8),
};
KIND.whoosh = (t) => rnd() * Math.sin(Math.PI * Math.min(1, t / 0.4)) ** 2 * 0.9;   // air swell under a snap zoom or a whip
KIND.hit = (t) => Math.sin(2 * Math.PI * (75 - 35 * t) * t) * env(t, 0.002, 0.12) * 1.5 + rnd() * env(t, 0.001, 0.05) * 0.9;   // under a flash or a shake
const FN = { whoosh: KIND.whoosh, hit: KIND.hit, pop: KIND.pop, sparkle: KIND.sparkle, poof: KIND.poof, thud: KIND.thud, ding: KIND.ding, rise: KIND.rise }, LEN = { whoosh: 0.45, hit: 0.45, pop: 0.25, sparkle: 0.9, poof: 0.6, thud: 0.35, ding: 1.4, rise: 1.9 };
sfx.fill(0); const events = [];
for (const e of tl.sfx) if (FN[e.kind]) { add(sfx, e.t, FN[e.kind], LEN[e.kind], 0.6 * (e.gain ?? 1)); events.push({ t: e.t, kind: e.kind }); }
// wind bed: low-passed noise swelling with each wind effect (the gust is the sound of the wind we show)
for (const w of tl.effects.filter(e => e.kind === 'wind')) { let lp = 0, lp2 = 0; const i0 = Math.round(w.t0 * SR), i1 = Math.round(w.t1 * SR);
  for (let i = i0; i < Math.min(i1, N); i++) { const x = (i - i0) / (i1 - i0), a = Math.sin(Math.PI * Math.min(1, x * 1.0)) ** 1.5 * (0.7 + 0.3 * Math.sin(i / SR * 3)); lp += (rnd() - lp) * 0.04; lp2 += (lp - lp2) * 0.08; sfx[i] += lp2 * a * 1.6 * (w.strength ?? 0.8); } events.push({ t: w.t0, kind: 'gust' }); }
// score: original, quiet. Warm pad + plucked arpeggio, 100 bpm, C - Am - F - G. (A licensed track replaces this: --music)
const bed = new Float32Array(N), beat = 60 / 100, prog = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]];
for (let bar = 0; bar * 4 * beat < tl.duration + 1; bar++) { const ch = prog[bar % 4]; const t0 = bar * 4 * beat;
  for (const n of ch) add(bed, t0, (t) => (Math.sin(2 * Math.PI * 261.63 * 2 ** ((n - 12) / 12) * t) + 0.3 * Math.sin(2 * Math.PI * 523.25 * 2 ** ((n - 12) / 12) * t)) * Math.min(1, t / 0.6) * Math.min(1, (4 * beat - t) / 0.6) * 0.07, 4 * beat);
  for (let k = 0; k < 8; k++) { const n = ch[[0, 1, 2, 1, 0, 2, 1, 2][k] % 3] + 12; add(bed, t0 + k * beat / 2, (t) => Math.sin(2 * Math.PI * 261.63 * 2 ** (n / 12) * t) * env(t, 0.004, 0.18) * 0.09, 0.7); } }
let userMusic = arg('music'); if (userMusic) { const m = decode(userMusic), g = 10 ** (+arg('music-db', -26) / 20); for (let i = 0; i < N; i++) bed[i] = m[i % m.length] * g * 3; }
// ducking: voice envelope -> bed gain (12 dB under speech, 50 ms attack, 400 ms release)
const win = Math.round(SR * 0.025); const duck = new Float32Array(N); let e = 0, g = 1;
for (let i = 0; i < N; i++) { e += (Math.abs(voice[i]) - e) * 0.002; const target = e > 0.012 ? 0.25 : 1; g += (target - g) * (target < g ? 0.0006 : 0.00006); duck[i] = g; }
const mix = new Float32Array(N); let speechBed = 0, speechVoice = 0, ns = 0;
for (let i = 0; i < N; i++) { mix[i] = voice[i] * 1.0 + sfx[i] * 0.55 + bed[i] * duck[i] * (userMusic ? 1 : 1.0); if (voice[i] !== 0 && Math.abs(voice[i]) > 0.02) { speechBed += (bed[i] * duck[i]) ** 2; speechVoice += voice[i] ** 2; ns++; } }
let peak = 0; for (const x of mix) peak = Math.max(peak, Math.abs(x)); const norm = peak > 0.9 ? 0.9 / peak : 1; for (let i = 0; i < N; i++) mix[i] *= norm;
const pcm = Buffer.alloc(N * 2); for (let i = 0; i < N; i++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(mix[i] * 32767))), i * 2);
const hdr = Buffer.alloc(44); hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVEfmt ', 8); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22); hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 2, 28); hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
fs.writeFileSync(path.join(dir, 'audio/mix.wav'), Buffer.concat([hdr, pcm]));
const report = { duration: N / SR, peak_dbfs: 20 * Math.log10(Math.max(1e-9, peak * norm)), music_under_voice_db: ns ? 10 * Math.log10(speechBed / speechVoice) : null, sfx_events: events.length, music: userMusic ? 'supplied file' : 'generated placeholder score' };
fs.writeFileSync(path.join(dir, 'audio/report.json'), JSON.stringify(report, null, 1)); console.log(report);
