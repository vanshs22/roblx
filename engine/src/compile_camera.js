import { makeBoxes } from './boxes.js'; import { solveShot, writeCamera } from './camera.js';
// Place-only shots (a lamp, a house, a door) get the nearest people added as subjects, so the viewer sees who is there and how big the place is.
// Tried first; if the solver cannot frame them cleanly the shot is restored to what the script asked for. intent.anchor === false opts out; intent.insert marks a short cutaway.
function anchorPlaces(tl, worldSets) {
  const A = makeBoxes(tl, worldSets, false), undo = [];
  for (const s of tl.shots) {
    const I = s.intent, bx = A.at((s.f0 + s.f1) >> 1);
    if (I.anchor === false || I.insert || I.subjects.some(id => !bx[id]) || !I.subjects.every(id => bx[id].landmark)) continue;
    const mid = id => { const m = bx[id].full; return [(m.min.x + m.max.x) / 2, (m.min.z + m.max.z) / 2]; }, ctr = I.subjects.map(mid).reduce((a, p) => [a[0] + p[0] / I.subjects.length, a[1] + p[1] / I.subjects.length], [0, 0]);
    const near = Object.keys(bx).filter(id => !bx[id].landmark).map(id => [id, Math.hypot(mid(id)[0] - ctr[0], mid(id)[1] - ctr[1])]).filter(([, d]) => d <= 16).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([id]) => id);
    if (!near.length) continue;
    undo.push({ s, subjects: I.subjects, hide: s.hide, anchored: near }); I.subjects = [...I.subjects, ...near]; I.anchored = near; s.hide = (s.hide || []).filter(id => !near.includes(id));
  }
  return undo;
}
// tl.shots = [{id, f0, f1, intent, world}]. setFor(shot) -> {lanes, colliders} (or a fixed object). Writes cam tracks into tl; returns per-shot results.
export function compileCameras(tl, setFor = {}, worldSets = {}) {
  const undo = new Map(anchorPlaces(tl, worldSets).map(u => [u.s, u])); let B = makeBoxes(tl, worldSets, true); const out = []; tl.tracks['cam.pos'] = []; tl.tracks['cam.target'] = []; tl.tracks['cam.fov'] = [];
  const solve = s => { const frames = []; for (let f = s.f0; f <= s.f1; f++) frames.push(f); const set = typeof setFor === 'function' ? setFor(s) : setFor; return solveShot(s.intent, { fps: tl.fps, frames, boxesAt: B.at, lanes: set.lanes, colliders: set.colliders }); };
  for (const s of tl.shots) {
    let r = solve(s);
    if (!r.ok && undo.has(s)) { const u = undo.get(s); if (process.env.DBG_ANCHOR) console.error('anchor failed', s.id, s.intent.subjects.join('+'), (r.failed || []).join(' // ').slice(0, 220)); s.intent.subjects = u.subjects; delete s.intent.anchored; s.hide = u.hide; B = makeBoxes(tl, worldSets, true); r = solve(s); }   // anchoring failed: back to the place alone
    out.push({ id: s.id, ...r }); if (r.ok) writeCamera(tl, r, tl.fps);
  }
  return out;
}
