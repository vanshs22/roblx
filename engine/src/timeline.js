// Pure timeline sampler: timeline.json + time -> state. No three.js, no DOM, deterministic.
// Track keys: {t, v, e}. The ease `e` on a key shapes the segment that STARTS at that key. v is a number or an array.
import { ease, clamp01 } from './ease.js';
import { mouthAt, wordsToVisemes, blinkAt, FACE_OF, FACE_OF_V10, talkShape } from './face.js';
import { walkFrame } from './anim.js';
import { studM } from './units.js';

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

const rotY = (v, a) => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
export function sampleCharacter(tl, id, t, { idle = true } = {}) {
  const T = tl.tracks, get = n => sampleTrack(T[`${id}.${n}`], t), u = studM(tl.characters[id].height_m);
  const joints = {};
  for (const k of Object.keys(T)) if (k.startsWith(`${id}.j.`)) joints[k.slice(id.length + 3)] = sampleTrack(T[k], t);
  const w = exprWeights(T[`${id}.face`], t), top = w.reduce((a, b) => (b[1] > a[1] ? b : a))[0];   // decal faces swap at the middle of a blend
  if (!(FACE_OF[top] ?? FACE_OF_V10[top])) throw new Error(`unknown expression "${top}"`);
  // only the speaker's own dialogue moves the mouth; narration never does
  const line = (tl.speech || []).find(l => l.who === id && l.mode === 'dialogue' && t >= l.t0 && t <= l.t1);
  const mouth = line ? mouthAt(segsFor(tl, line), t) : null, blinkOff = (T[`${id}.noblink`] || []).some(r => t >= r.t0 && t <= r.t1);
  const breath = 1 + 0.006 * Math.sin((2 * Math.PI * t) / 3.5);
  let pos = get('pos') || [0, 0, 0], lift = get('lift') ?? 0, ry = get('rotY') ?? 0, pelvisY = get('pelvisY'), ik = {};
  const scale = get('scale') ?? 1, mine = (tl.walks || []).filter(x => x.id === id), walk = mine.find(x => t >= x.t0 - 1e-9 && t <= x.t1 + 1e-9);
  if (!walk && mine.length && !T[`${id}.pos`]) {   // a walk owns the character's position: before it, stand at its start; after it, stay at its end
    const done = mine.filter(x => x.t1 < t).sort((a, b) => b.t1 - a.t1)[0], nxt = mine.filter(x => x.t0 > t).sort((a, b) => a.t0 - b.t0)[0];
    if (done) { pos = [done.to[0], 0, done.to[1]]; ry = done.dir; } else if (nxt) { pos = [nxt.from[0], 0, nxt.from[1]]; const k = Math.min(1, Math.max(0, 1 - (nxt.t0 - t) / 0.35)), dr = Math.atan2(Math.sin(nxt.dir - ry), Math.cos(nxt.dir - ry)); ry += dr * k * k * (3 - 2 * k); }   // face the path in the 0.35 s before a walk starts
  }
  if (walk) {
    const f = walkFrame(walk, t); pos = f.pos; ry = f.rotY; pelvisY = f.pelvisY;   // heading is held during the walk so planted feet cannot be swept sideways
    joints.hipL = [-f.hip.L, 0, 0]; joints.hipR = [-f.hip.R, 0, 0];
    const rk = walk.run ? 1.8 : 1;   // a run pumps the arms harder and leans the chest into it
    if (!joints.shoulderL) joints.shoulderL = [f.arm.L * rk, 0, 0.06]; if (!joints.shoulderR) joints.shoulderR = [f.arm.R * rk, 0, -0.06];
    if (walk.run) { joints.chest = [0.3, f.twist, 0]; joints.neck = [-0.15, -f.twist * 0.6, 0]; joints.shoulderL = [f.arm.L * rk, 0, 0.06]; joints.shoulderR = [f.arm.R * rk, 0, -0.06]; }
    else { if (!joints.chest) joints.chest = [0.04, f.twist, 0]; if (!joints.neck) joints.neck = [0, -f.twist * 0.6, 0]; }
  }
  for (const side of ['L', 'R']) {                               // hands: a world target wins over a character-local one (studs)
    const wt = get(`ikwt.hand${side}`) ?? 0, world = get(`ikworld.hand${side}`), local = get(`ik.hand${side}`);
    if (wt > 0.001 && (world || local)) { const loc = local && !world ? rotY(local.map(c => c * u * scale), ry) : null; ik['hand' + side] = { target: world || [pos[0] + loc[0], pos[1] + loc[1], pos[2] + loc[2]], w: wt }; }
  }
  if (idle) {   // idle life: weight shift, head drift, arm sway. Additive, tiny, so keyed gestures sit on top and nobody is a statue.
    const ph = (hash(id) % 628) / 100, s = Math.sin, k = 1 - Math.min(1, Math.max(get('ikwt.handL') ?? 0, get('ikwt.handR') ?? 0)), add = (j, v) => { joints[j] = (joints[j] || [0, 0, 0]).map((x, i) => x + k * v[i]); };   // k: a hand aimed at a world point must land exactly, so idle fades out
    add('chest', [0.03 * s(t * 1.9 + ph), 0.06 * s(t * 0.9 + ph * 2), 0.025 * s(t * 1.3 + ph)]); add('neck', [0.035 * s(t * 1.5 + ph * 3), 0.14 * s(t * 0.7 + ph), 0.03 * s(t * 1.1 + ph)]);
    const fear = get('fear') ?? 0; if (fear > 0.01) { add('neck', [0.04 * fear * s(t * 1.6 + ph), 0.32 * fear * s(t * 0.9 + ph * 3), 0]); }   // a hiding character trembles and scans
    if (!walk) { add('shoulderL', [0.06 * s(t * 1.7 + ph), 0, 0.03 * (1 + s(t * 1.1 + ph))]); add('shoulderR', [0.06 * s(t * 1.7 + ph + 1), 0, -0.03 * (1 + s(t * 1.1 + ph + 2))]); }
  }
  pos = [pos[0], pos[1] + lift, pos[2]];
  return { pos, rotY: ry, scale, stretch: get('stretch') ?? 1, pelvisY: pelvisY === undefined ? undefined : (walk ? pelvisY : pelvisY * u), joints, ik, faceName: FACE_OF[top] ?? FACE_OF_V10[top], blinkOn: !blinkOff && blinkAt(hash(id), t) > 0.5, mouth: talkShape(mouth), breath };
}

// Camera shake as a pure translation (no roll, no rotation): fraction of the camera-to-target distance, decaying. Applied by the player only, so critics see the clean camera.
export function shakeAt(tl, t) {
  let x = 0, y = 0;
  // A locked-off shot (shot.still, marked after the camera solve) gets a hint of handheld breathing so it never reads as a frozen picture: two slow sines, ~1 % of the frame width.
  if (tl.look) { const s = (tl.shots || []).find(q => q.still && t >= q.f0 / tl.fps && t < (q.f1 + 1) / tl.fps); if (s) { x += 0.0035 * Math.sin(t * 1.9 + s.f0) + 0.0012 * Math.sin(t * 4.3 + 1.1); y += 0.0018 * Math.sin(t * 1.5 + 0.7 + s.f0) + 0.0008 * Math.sin(t * 3.7); } } for (const s of tl.shakes || []) { if (t < s.t0 || t > s.t1) continue; const k = (1 - (t - s.t0) / (s.t1 - s.t0)) ** 2 * s.amp; x += k * Math.sin(t * 61 + s.t0 * 7); y += k * Math.sin(t * 47 + s.t0 * 3 + 1.3); }
  return [x, y];
}
// Level 0..1 of street lamp i at time t from tl.lamps [{i:number|'all', t0, t1, to}] (linear fade to `to`, later events build on earlier ones).
export function lampLevel(tl, i, t) {
  let lv = 1; for (const e of (tl.lamps || []).filter(e => e.i === 'all' || e.i === i).sort((a, b) => a.t0 - b.t0)) { if (t >= e.t1) lv = e.to; else if (t > e.t0) lv += (e.to - lv) * ((t - e.t0) / (e.t1 - e.t0)); }
  return lv;
}
// Dutch tilt: a shot with intent.roll (degrees, at most 8) tilts the camera, eased in over the first half second of the shot so the cut itself is level; radians out.
// Pure function of t; critics read it through sampleCamera().roll so they judge the picture that is drawn.
export const MAX_ROLL_DEG = 8;
export function rollAt(tl, t) {
  const s = (tl.shots || []).find(x => t >= x.f0 / tl.fps - 1e-9 && t < (x.f1 + 1) / tl.fps - 1e-9); if (!s || !s.intent?.roll) return 0;
  const t0 = s.f0 / tl.fps, d = Math.min(0.5, ((s.f1 + 1) / tl.fps - t0) * 0.5), u = Math.min(1, Math.max(0, (t - t0) / (d || 1))); return s.intent.roll * Math.PI / 180 * u * u * (3 - 2 * u);
}
// Whip blur at a cut (tl.whips [{f, dir:[dx,dy], len}], f = first frame of the incoming shot): the last 3 frames of the outgoing shot and the first 3 of the incoming one are
// smeared along dir (len = fraction of the frame width at the peak). Returns the blur vector in uv units for frame n, [0,0] when none.
const WHIP_RAMP = { '-3': 0.3, '-2': 0.65, '-1': 1.0, '0': 1.0, '1': 0.55, '2': 0.2 };
export function whipAt(tl, n) {
  for (const w of tl.whips || []) { const a = WHIP_RAMP[n - w.f]; if (a) return [w.dir[0] * w.len * a, w.dir[1] * w.len * a]; }
  return [0, 0];
}
// Colour wash (tl.hud kind 'wash' {t0,t1,color:[r,g,b],alpha}): rises and falls with a sine; returns [amount 0..1, color].
export function washAt(tl, t) {
  let a = 0, color = [1, 0.2, 0.2]; for (const h of tl.hud || []) if (h.kind === 'wash' && t >= h.t0 && t <= h.t1) { const k = (h.alpha ?? 0.5) * Math.sin(Math.PI * (t - h.t0) / (h.t1 - h.t0 || 1)); if (k > a) { a = k; color = h.color || color; } }
  return [a, color];
}
export function sampleCamera(tl, t) {
  const g = n => sampleTrack(tl.tracks[`cam.${n}`], t);
  return { pos: g('pos'), target: g('target'), fov: g('fov') ?? 35, roll: rollAt(tl, t) };
}

// Door angle (radians) of door `id` at time t from tl.doors [{id,t0,t1,to}]: eased swing from the previous angle to `to` (positive = into the building).
export function doorAngle(tl, id, t) {
  let a = 0; for (const e of (tl.doors || []).filter(e => e.id === id).sort((x, y) => x.t0 - y.t0)) { if (t >= e.t1) a = e.to; else if (t > e.t0) { const k = (t - e.t0) / (e.t1 - e.t0), s = k * k * (3 - 2 * k); a += (e.to - a) * s; } }
  return a + (tl.doorShake || []).reduce((z, s) => (s.id === id && t >= s.t0 && t < s.t1 ? z + s.amp * Math.sin((t - s.t0) * 60) * (1 - (t - s.t0) / (s.t1 - s.t0)) : z), 0);
}

// Material tints (tl.tints [{mat,t0,t1,color,i}]): returns {mat: {k, color, i}} with k 0..1 eased, the latest tint per material that has started by t.
export function tintsAt(tl, t) {
  const out = {}; for (const e of (tl.tints || []).slice().sort((a, b) => a.t0 - b.t0)) { if (t < e.t0) continue; const k = Math.min(1, (t - e.t0) / Math.max(1e-3, e.t1 - e.t0)); out[e.mat] = { k: k * k * (3 - 2 * k), color: e.color, i: e.i }; }
  return out;
}
