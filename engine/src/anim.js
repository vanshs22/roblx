// Director-side animation helpers: they write keys into a tracks object (the same format timeline.js samples).
// Gestures are curves: anticipation -> action (ease-out) -> overshoot -> settle -> hold. Walk is a foot-planted gait solved with IK.
import poses from '../anim/poses.json' with { type: 'json' };
import { sampleTrack } from './timeline.js';

export const POSES = poses;
const FPS = 30, ANT = 4 / FPS, ACT = 8 / FPS, OVER = 3 / FPS;
const mirror = (v, side) => (side === 'R' ? [v[0], -v[1], -v[2]] : v);
const add = (a, b, k = 1) => a.map((x, i) => x + k * b[i]);

function push(tracks, name, keys) {
  const tr = (tracks[name] ||= []);
  for (const k of keys) { if (tr.length && k.t < tr[tr.length - 1].t - 1e-9) throw new Error(`${name}: key at ${k.t} is before last key ${tr[tr.length - 1].t}; add gestures in time order`); if (tr.length && Math.abs(k.t - tr[tr.length - 1].t) < 1e-9) tr.pop(); tr.push(k); }
}
const cur = (tracks, name, t, dflt) => sampleTrack(tracks[name], t) ?? dflt;

// angle track from -> to with anticipation and overshoot; returns keys ending at t + total
function curve(from, to, t, { ant = ANT, act = ACT, over = OVER, antK = 0.12, overK = 0.08 } = {}) {
  const d = to.map((x, i) => x - from[i]), big = Math.hypot(...d) > 0.25;
  if (!big) return [{ t, v: from, e: 'inOutSine' }, { t: t + ant + act, v: to }];
  return [
    { t, v: from, e: 'inOutSine' },
    { t: t + ant, v: add(from, d, -antK), e: 'outCubic' },
    { t: t + ant + act, v: add(to, d, overK), e: 'inOutSine' },
    { t: t + ant + act + over, v: to },
  ];
}
export const gestureDuration = ANT + ACT + OVER;

// Arm gesture. side 'L' | 'R'. Returns the time the pose is reached.
export function armPose(tracks, id, side, name, t) {
  const p = poses.arm[name]; if (!p) throw new Error(`unknown arm pose "${name}"`);
  const sh = `${id}.j.shoulder${side}`, el = `${id}.j.elbow${side}`, w = `${id}.ikwt.hand${side}`, tg = `${id}.ik.hand${side}`, pl = `${id}.ikpole.hand${side}`;
  const wFrom = cur(tracks, w, t, 0);
  if (p.fk) {
    push(tracks, sh, curve(cur(tracks, sh, t, [0, 0, 0]), mirror(p.fk.sh, side), t));
    push(tracks, el, curve(cur(tracks, el, t, [0, 0, 0]), mirror(p.fk.el, side), t, { antK: 0 }));
    if (wFrom > 0) push(tracks, w, [{ t, v: wFrom, e: 'inOutSine' }, { t: t + ANT + ACT, v: 0 }]);
  } else {
    const tgt = mirror([p.ik.t[0], p.ik.t[1], p.ik.t[2]].map((x, i) => (i === 0 ? x : x)), 'L'); if (side === 'R') tgt[0] = -tgt[0];
    const pole = [...p.ik.pole]; if (side === 'R') pole[0] = -pole[0];
    push(tracks, tg, [{ t, v: cur(tracks, tg, t, tgt), e: 'inOutSine' }, { t: t + ANT + ACT, v: tgt }]);
    push(tracks, pl, [{ t, v: pole }]);
    push(tracks, w, [{ t, v: wFrom, e: 'outCubic' }, { t: t + ANT + ACT, v: 1 }]);
  }
  return t + ANT + ACT + OVER;
}
// Reach a WORLD point (metres) with a hand: pointing, grabbing, touching. Keys carry the point in world space.
export function armReach(tracks, id, side, point, t, pole = [side === 'L' ? 1 : -1, -0.3, -0.5]) {
  const tg = `${id}.ikworld.hand${side}`, w = `${id}.ikwt.hand${side}`;
  push(tracks, tg, [{ t, v: point }]); push(tracks, `${id}.ikpole.hand${side}`, [{ t, v: pole }]);
  push(tracks, w, [{ t, v: cur(tracks, w, t, 0), e: 'outCubic' }, { t: t + ANT + ACT, v: 1 }]);
  return t + ANT + ACT;
}
export function armRelease(tracks, id, side, t, dur = 0.3) { const w = `${id}.ikwt.hand${side}`; push(tracks, w, [{ t, v: cur(tracks, w, t, 1), e: 'inOutSine' }, { t: t + dur, v: 0 }]); }

// Body pose (chest, neck, hips, knees, pelvisY)
export function bodyPose(tracks, id, name, t, dur = ANT + ACT) {
  const p = poses.body[name]; if (!p) throw new Error(`unknown body pose "${name}"`);
  for (const j of ['chest', 'neck', 'hipL', 'hipR', 'kneeL', 'kneeR']) {
    const n = `${id}.j.${j}`, to = p[j] || [0, 0, 0], from = cur(tracks, n, t, [0, 0, 0]);
    push(tracks, n, [{ t, v: from, e: 'inOutCubic' }, { t: t + dur, v: to }]);
  }
  const py = `${id}.pelvisY`; push(tracks, py, [{ t, v: cur(tracks, py, t, 2), e: 'inOutCubic' }, { t: t + dur, v: p.pelvisY }]);
  return t + dur;
}
// Oscillate a joint about its current value (wave, shake head, shiver). axis 0|1|2, amp radians, hz, cycles.
export function oscillate(tracks, name, axis, amp, hz, t, cycles) {
  const base = cur(tracks, name, t, [0, 0, 0]), keys = [{ t, v: base, e: 'inOutSine' }], n = Math.round(cycles * 2);
  for (let i = 1; i <= n; i++) { const v = [...base]; v[axis] += (i % 2 ? 1 : -1) * amp * (i === n ? 0 : 1); keys.push({ t: t + (i * 0.5) / hz, v, e: 'inOutSine' }); }
  push(tracks, name, keys); return t + (n * 0.5) / hz;
}
export function faceTo(tracks, id, expr, t, blend = 4 / FPS) { push(tracks, `${id}.face`, [{ t, expr, blend }]); }
export function turnTo(tracks, id, rotY, t, dur = 0.4) {
  const n = `${id}.rotY`, from = cur(tracks, n, t, 0), d = Math.atan2(Math.sin(rotY - from), Math.cos(rotY - from));   // shortest way round
  push(tracks, n, [{ t, v: from, e: 'inOutCubic' }, { t: t + dur, v: from + d }]); return t + dur;
}

// Size change with squash and stretch: anticipation squash 5 %, stretch 8 % at peak speed, overshoot 3 %, feet stay planted (root is at the feet).
export function grow(tracks, id, toScale, t, dur) {
  const s = `${id}.scale`, q = `${id}.stretch`, from = cur(tracks, s, t, 1), a = 0.25;
  push(tracks, s, [{ t, v: from, e: 'inOutSine' }, { t: t + a, v: from * 0.97, e: 'inOutCubic' }, { t: t + a + dur, v: toScale * 1.03, e: 'inOutSine' }, { t: t + a + dur + 0.25, v: toScale }]);
  push(tracks, q, [{ t, v: 1, e: 'inOutSine' }, { t: t + a, v: 0.95, e: 'inOutSine' }, { t: t + a + dur * 0.5, v: 1.08, e: 'inOutSine' }, { t: t + a + dur + 0.15, v: 0.98, e: 'inOutSine' }, { t: t + a + dur + 0.35, v: 1 }]);
  return t + a + dur + 0.35;
}

// ---------------- walking: planted feet, two-bone IK on the legs ----------------
// Gait in path distance d (metres). s = nominal step length, m = 0.55 s the reach offset of a foot at touchdown/lift.
export function planWalk({ id, from, to, t0, speed = 1.3, u }) {
  const dx = to[0] - from[0], dz = to[1] - from[1], D = Math.hypot(dx, dz), s = 1.3 * u, m = 0.55 * s;
  if (D < 2 * m) throw new Error(`walk of ${D.toFixed(2)} m is shorter than ${(2 * m).toFixed(2)} m: use a shuffle or a turn instead`);
  const k = D - 2 * m < 0.5 * s ? 0 : Math.round((D - 2 * m) / s), n = k + 2, P = [];
  const step = k ? (D - 2 * m) / k : 0;
  for (let j = 0; j < n - 1; j++) P.push(k ? 2 * m + j * step : D);   // plant positions; the last two feet end at D
  P.push(D);
  const land = P.map((p, j) => (j === n - 1 ? D : p - m)), lift = P.map((_, j) => (j === 0 ? 0 : j === 1 ? m : P[j - 2] + m));
  const ta = Math.min(0.4, D / speed / 3), T = D / speed + ta;   // trapezoid: ramp up/down over ta
  return { id, from, to, t0, t1: t0 + T, D, dir: Math.atan2(dx, dz), s, m, P, land, lift, ta, T, speed, u };
}
export function walkDist(w, t) {   // distance along the path at time t (trapezoid velocity profile)
  const x = Math.min(Math.max(t - w.t0, 0), w.T), { ta, T, speed: v } = w;
  if (x < ta) return (v * x * x) / (2 * ta);
  if (x > T - ta) { const r = T - x; return w.D - (v * r * r) / (2 * ta); }
  return (v * ta) / 2 + v * (x - ta);
}
const ss = g => g * g * (3 - 2 * g);
export function walkFrame(w, t) {
  const d = walkDist(w, t), { u, m, P, land, lift } = w, last = P.length - 1;
  const fwd = [Math.sin(w.dir), Math.cos(w.dir)], left = [Math.cos(w.dir), -Math.sin(w.dir)];
  const foot = { L: { x: 0, planted: true, lift: 0 }, R: { x: 0, planted: true, lift: 0 } };   // x = world distance along the path
  for (let j = 0; j <= last; j++) {
    const f = j % 2 === 0 ? 'R' : 'L', prev = j >= 2 ? P[j - 2] : 0;
    if (d >= land[j]) { foot[f].x = P[j]; foot[f].planted = true; }
    else if (d > lift[j]) { const g = (d - lift[j]) / (land[j] - lift[j]); foot[f].x = prev + (P[j] - prev) * ss(g); foot[f].planted = false; foot[f].lift = 0.4 * u * Math.sin(Math.PI * g); break; }
    else break;
  }
  const out = {};
  for (const f of ['L', 'R']) {
    const lat = (f === 'L' ? 0.5 : -0.5) * u, X = foot[f].x;
    out[f] = { target: [w.from[0] + fwd[0] * X + left[0] * lat, foot[f].lift, w.from[1] + fwd[1] * X + left[1] * lat], planted: foot[f].planted, offset: X - d };
  }
  const ramp = Math.min(1, d / m, (w.D - d) / m);
  // hip height from the legs: nearly straight (1.93 u), so the pelvis rises over the planted foot and falls as the feet spread
  const reach = o => Math.sqrt(Math.max(0, (1.93 * u) ** 2 - o.offset ** 2 - (0.5 * u) ** 2 * 0));
  const pelvisY = 2 * u + ss(ramp) * (Math.min(reach(out.L), reach(out.R)) - 2 * u);
  const swing = side => -0.5 * Math.max(-1, Math.min(1, out[side === 'L' ? 'R' : 'L'].offset / m)) * ss(ramp);
  return { pos: [w.from[0] + fwd[0] * d, 0, w.from[1] + fwd[1] * d], rotY: w.dir, pelvisY, feet: out, armSwing: { L: swing('L'), R: swing('R') }, d };
}
