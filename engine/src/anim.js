// Director-side animation helpers: they write keys into a tracks object (the same format timeline.js samples).
// Gestures are curves: anticipation -> action (ease-out) -> overshoot -> settle -> hold. Limbs are rigid (Roblox style).
import poses from '../anim/poses.json' with { type: 'json' };
import { sampleTrack } from './timeline.js';
import { LEG } from './units.js';

export const POSES = poses;
const FPS = 30, ANT = 4 / FPS, ACT = 8 / FPS, OVER = 3 / FPS;
const mirror = (v, side) => (side === 'R' ? [v[0], -v[1], -v[2]] : v), add = (a, b, k = 1) => a.map((x, i) => x + k * b[i]);

export const OVERLAP_MAX = 0.35;   // two gestures on one joint may overlap by this much (their wind-ups touch); more is double-booking and throws
export function push(tracks, name, keys) {
  const tr = (tracks[name] ||= []);
  for (const k of keys) {
    const last = tr.length ? tr[tr.length - 1].t : -Infinity;
    if (k.t < last - 1e-9) { if (last - k.t > OVERLAP_MAX) throw new Error(`${name}: this gesture starts ${(last - k.t).toFixed(2)} s before the previous one on the same joint ends (at ${last.toFixed(2)} s). Move one of them to a later word, or drop one`); k.t = last + 1e-3; }
    if (tr.length && Math.abs(k.t - tr[tr.length - 1].t) < 1e-9) tr.pop(); tr.push(k);
  }
}
const cur = (tracks, name, t, dflt) => sampleTrack(tracks[name], t) ?? dflt;
function curve(from, to, t, { ant = ANT, act = ACT, over = OVER, antK = 0.12, overK = 0.08 } = {}) {
  const d = to.map((x, i) => x - from[i]);
  if (Math.hypot(...d) <= 0.25) return [{ t, v: from, e: 'inOutSine' }, { t: t + ant + act, v: to }];
  return [{ t, v: from, e: 'inOutSine' }, { t: t + ant, v: add(from, d, -antK), e: 'outCubic' }, { t: t + ant + act, v: add(to, d, overK), e: 'inOutSine' }, { t: t + ant + act + over, v: to }];
}
export const gestureDuration = ANT + ACT + OVER;

// Arm gesture. side 'L' | 'R'. Returns the time the pose is reached.
export function armPose(tracks, id, side, name, t) {
  const p = poses.arm[name]; if (!p) throw new Error(`unknown arm pose "${name}"`);
  const sh = `${id}.j.shoulder${side}`, w = `${id}.ikwt.hand${side}`;
  push(tracks, sh, curve(cur(tracks, sh, t, [0, 0, 0]), mirror(p, side), t));
  const wf = cur(tracks, w, t, 0); if (wf > 0) push(tracks, w, [{ t, v: wf, e: 'inOutSine' }, { t: t + ANT + ACT, v: 0 }]);
  return t + ANT + ACT + OVER;
}
// Aim a hand at a WORLD point (pointing, grabbing, touching). The rigid arm points at it; the hand is on the point only when the point is one arm-length from the shoulder.
export function armReach(tracks, id, side, point, t) {
  const tg = `${id}.ikworld.hand${side}`, w = `${id}.ikwt.hand${side}`;
  push(tracks, tg, [{ t, v: point }]); push(tracks, w, [{ t, v: cur(tracks, w, t, 0), e: 'outCubic' }, { t: t + ANT + ACT, v: 1 }]);
  return t + ANT + ACT;
}
export function armRelease(tracks, id, side, t, dur = 0.3) { const w = `${id}.ikwt.hand${side}`; push(tracks, w, [{ t, v: cur(tracks, w, t, 1), e: 'inOutSine' }, { t: t + dur, v: 0 }]); }
export function bodyPose(tracks, id, name, t, dur = ANT + ACT) {
  const p = typeof name === 'string' ? poses.body[name] : name; if (!p) throw new Error(`unknown body pose "${name}"`);   // a pose object is a stance-merged pose from the compiler
  for (const j of ['chest', 'neck', 'hipL', 'hipR']) { const n = `${id}.j.${j}`; push(tracks, n, [{ t, v: cur(tracks, n, t, [0, 0, 0]), e: 'inOutCubic' }, { t: t + dur, v: p[j] || [0, 0, 0] }]); }
  const py = `${id}.pelvisY`; push(tracks, py, [{ t, v: cur(tracks, py, t, LEG), e: 'inOutCubic' }, { t: t + dur, v: p.pelvisY }]);
  return t + dur;
}
export function oscillate(tracks, name, axis, amp, hz, t, cycles) {
  const base = cur(tracks, name, t, [0, 0, 0]), keys = [{ t, v: base, e: 'inOutSine' }], n = Math.round(cycles * 2);
  for (let i = 1; i <= n; i++) { const v = [...base]; v[axis] += (i % 2 ? 1 : -1) * amp * (i === n ? 0 : 1); keys.push({ t: t + (i * 0.5) / hz, v, e: 'inOutSine' }); }
  push(tracks, name, keys); return t + (n * 0.5) / hz;
}
export function faceTo(tracks, id, expr, t, blend = 4 / FPS) { push(tracks, `${id}.face`, [{ t, expr, blend }]); }
export function turnTo(tracks, id, rotY, t, dur = 0.4) {
  const n = `${id}.rotY`, from = cur(tracks, n, t, 0), d = Math.atan2(Math.sin(rotY - from), Math.cos(rotY - from));
  push(tracks, n, [{ t, v: from, e: 'inOutCubic' }, { t: t + dur, v: from + d, e: 'hold' }]); return t + dur;
}
// Size change with squash and stretch (anticipation squash 5 %, stretch 8 % at peak speed, overshoot 3 %); the root is at the feet so they stay planted.
export function grow(tracks, id, toScale, t, dur) {
  const s = `${id}.scale`, q = `${id}.stretch`, from = cur(tracks, s, t, 1), a = 0.25;
  push(tracks, s, [{ t, v: from, e: 'inOutSine' }, { t: t + a, v: from * 0.97, e: 'inOutCubic' }, { t: t + a + dur, v: toScale * 1.03, e: 'inOutSine' }, { t: t + a + dur + 0.25, v: toScale }]);
  push(tracks, q, [{ t, v: 1, e: 'inOutSine' }, { t: t + a, v: 0.95, e: 'inOutSine' }, { t: t + a + dur * 0.5, v: 1.08, e: 'inOutSine' }, { t: t + a + dur + 0.15, v: 0.98, e: 'inOutSine' }, { t: t + a + dur + 0.35, v: 1 }]);
  return t + a + dur + 0.35;
}

// ---------------- walking: rigid legs as pendulums; each foot lands, stays exactly where it landed, and lifts a stride later ----------------
// d = distance the body has travelled along the path. A foot landing at F is planted while the body is within q/2 of F.
export function planWalk({ id, from, to, t0, speed = 1.4, u, run = false }) {
  const dx = to[0] - from[0], dz = to[1] - from[1], D = Math.hypot(dx, dz), L = LEG * u, qn = (run ? 2.3 : 1.9) * u;
  if (D < 1.2 * qn) throw new Error(`walk of ${D.toFixed(2)} m is shorter than ${(1.2 * qn).toFixed(2)} m: use a shuffle or a turn instead`);
  const n = run ? Math.max(2, Math.ceil(D / (1.05 * qn)) + 1) : Math.max(2, Math.round(D / qn) + 1), q = D / (n - 1), m = q / 2;   // a run never needs a stride longer than the leg
  if (m / L > 0.62) throw new Error(`stride too long for the leg: ${id} walks ${D.toFixed(2)} m with a ${q.toFixed(2)} m stride (leg ${L.toFixed(2)} m)`);
  const F = [], land = [], lift = [], prev = [];
  for (let j = 1; j <= n; j++) {
    F[j] = j < n ? j * q : D; land[j] = j < n ? F[j] - m : D; lift[j] = j === 1 ? 0 : j === 2 ? m : F[j - 2] + m; prev[j] = j <= 2 ? 0 : F[j - 2];
  }
  const ta = Math.min(0.4, D / speed / 3), T = D / speed + ta;
  return { id, run, from, to, t0, t1: t0 + T, D, dir: Math.atan2(dx, dz), q, m, n, F, land, lift, prev, ta, T, speed, u, L };
}
export function walkDist(w, t) {   // trapezoid velocity profile
  const x = Math.min(Math.max(t - w.t0, 0), w.T), { ta, T, speed: v } = w;
  if (x < ta) return (v * x * x) / (2 * ta);
  if (x > T - ta) { const r = T - x; return w.D - (v * r * r) / (2 * ta); }
  return (v * ta) / 2 + v * (x - ta);
}
const ss = g => g * g * (3 - 2 * g);
export function walkFrame(w, t) {
  const d = walkDist(w, t), { u, L, m } = w, feet = { R: { x: 0, planted: true, y: 0 }, L: { x: 0, planted: true, y: 0 } };
  for (let j = 1; j <= w.n; j++) {
    const f = j % 2 === 1 ? 'R' : 'L';
    if (d >= w.land[j] - 1e-12) { feet[f].x = w.F[j]; feet[f].planted = true; feet[f].y = 0; }
    else if (d > w.lift[j]) { const g = (d - w.lift[j]) / (w.land[j] - w.lift[j]); feet[f].x = w.prev[j] + (w.F[j] - w.prev[j]) * ss(g); feet[f].planted = false; feet[f].y = 0.32 * u * Math.sin(Math.PI * g); break; }
    else break;
  }
  const off = f => feet[f].x - d, stance = ['L', 'R'].filter(f => feet[f].planted).sort((a, b) => Math.abs(off(b)) - Math.abs(off(a)))[0] || 'R';
  const h = Math.sqrt(Math.max(0, L * L - off(stance) ** 2)), hip = {};   // pelvis height from the stance leg: its foot is on the ground exactly
  for (const f of ['L', 'R']) hip[f] = feet[f].planted ? Math.asin(Math.max(-1, Math.min(1, off(f) / L))) : Math.atan2(off(f), Math.max(0.2 * L, h - feet[f].y));
  const fwd = [Math.sin(w.dir), Math.cos(w.dir)], k = Math.min(1, d / m, (w.D - d) / m), arm = s => -0.9 * hip[s === 'L' ? 'R' : 'L'] * ss(Math.max(0, k));
  return { pos: [w.from[0] + fwd[0] * d, 0, w.from[1] + fwd[1] * d], rotY: w.dir, pelvisY: h, hip, arm: { L: arm('L'), R: arm('R') }, twist: 0.1 * (hip.L - hip.R) / Math.max(0.3, m / L), feet, d };
}
