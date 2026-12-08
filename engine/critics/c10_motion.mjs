// C10 motion critic: body mechanics on the compiled timeline, every frame, through the real rig FK (rig.js; sampleCharacter has no foot positions,
// so planted-foot world positions are read from the rig's sole parts after apply()). No browser, no render. Every finding is a warning unless the
// caller passes strict (build_story --strict-motion). Old stories without walks or contacts are skipped and noted in metrics.skipped.
//   FOOT_SLIDE  a planted foot (walk stance foot, or sole within 5 cm of the ground and no jump lift) moves more than 2 cm in xz between frames
//   GAIT_PACE   a walk/run covers D in T: (D / T) / gait speed of that rig must be within 0.8..2.2
//   CONTACT     a contact (tl.contacts: knock, grip, rattle, pickup) is reached over at least 0.15 s and the hand stays within 0.15 m of the
//               attach point (the IK world target the compiler moves with the object) for the whole hold (IK weight >= 0.99)
import * as THREE from 'three';
import { buildCharacter } from '../src/rig.js'; import { sampleCharacter, sampleTrack } from '../src/timeline.js'; import { planWalk, walkFrame } from '../src/anim.js'; import { studM } from '../src/units.js';
const SLIDE = 0.02, EPS = 0.05, PACE = [0.8, 2.2], CAD = { walk: 2.0, run: 3.0 }, HAND = 0.15, REACH = 0.15, V = new THREE.Vector3();
// Gait speed of a rig = FK-measured step length of a straight 10 m walk (median spacing of footfalls) x a natural cadence (2 steps/s walking,
// 3 steps/s running: "pace 1"). Measured: a 1.4 m character steps 0.53 m walking (1.05 m/s) and 0.63 m running (1.88 m/s); it scales with height.
export function gaitSpeed(spec, run = false) {
  const c = buildCharacter({ ...spec, id: 'g' }), w = planWalk({ id: 'g', from: [0, 0], to: [0, 10], t0: 0, u: studM(spec.height_m), run }), tl = { tracks: {}, characters: { g: spec }, walks: [w] }, falls = [], was = {};
  for (let t = 0; t <= w.t1; t += 1 / 60) { const f = walkFrame(w, t); c.apply(sampleCharacter(tl, 'g', t, { idle: false })); for (const s of ['L', 'R']) { if (f.feet[s].planted && !was[s]) falls.push(c.sockets['foot' + s].getWorldPosition(V).z); was[s] = f.feet[s].planted; } }
  const d = falls.sort((a, b) => a - b).slice(1).map((z, i) => z - falls[i]).filter(x => x > 0.05).sort((a, b) => a - b);
  return d[d.length >> 1] * CAD[run ? 'run' : 'walk'];
}
export function c10(tl, G = {}, opts = {}) {
  const errors = [], warns = [], m = { skipped: [] }, W = (rule, msg, x = {}) => (opts.strict ? errors : warns).push({ rule, msg, ...x });
  const fps = tl.fps || 30, nF = Math.round((tl.duration || 0) * fps), T = tl.tracks || {}, ch = tl.characters || {}, rigs = {}, rig = id => (rigs[id] ||= buildCharacter({ ...ch[id], id }));
  const placed = st => st.pos[0] > -1000, at = (id, f) => { const st = sampleCharacter(tl, id, f / fps); rig(id).apply(st); return st; }, wp = o => o.getWorldPosition(V).toArray();
  // FOOT_SLIDE
  m.slide = {}; for (const id of Object.keys(ch)) {
    const c = rig(id); c.apply({ pos: [0, 0, 0], rotY: 0, scale: 1 }); const y0 = wp(c.sockets.footL)[1], prev = {}; let ep = null, n = 0, worst = { cm: 0 };
    const close = () => { if (ep) { n++; W('FOOT_SLIDE', `${id}'s planted foot slides ${(ep.max * 100).toFixed(1)} cm in one frame (${ep.n} frames from ${ep.t.toFixed(2)} s; max 2 cm): walk the move, or plant the feet before turning`, { who: id, t: +ep.t.toFixed(2), cm: +(ep.max * 100).toFixed(1) }); } ep = null; };
    for (let f = 0; f <= nF; f++) {
      const t = f / fps, st = at(id, f); if (!placed(st)) { prev.L = prev.R = null; close(); continue; }
      const lift = sampleTrack(T[`${id}.lift`], t) ?? 0, w = (tl.walks || []).find(x => x.id === id && t >= x.t0 - 1e-9 && t <= x.t1 + 1e-9), wf = w && walkFrame(w, t); let slip = 0;
      for (const s of ['L', 'R']) { const p = wp(c.sockets['foot' + s]), planted = lift < 1e-3 && (wf ? wf.feet[s].planted : p[1] - (st.pos[1] - lift) - y0 * st.scale < EPS);
        const d = planted && prev[s] ? Math.hypot(p[0] - prev[s][0], p[2] - prev[s][2]) : 0; if (d > SLIDE && d < 0.5) slip = Math.max(slip, d);   // over 0.5 m in a frame is a cut or teleport (C0)
        prev[s] = planted ? p : null; }
      if (slip) { ep ||= { t, n: 0, max: 0 }; ep.n++; ep.max = Math.max(ep.max, slip); if (slip * 100 > worst.cm) worst = { t: +t.toFixed(2), cm: +(slip * 100).toFixed(1) }; } else close();
    }
    close(); m.slide[id] = { episodes: n, worst };
  }
  // GAIT_PACE
  const gait = {}, gs = (id, run) => (gait[id + (run ? ':run' : ':walk')] ??= +gaitSpeed(ch[id], run).toFixed(2)); m.pace = [];
  if (!(tl.walks || []).length) m.skipped.push('GAIT_PACE: no walks');
  for (const w of tl.walks || []) { const g = gs(w.id, w.run), r = +(w.D / (w.t1 - w.t0) / g).toFixed(2); m.pace.push(r);
    if (r < PACE[0] || r > PACE[1]) W('GAIT_PACE', `${w.id} ${w.run ? 'runs' : 'walks'} ${w.D.toFixed(1)} m in ${(w.t1 - w.t0).toFixed(2)} s from ${w.t0.toFixed(2)} s: ${r}x the rig's gait (${g} m/s; want ${PACE[0]} to ${PACE[1]}): change the speed or the distance`, { who: w.id, t: +w.t0.toFixed(2), ratio: r }); }
  m.gait = gait;
  // CONTACT
  if (!tl.contacts) m.skipped.push('CONTACT: no contacts in this timeline'); m.contact = { n: (tl.contacts || []).length, worst_m: 0 }; const seen = new Set();
  for (const k of tl.contacts || []) { const id = k.who, f0 = Math.round(k.t * fps), wt = (h, f) => sampleTrack(T[`${id}.ikwt.${h}`], f / fps) ?? 0;
    const h = k.hand || ['handL', 'handR'].reduce((a, b) => (wt(b, f0) > wt(a, f0) ? b : a)), miss = (f, pt) => { const st = at(id, f), tg = pt || st.ik[h]?.target; return tg ? wp(rig(id).sockets[h]).reduce((a, x, i) => a + (x - tg[i]) ** 2, 0) ** 0.5 : Infinity; };
    let a = f0, b = f0; while (a > 0 && wt(h, a - 1) >= 0.99) a--; while (b < nF && wt(h, b + 1) >= 0.99) b++;
    let lo = a; while (lo > 0 && wt(h, lo) > 0.01) lo--; const key = `${id}${h}${a}`;
    if (!seen.has(key)) { seen.add(key); const dur = (a - lo) / fps; if (wt(h, f0) >= 0.99 && wt(h, lo) <= 0.01 && dur < REACH) W('CONTACT', `${id}'s ${h} reaches the ${k.kind} point in ${dur.toFixed(2)} s at ${(a / fps).toFixed(2)} s (min ${REACH} s): the hand teleports`, { who: id, t: +(a / fps).toFixed(2), reach_s: +dur.toFixed(2) }); }
    let worst = k.point ? miss(f0, k.point) : 0; if (wt(h, f0) >= 0.99) for (let f = a; f <= b; f++) worst = Math.max(worst, miss(f)); else worst = Math.max(worst, miss(f0));
    m.contact.worst_m = Math.max(m.contact.worst_m, +worst.toFixed(3));
    if (worst > HAND) W('CONTACT', `${id}'s ${h} is ${worst === Infinity ? 'not aimed at' : worst.toFixed(2) + ' m from'} the ${k.kind} point during the hold at ${k.t.toFixed(2)} s (max ${HAND} m)`, { who: id, t: +k.t.toFixed(2), miss_m: worst === Infinity ? null : +worst.toFixed(3) }); }
  return { ok: !errors.length, errors, warns, metrics: m };
}
