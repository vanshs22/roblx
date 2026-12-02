// Pure timeline sampler: timeline.json + time -> state. No three.js, no DOM, deterministic.
// Track keys: {t, v, e}. The ease `e` on a key shapes the segment that STARTS at that key. v is a number or an array.
import { ease, clamp01 } from './ease.js';
import { faceParams, mouthAt, wordsToVisemes, blinkAt } from './face.js';

const lerp = (a, b, k) => (Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * k) : a + (b - a) * k);

export function sampleTrack(keys, t) {
  if (!keys || !keys.length) return undefined;
  if (t <= keys[0].t) return keys[0].v;
  const last = keys[keys.length - 1];
  if (t >= last.t) return last.v;
  let i = 0; while (keys[i + 1].t <= t) i++;
  const a = keys[i], b = keys[i + 1], f = ease[a.e || 'inOutSine'];
  if (!f) throw new Error(`unknown ease "${a.e}"`);
  return lerp(a.v, b.v, f(clamp01((t - a.t) / (b.t - a.t))));
}

// Face track: [{t, expr, blend}] -> [[expr, weight]...]. At most two expressions mix; weights sum to 1.
export function exprWeights(keys, t) {
  if (!keys || !keys.length) return [['neutral', 1]];
  let i = -1; for (let j = 0; j < keys.length && keys[j].t <= t; j++) i = j;
  if (i < 0) return [[keys[0].expr, 1]];
  const k = keys[i], a = k.blend ? ease.inOutSine(clamp01((t - k.t) / k.blend)) : 1;
  if (i === 0 || a >= 1) return [[k.expr, 1]];
  return [[keys[i - 1].expr, 1 - a], [k.expr, a]];
}

const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const cache = new WeakMap();
const segsFor = (tl, line) => { let m = cache.get(tl); if (!m) cache.set(tl, m = new Map()); if (!m.has(line)) m.set(line, wordsToVisemes(line.words)); return m.get(line); };

export function sampleCharacter(tl, id, t) {
  const T = tl.tracks, get = n => sampleTrack(T[`${id}.${n}`], t);
  const joints = {};
  for (const k of Object.keys(T)) if (k.startsWith(`${id}.j.`)) joints[k.slice(id.length + 3)] = sampleTrack(T[k], t);
  const w = exprWeights(T[`${id}.face`], t);
  // only the speaker's own dialogue moves the mouth; narration never does
  const line = (tl.speech || []).find(l => l.who === id && l.mode === 'dialogue' && t >= l.t0 && t <= l.t1);
  const mouth = line ? mouthAt(segsFor(tl, line), t) : null;
  const blinkOff = (T[`${id}.noblink`] || []).some(r => t >= r.t0 && t <= r.t1);
  const face = faceParams(w, { mouth, blink: blinkOff ? 0 : blinkAt(hash(id), t), gaze: get('gaze') || [0, 0] });
  const breath = 1 + 0.006 * Math.sin((2 * Math.PI * t) / 3.5);
  return { pos: get('pos') || [0, 0, 0], rotY: get('rotY') || 0, scale: get('scale') ?? 1, joints, face, breath };
}

export function sampleCamera(tl, t) {
  const g = n => sampleTrack(tl.tracks[`cam.${n}`], t);
  return { pos: g('pos'), target: g('target'), fov: g('fov') ?? 35 };   // no roll channel exists on purpose
}
