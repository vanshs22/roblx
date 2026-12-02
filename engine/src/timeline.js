// Pure timeline sampler: timeline.json + time -> state. No three.js, no DOM, deterministic.
// Track keys: {t, v, e}. The ease `e` on a key shapes the segment that STARTS at that key. v is a number or an array.
import { ease, clamp01 } from './ease.js';
import { faceParams, mouthAt, wordsToVisemes, blinkAt } from './face.js';
import { walkFrame } from './anim.js';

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
  let pos = get('pos') || [0, 0, 0], rotY = get('rotY') ?? 0, pelvisY = get('pelvisY'), ik = {};
  const u = tl.characters[id].height_m / 5.2;
  for (const side of ['L', 'R']) {                               // IK: world targets win over local ones; weight track gates both
    const w = get(`ikwt.hand${side}`) ?? 0, world = get(`ikworld.hand${side}`), local = get(`ik.hand${side}`);
    if (w > 0.001 && (world || local)) ik['hand' + side] = { target: world || local, local: !world, w, pole: get(`ikpole.hand${side}`) };
  }
  const walk = (tl.walks || []).find(x => x.id === id && t >= x.t0 - 1e-9 && t <= x.t1 + 1e-9);
  const mine = (tl.walks || []).filter(x => x.id === id);
  if (!walk && mine.length && !T[`${id}.pos`]) {   // a walk owns the character's position: before it, stand at its start; after it, stay at its end
    const done = mine.filter(x => x.t1 < t).sort((a, b) => b.t1 - a.t1)[0], nxt = mine.filter(x => x.t0 > t).sort((a, b) => a.t0 - b.t0)[0];
    if (done) { pos = [done.to[0], 0, done.to[1]]; rotY = done.dir; } else if (nxt) { pos = [nxt.from[0], 0, nxt.from[1]]; }
  }
  if (walk) {                                                      // a walk owns position, facing, hips, feet; arms swing unless a track drives them
    const f = walkFrame(walk, t); pos = f.pos; pelvisY = f.pelvisY;
    const r0 = sampleTrack(T[`${id}.rotY`], walk.t0) ?? 0, dr = Math.atan2(Math.sin(f.rotY - r0), Math.cos(f.rotY - r0)), k = Math.min(1, Math.max(0, (t - walk.t0) / Math.max(1e-6, walk.ta)));
    rotY = r0 + dr * k * k * (3 - 2 * k);   // turn into the walk over the first ramp, never a snap
    ik.footL = { target: f.feet.L.target, w: 1, pole: [0, 0, 1] }; ik.footR = { target: f.feet.R.target, w: 1, pole: [0, 0, 1] };
    for (const side of ['L', 'R']) if (!joints['shoulder' + side] && !ik['hand' + side]) joints['shoulder' + side] = [f.armSwing[side], 0, side === 'L' ? 0.08 : -0.08];
  }
  return { pos, rotY, scale: get('scale') ?? 1, stretch: get('stretch') ?? 1, pelvisY: pelvisY === undefined ? undefined : pelvisY * (walk ? 1 : u), joints, ik, face, breath };
}

export function sampleCamera(tl, t) {
  const g = n => sampleTrack(tl.tracks[`cam.${n}`], t);
  return { pos: g('pos'), target: g('target'), fov: g('fov') ?? 35 };   // no roll channel exists on purpose
}
