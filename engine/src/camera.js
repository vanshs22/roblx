// Camera solver (plan section 8). Pure geometry: boxes in, per-frame camera poses out. No roll channel exists: the camera is always
// built with lookAt and world-up. Frame is 9:16 portrait; NDC x,y in [-1,1].
//
// Intent: { subjects:[id], size:'face'|'medium'|'full'|'wide'|'landmark', angle:'eye'|'low'|'high', move?:{kind,amount,...},
//           side?:+1|-1, back?:bool, lens?:mm, foreground?:[id], band?:bool, bias?:{x} }
// ctx:    { fps, frames:[f0..f1], boxesAt(f)-> {id:{full,head?,upper?,facing?:[x,z]}}, lanes?, colliders?, pitchLimits? }
export const ASPECT = 9 / 16;
export const SAFE = { x: 0.88, top: 0.84, bottom: -0.88 };           // 6 % side margins, 8 % top margin
export const BAND = [0.62, 0.76];                                    // caption band, fraction of frame height from the top
export const WIDE_SPAN_M = 5.5;
export const LENS = { face: 50, medium: 40, full: 35, wide: 28, landmark: 28 };
export const faceLimit = (intent, id) => (intent.anchored?.includes(id) ? 180 : intent.profile ? 100 : id === intent.subjects[0] ? 60 : 95);
export const SIZE_TARGET = { face: 0.26, medium: 0.62, full: 0.70, wide: 0.80, landmark: 0.74 };   // face: head height; medium/full: required box height; wide/landmark: union width fraction of frame
export const vfovOf = mm => (2 * Math.atan(18 / mm) * 180) / Math.PI;          // 36 mm sensor height in portrait
const D2R = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a, b, k) => a.map ? a.map((x, i) => x + (b[i] - x) * k) : a + (b - a) * k;
export const smoother = t => { t = clamp(t, 0, 1); return t * t * t * (t * (6 * t - 15) + 10); };   // quintic: C2 continuous at both ends

export function camFrame(pos, target, fov) {
  const f = norm(sub(target, pos)); let r = cross(f, [0, 1, 0]); if (Math.hypot(...r) < 1e-6) r = [1, 0, 0]; r = norm(r);
  const u = cross(r, f), tanV = Math.tan((fov * D2R) / 2); return { pos, f, r, u, tanV, tanH: tanV * ASPECT, fov };
}
export const proj = (c, p) => { const d = sub(p, c.pos), z = dot(d, c.f); return [dot(d, c.r) / (z * c.tanH), dot(d, c.u) / (z * c.tanV), z]; };
export const corners = b => { const o = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) o.push([x, y, z]); return o; };
export function screenBox(c, pts) {
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9, zmin = 1e9;
  for (const p of pts) { const [x, y, z] = proj(c, p); zmin = Math.min(zmin, z); if (z <= 0.05) continue; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0, x1, y0, y1, zmin, valid: zmin > 0.05 };
}

// What must be inside the safe area for one subject at a given size (rest may be cropped by the frame's bottom edge)
export function requiredBox(entry, size) {
  if (size === 'face') return entry.head; if (size === 'medium') return entry.upper || entry.full; return entry.full;
}
const cr = (p0, p1, p2, p3, t) => p1.map((_, i) => 0.5 * (2 * p1[i] + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t ** 3));   // Catmull-Rom: C1 through the knots
const sampleFrames = fr => fr.filter((f, i) => fr.length <= 150 || i % 2 === 0 || i === fr.length - 1);

// ---------- core: fit camera for a fixed horizontal direction, camera height and lens
function fitPose({ pts, headPts, A0, h, yc, fov, size, bias = 0, span = 0 }) {
  const tanV = Math.tan((fov * D2R) / 2), A = [...A0];
  const placeAt = d => ({ pos: [A[0] + h[0] * d, yc, A[2] + h[1] * d] });
  let d = 6;
  for (let it = 0; it < 14; it++) {
    const mk = dd => camFrame(placeAt(dd).pos, A, fov);
    const sizeAt = dd => { const sb = screenBox(mk(dd), pts), hb = size === 'face' ? screenBox(mk(dd), headPts) : sb; return { w: (sb.x1 - sb.x0) / 2, hh: (hb.y1 - hb.y0) / 2, sb, valid: sb.valid }; };
    const target = SIZE_TARGET[size], measure = o => (size === 'wide' || size === 'landmark' ? o.w : o.hh);
    // bisect for the distance where the measure equals the target; and for the distance where everything fits the safe size
    const solveFor = (fn) => { let lo = 0.3, hi = 600; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, o = sizeAt(m); if (!o.valid || fn(o)) lo = m; else hi = m; } return hi; };
    const dT = solveFor(o => measure(o) > target), dF = solveFor(o => o.w > SAFE.x - 0.05 || o.sb.y1 - o.sb.y0 > (SAFE.top - SAFE.bottom) - 0.06);
    d = Math.max(dT, dF);
    if (size === 'wide') d = Math.max(d, span / (2 * tanV * ASPECT));   // a wide shows at least this much ground across the frame, even for one subject (else it is a medium)
    const sb = screenBox(mk(d), pts);
    // desired placement: horizontally centred (plus bias); vertically: top of the required box at the top margin (face: eyes at ~38 %)
    const wantTop = size === 'face' ? 0.30 : size === 'wide' || size === 'landmark' ? null : 0.78;
    const hb = size === 'face' ? screenBox(mk(d), headPts) : sb;
    const dx = bias - (sb.x0 + sb.x1) / 2, dy = wantTop === null ? -0.06 - (hb.y1 + hb.y0) / 2 : size === 'face' ? wantTop - (hb.y1 + hb.y0) / 2 : wantTop - hb.y1;
    if (Math.abs(dx) < 0.004 && Math.abs(dy) < 0.004) break;
    const c = mk(d), depth = (sb.zmin + (sb.zmin * 1.0)) / 1;
    const zc = dot(sub(A, c.pos), c.f);
    A[0] -= c.r[0] * dx * zc * c.tanH; A[2] -= c.r[2] * dx * zc * c.tanH; A[1] -= dy * zc * tanV;
  }
  const pos = placeAt(d).pos, cf = camFrame(pos, A, fov);
  return { pos, target: [...A], fov, d, sb: screenBox(cf, pts) };
}

const faceAngleDeg = (facing, headC, camPos) => { const v = norm([camPos[0] - headC[0], 0, camPos[2] - headC[2]]); return (Math.acos(clamp(facing[0] * v[0] + facing[1] * v[2], -1, 1)) * 180) / Math.PI; };

function segBoxHit(a, b, mn, mx) {   // segment a->b against AABB (slab test)
  let t0 = 0, t1 = 1;
  for (let i = 0; i < 3; i++) { const d = b[i] - a[i]; if (Math.abs(d) < 1e-9) { if (a[i] < mn[i] || a[i] > mx[i]) return false; } else { let ta = (mn[i] - a[i]) / d, tb = (mx[i] - a[i]) / d; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return false; } }
  return true;
}
export function occluded(ctx, camPos, headC, skipId, boxes) {
  for (const c of ctx.colliders || []) { if (c.id === 'wall_back' || c.id === skipId) continue; if (headC[0] > c.x0 - 0.1 && headC[0] < c.x1 + 0.1 && headC[2] > c.z0 - 0.1 && headC[2] < c.z1 + 0.1) continue;   // the piece the subject sits on or leans on does not hide them
    if (segBoxHit(camPos, headC, [c.x0, 0, c.z0], [c.x1, c.h, c.z1])) return c.id; }
  // lamp landmarks are framing boxes only: the thin 'lamp' collider already blocks
  for (const [id, e] of Object.entries(boxes)) { if (id === skipId || !e.full || e.noblock || /^lamp\d+$/.test(id)) continue; const b = e.full; if (segBoxHit(camPos, headC, [b.min.x, b.min.y, b.min.z], [b.max.x, b.max.y, b.max.z])) return id; }
  return null;
}
// Fraction of a character's body (head, shoulders, chest, waist, knees) not blocked by set pieces, from a camera position
export function bodyClear(ctx, camPos, e, id, size) {   // size 'face' / 'medium' (a deliberate crop) only needs the head and chest in the clear, not the legs behind a desk
  const b = e.full, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, h = b.max.y - b.min.y, pts = [];
  for (const f of size === 'face' ? [0.95, 0.88] : size === 'medium' ? [0.92, 0.8, 0.65] : [0.92, 0.75, 0.55, 0.35, 0.15]) for (const dx of [-0.25, 0.25]) pts.push([cx + dx * (b.max.x - b.min.x), b.min.y + h * f, cz]);
  let clear = 0; const by = {}; for (const p of pts) { const o = occluded({ colliders: ctx.colliders }, camPos, p, id, {}); if (!o) clear++; else by[o] = (by[o] || 0) + 1; }
  bodyClear.by = Object.keys(by).sort((a, b) => by[b] - by[a])[0]; return clear / pts.length;
}
export const insideGeometry = (ctx, p, pad = 0.25) => (ctx.colliders || []).find(c => p[0] > c.x0 - pad && p[0] < c.x1 + pad && p[2] > c.z0 - pad && p[2] < c.z1 + pad && p[1] < c.h + pad) || null;
const inLane = (ctx, p) => !ctx.lanes || !ctx.lanes.length || ctx.lanes.some(l => p[0] >= l.box[0] && p[0] <= l.box[2] && p[2] >= l.box[1] && p[2] <= l.box[3] && p[1] >= l.y[0] - 0.01 && p[1] <= l.y[1] + 0.01);

// Fraction of character `id`'s screen box covered by nearer characters' boxes (0..1); a sliver peeking out is a glitch
export function overlapFraction(c, boxes, id) {
  const me = screenBox(c, corners(boxes[id].full)); if (!me.valid) return 0;
  const area = (me.x1 - me.x0) * (me.y1 - me.y0), depth = o => { const b = boxes[o].full; return proj(c, [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2])[2]; }, dm = depth(id);
  let cov = 0; for (const o of Object.keys(boxes)) { if (o === id || boxes[o].landmark || depth(o) >= dm) continue; const b = screenBox(c, corners(boxes[o].full)); if (!b.valid) continue;
    const sh = (b.x1 - b.x0) * 0.15, w = Math.min(me.x1, b.x1 - sh) - Math.max(me.x0, b.x0 + sh), h = Math.min(me.y1, b.y1) - Math.max(me.y0, b.y0); if (w > 0 && h > 0) cov = Math.max(cov, (w * h) / area); }
  return cov;
}
// A bystander is whole (inside the safe area) or fully out of frame; anything between is an error. Returns the first offender.
export function partlyIn(c, boxes, skip) {
  for (const [id, e] of Object.entries(boxes)) {
    if (skip.has(id) || e.landmark) continue; const sb = screenBox(c, corners(e.full)); if (!sb.valid) { if (sb.zmin < -1) continue; }
    const ix0 = Math.max(sb.x0, -1), ix1 = Math.min(sb.x1, 1), iy0 = Math.max(sb.y0, -1), iy1 = Math.min(sb.y1, 1); if (!(ix1 > ix0 && iy1 > iy0) || !sb.valid) continue;
    const area = ((ix1 - ix0) * (iy1 - iy0)) / Math.max(1e-9, (sb.x1 - sb.x0) * (sb.y1 - sb.y0)), whole = sb.x0 >= -SAFE.x && sb.x1 <= SAFE.x && sb.y0 >= SAFE.bottom && sb.y1 <= SAFE.top;
    if (!whole && area > 0.002) return id;
    const ov = overlapFraction(c, boxes, id); if (ov > 0.05 && ov < 0.9) return id;   // half-hidden behind someone: show them or lose them
  }
  return null;
}
// ---------- the solver
const by0 = r => !!r.bystander;
export function solveShot(intent, ctx) {
  let cur = intent, extra = [];
  for (let round = 0; round < 4; round++) {
    let r = solveOnce(cur, ctx);
    if (!r.ok && cur.size === 'wide' && !by0(r)) for (const span of [4.5, 0]) { const r2 = solveOnce({ ...cur, span }, ctx); if (r2.ok) { r2.notes.push(`wide: the room is too tight for a ${WIDE_SPAN_M} m span; framed at ${span || 'its natural'} m`); r = r2; break; } }
    if (r.ok) { if (extra.length) r.notes.push(`added ${extra.join(', ')} to the frame because they would otherwise be partly visible`); r.subjects = cur.subjects; return r; }
    const by = r.bystander; if (!by || cur.subjects.includes(by)) return r;
    extra.push(by); cur = { ...cur, subjects: [...cur.subjects, by], size: cur.size === 'face' || cur.size === 'medium' ? 'wide' : cur.size };
  }
  return { ok: false, failed: ['could not keep every character whole'], notes: [] };
}
function solveOnce(intent, ctx) {
  const notes = [], bys = {}, fr = ctx.frames, S = sampleFrames(fr), all = S.map(f => ctx.boxesAt(f)), subj = intent.subjects, fg = new Set(intent.foreground || []);
  const first = all[0]; for (const id of subj) if (!first[id]) throw new Error(`shot subject "${id}" does not exist`);
  const size = intent.size || 'medium', move = intent.move || { kind: 'static' };
  const pts = [], headPts = [];
  for (const boxes of all) for (const id of subj) { const e = boxes[id]; pts.push(...corners(requiredBox(e, size))); if (e.head) headPts.push(...corners(e.head)); }
  // aim at the centre of the union of required points
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (const p of pts) for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], p[i]); mx[i] = Math.max(mx[i], p[i]); }
  const A0 = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], prim = first[subj[0]];
  let fx = 0, fz = 0; for (const b of all) { const f = b[subj[0]].facing || [0, 1]; fx += f[0]; fz += f[1]; }
  const facing = Math.hypot(fx, fz) > 1e-6 ? norm([fx, 0, fz]).filter((_, i) => i !== 1) : prim.facing || [0, 1];   // mean facing over the shot
  const eyeY = prim.head ? (prim.head.min.y + prim.head.max.y) / 2 : A0[1], topY = mx[1];
  const lenses = intent.lens ? [intent.lens] : [LENS[size], ...[28, 24].filter(l => l < LENS[size]), ...(size === 'face' || size === 'medium' ? [50, 70, 85].filter(l => l > LENS[size]) : [])]   // a longer lens backs the camera off when the set is cramped (a counter or desk between lens and face);
  const base = Math.atan2(facing[0], facing[1]);
  const offsets = [25, -25, 40, -40, 12, -12, 0, 55, -55, 70, -70, 90, -90, 120, -120, 150, -150, 180].map(o => o * (intent.side || 1));
  if (intent.profile) offsets.splice(0, offsets.length, ...[75, -75, 60, -60, 90, -90, 45, -45, 110, -110]);
  if (intent.back) offsets.splice(0, offsets.length, ...[180, 168, 192, 156, 204, 144, 216, 132, 228, 120, 240]);
  const tried = [];
  for (const mm of lenses) {
    const fov = vfovOf(mm);
    for (const off of offsets) {
      const yaw = base + off * D2R, h = [Math.sin(yaw), Math.cos(yaw)];
      const yc = intent.angle === 'low' ? clamp(0.9, 0.3, eyeY) : intent.angle === 'high' ? Math.max(eyeY + 1.2, topY + 0.8) : clamp(eyeY + (size === 'wide' || size === 'landmark' ? 0 : 0), 0.5, 40);
      const dyn = move.kind === 'follow' || move.kind === 'grow';
      if (dyn) {
        const r = followPath(intent, ctx, { yaw, h, yc, fov, mm, size, eyeFollow: intent.angle !== 'low' && intent.angle !== 'high' }, []);
        if (!r.ok) { tried.push(`${mm}mm yaw${off}: ${r.failed[0]}`); const bw = r.cand && bystanderFrames(r.cand, intent, ctx, fg); if (bw) bys[bw] = (bys[bw] || 0) + 1; continue; }
        const why = validateFrames(r.frames, intent, ctx, fov); if (why.length) { tried.push(`${mm}mm yaw${off}: ${why[0]}`); const m = why[0].match(/^bystander (\S+)/); if (m) bys[m[1]] = (bys[m[1]] || 0) + 1; continue; }
        return { ...r, notes: [...notes, ...r.notes] };
      }
      const pose = fitPose({ pts, headPts, A0, h, yc, fov, size, bias: intent.bias?.x || 0, span: intent.span ?? WIDE_SPAN_M });
      const why = validatePose(pose, intent, ctx, all, S, fg, size);
      if (!why.length) { const fin = finish(intent, ctx, pose, mm, notes, { ...move }), bw = bystanderFrames(fin.frames, intent, ctx, fg); if (!bw) return fin; tried.push(`${mm}mm yaw${off}: bystander ${bw}`); bys[bw] = (bys[bw] || 0) + 1; continue; }
      tried.push(`${mm}mm yaw${off}: ${why[0]}`);
    }
  }
  const top = Object.entries(bys).sort((a, b) => b[1] - a[1])[0];
  return { ok: false, failed: tried.slice(0, process.env.ALLTRIES ? 99 : 8), notes, bystander: top && top[1] >= tried.length * 0.5 ? top[0] : null };
}
// Follow / grow: refit every 4th frame with the same lens and side, dilate the distance so we never frame tighter than needed,
// then low-pass the path. Retry with a wider window (slower camera) until pitch speed is 18 deg/s or less, then inflate until everything fits.
function followPath(intent, ctx, k, notes) {
  const fr = ctx.frames, fps = ctx.fps, idx = fr.map((f, i) => i).filter(i => i % 4 === 0 || i === fr.length - 1), subj = intent.subjects, size = k.size;
  const fits = idx.map(i => {
    const boxes = ctx.boxesAt(fr[i]), pts = [], hp = []; let top = 0, eye = 0;
    for (const id of subj) { const e = boxes[id], st = e.stable || e.full; pts.push(...corners(size === 'face' ? e.head : size === 'medium' ? { min: { x: st.min.x, y: Math.max(0, e.full.min.y) + (e.upper.min.y - e.full.min.y), z: st.min.z }, max: st.max } : st)); if (e.head) hp.push(...corners(e.head)); top = Math.max(top, e.full.max.y); eye = (e.head.min.y + e.head.max.y) / 2; }
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (const p of pts) for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], p[a]); mx[a] = Math.max(mx[a], p[a]); }
    const yc = k.eyeFollow ? clamp(eye, 0.5, 60) : k.yc, f = fitPose({ pts, headPts: hp, A0: [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], h: k.h, yc, fov: k.fov, size, bias: intent.bias?.x || 0 });
    return { i, ...f, yc, cx: (mn[0] + mx[0]) / 2, cz: (mn[2] + mx[2]) / 2 };
  });
  const smooth = (arr, w) => {   // moving average with odd-reflection padding, so a steady drift stays exact at both ends
    const n = arr.length, at = q => (q < 0 ? 2 * arr[0] - arr[Math.min(n - 1, -q)] : q > n - 1 ? 2 * arr[n - 1] - arr[Math.max(0, 2 * (n - 1) - q)] : arr[q]);
    return arr.map((_, j) => { let a = 0; for (let q = j - w; q <= j + w; q++) a += at(q); return a / (2 * w + 1); });
  };
  const dil = (arr, w) => arr.map((_, j) => Math.max(...arr.slice(Math.max(0, j - w), Math.min(arr.length, j + w + 1))));
  const comp = f => fits.map(x => f(x));
  const why = new Set(); let cand = null;
  for (const w of [2, 3, 4, 6, 8, 12]) for (let infl = 1; infl < 1.9; infl += 0.08) {
    const d = smooth(dil(comp(x => x.d), w), w).map(v => v * infl), Ax = comp(x => x.cx), Ay = smooth(comp(x => x.target[1]), Math.max(w, 6)), Az = comp(x => x.cz), Yc = smooth(comp(x => x.yc), Math.max(w, 6));   // height and aim smoothed over a whole stride, so a walker's head bob does not shake the picture
    const per = idx.map((_, j) => ({ pos: [Ax[j] + k.h[0] * d[j], Yc[j], Az[j] + k.h[1] * d[j]], target: [Ax[j], Ay[j], Az[j]] }));
    const frames = fr.map((f, i) => { let j = 0; while (j < idx.length - 2 && idx[j + 1] <= i) j++; const t = (i - idx[j]) / Math.max(1, idx[j + 1] - idx[j]), q = n => per[Math.max(0, Math.min(per.length - 1, n))]; return { f, pos: cr(q(j - 1).pos, q(j).pos, q(j + 1).pos, q(j + 2).pos, t), target: cr(q(j - 1).target, q(j).target, q(j + 1).target, q(j + 2).target, t), fov: k.fov }; });
    cand = frames; let ok = true, maxPitch = 0;
    for (let i = 0; i < frames.length && ok; i++) {
      const c = camFrame(frames[i].pos, frames[i].target, k.fov), boxes = ctx.boxesAt(fr[i]);
      for (const id of subj) { const b = screenBox(c, corners(requiredBox(boxes[id], size))); if (!b.valid || b.x0 < -SAFE.x || b.x1 > SAFE.x || b.y1 > SAFE.top || (size !== 'face' && size !== 'medium' && b.y0 < SAFE.bottom)) { ok = false; why.add(`${id} leaves the safe area at frame ${fr[i]} (x ${b.x0.toFixed(2)}..${b.x1.toFixed(2)}, y ${b.y0.toFixed(2)}..${b.y1.toFixed(2)})`); break; } }
      if (i) { const p0 = Math.asin(camFrame(frames[i - 1].pos, frames[i - 1].target, k.fov).f[1]), p1 = Math.asin(c.f[1]); maxPitch = Math.max(maxPitch, Math.abs(p1 - p0) * (180 / Math.PI) * fps); }
      if (insideGeometry(ctx, frames[i].pos) || !inLane(ctx, frames[i].pos)) { ok = false; why.add(`camera leaves the lanes at frame ${fr[i]}`); }
    }
    let maxAcc = 0; if (ok) { let pv = null; for (let i = 1; i < frames.length; i++) { const v = Math.hypot(frames[i].pos[0] - frames[i - 1].pos[0], frames[i].pos[1] - frames[i - 1].pos[1], frames[i].pos[2] - frames[i - 1].pos[2]) * fps, dist = Math.hypot(frames[i].pos[0] - frames[i].target[0], frames[i].pos[1] - frames[i].target[1], frames[i].pos[2] - frames[i].target[2]) || 1; if (pv !== null) maxAcc = Math.max(maxAcc, (Math.abs(v - pv) * fps) / dist); pv = v; } }
    if (ok && maxPitch > 18) why.add(`pitch speed ${maxPitch.toFixed(0)} deg/s`);
    if (ok && maxAcc > 6.5) why.add(`camera acceleration ${maxAcc.toFixed(1)}/s`);
    if (ok && maxPitch <= 18 && maxAcc <= 6.5) { if (infl > 1.01 || w > 2) notes.push(`follow: window ${w}, inflate ${(infl).toFixed(2)}, max pitch ${maxPitch.toFixed(1)} deg/s`); return { ok: true, lens_mm: k.mm, frames, notes, kind: 'follow' }; }
  }
  return { ok: false, failed: ['follow: ' + ([...why].slice(-1)[0] || 'no smooth path') + '; shorten the move, widen the lanes, or cut'], notes, cand };
}

// Per-frame validation of a dynamic path: face angle, occlusion, lane, geometry (framing is enforced inside followPath)
function bystanderFrames(frames, intent, ctx, fg) {
  const skip = new Set([...intent.subjects, ...fg]);
  for (let i = 0; i < frames.length; i += 2) { const k = frames[i], c = camFrame(k.pos, k.target, k.fov), boxes = ctx.boxesAt(k.f), by = partlyIn(c, boxes, skip); if (by) return by;
    for (const id of intent.subjects) { const ov = overlapFraction(c, boxes, id), bc = bodyClear(ctx, k.pos, boxes[id], id, intent.size); if (ov > 0.3 || bc < (intent.cover ? 0.4 : 0.75)) { if (process.env.DBG) console.log('DBG', id, 'frame', k.f, 'overlap', ov.toFixed(2), 'clear', bc.toFixed(2), bodyClear.by); return id; } } }   // a subject hidden behind another character or a set piece
  return null;
}
function validateFrames(frames, intent, ctx, fov) {
  const why = [];
  const bw = bystanderFrames(frames, intent, ctx, new Set(intent.foreground || [])); if (bw) return [`bystander ${bw} would be partly in frame`];
  for (let i = 0; i < frames.length; i += 3) {
    const boxes = ctx.boxesAt(frames[i].f), pos = frames[i].pos;
    for (const id of intent.subjects) { const e = boxes[id]; if (!e.head) continue;
      const hc = [(e.head.min.x + e.head.max.x) / 2, (e.head.min.y + e.head.max.y) / 2, (e.head.min.z + e.head.max.z) / 2];
      if (e.facing && !intent.back) { const a = faceAngleDeg(e.facing, hc, pos), lim = faceLimit(intent, id); if (a > lim) return [`${id} face is ${a.toFixed(0)} deg off the camera at frame ${frames[i].f} (limit ${lim})`]; }
      const o = id === intent.subjects[0] ? occluded(ctx, pos, hc, id, boxes) : occluded({ colliders: ctx.colliders }, pos, hc, id, {}); if (o && !(intent.cover && intent.size !== 'face')) return [`${o} blocks the view of ${id} at frame ${frames[i].f}`]; }
  }
  return why;
}
function validatePose(pose, intent, ctx, all, S, fg, size) {
  const why = [], cf = camFrame(pose.pos, pose.target, pose.fov);
  if (!inLane(ctx, pose.pos)) why.push(`camera ${pose.pos.map(v => v.toFixed(1))} outside every camera lane`);
  const g = insideGeometry(ctx, pose.pos); if (g) why.push(`camera inside ${g.id}`);
  else if (pose.target && !intent.cover) { const v = norm(sub(pose.target, pose.pos)), ahead = [pose.pos[0] + v[0] * 1.6, pose.pos[1] + v[1] * 1.6, pose.pos[2] + v[2] * 1.6], blk = occluded({ colliders: ctx.colliders }, pose.pos, ahead, null, {}); if (blk) why.push(`${blk} is right in front of the lens`); }
  const pitch = (Math.asin(cf.f[1]) * 180) / Math.PI, lim = ctx.pitchLimits || { up: 25, down: -35 };
  if (intent.angle !== 'high' && pitch > lim.up + 1e-6) why.push(`looks up ${pitch.toFixed(0)} deg (limit ${lim.up})`);
  if (pitch < lim.down) why.push(`looks down ${pitch.toFixed(0)} deg (limit ${-lim.down})`);
  for (let i = 0; i < all.length; i += 2) {
    const boxes = all[i];
    for (const id of intent.subjects) {
      const e = boxes[id], hc = e.head ? [(e.head.min.x + e.head.max.x) / 2, (e.head.min.y + e.head.max.y) / 2, (e.head.min.z + e.head.max.z) / 2] : null;
      if (hc && e.facing && !intent.back) { const lim2 = faceLimit(intent, id), a = faceAngleDeg(e.facing, hc, pose.pos); if (a > lim2) { why.push(`${id} face is ${a.toFixed(0)} deg off the camera (limit ${lim2})`); break; } }
      const bc = bodyClear(ctx, pose.pos, e, id, size); if (bc < (intent.cover ? 0.4 : 0.75)) { why.push(`${id} is ${(100 - bc * 100).toFixed(0)} % hidden behind ${bodyClear.by}`); break; }
      if (hc) { const o = id === intent.subjects[0] ? occluded(ctx, pose.pos, hc, id, boxes) : occluded({ colliders: ctx.colliders }, pose.pos, hc, id, {}); if (o && !(intent.cover && intent.size !== 'face')) { why.push(`${o} blocks the view of ${id}`); break; } }
    }
    if (why.length) break;
  }
  // everyone else must be whole or fully out of frame (checked on the final per-frame cameras by C3; here a fast pre-check)
  return why;
}

function finish(intent, ctx, pose, lens_mm, notes, move) {
  const fr = ctx.frames, n = fr.length, dur = (n - 1) / ctx.fps, kind = move.kind || 'static';
  const end = pose, A = pose.target, dirv = norm(sub(pose.pos, A)), dist = Math.hypot(...sub(pose.pos, A));
  let start = pose, a = 0;
  if (kind === 'push' || kind === 'pull') {
    a = Math.min(move.amount ?? 0.08, 0.06 * dur); if (a < (move.amount ?? 0.08) - 1e-9) notes.push(`${kind} amount reduced to ${(a * 100).toFixed(1)} % to stay at or under 6 %/s`);
    const far = { ...pose, pos: [A[0] + dirv[0] * dist / (1 - a), A[1] + dirv[1] * dist / (1 - a), A[2] + dirv[2] * dist / (1 - a)] };
    if (insideGeometry(ctx, far.pos) || !inLane(ctx, far.pos)) { notes.push(`${kind} dropped: the far end would leave the camera lanes or hit furniture, so the shot holds`); return poses(pose, pose); }
    start = kind === 'push' ? far : pose; return poses(kind === 'push' ? far : pose, kind === 'push' ? pose : far);
  }
  if (kind === 'snap') {   // a planned punch-in (or punch-out): starts wider, lands on the solved pose in `dur` s (fast out, soft landing). Not subject to the 6 %/s limit.
    const am = Math.min(move.amount ?? 0.22, 0.4), T = move.dur ?? 0.35, d0 = move.delay ?? 0, far = { ...pose, pos: A.map((x, i) => x + dirv[i] * dist / (1 - am)) }, p0 = move.out ? pose : far, p1 = move.out ? far : pose;
    const frames = fr.map((f, i) => { const u = Math.min(1, Math.max(0, (i / ctx.fps - d0) / T)), k = 1 - (1 - u) ** 3; return { f, pos: lerp(p0.pos, p1.pos, k), target: lerp(p0.target, p1.target, k), fov: pose.fov }; });
    return { ok: true, lens_mm, frames, notes, kind };
  }
  if (kind === 'slide') { const s = Math.min(Math.abs(move.amount ?? 0.05), 0.03 * dur) * Math.sign(move.amount || 1), cf = camFrame(pose.pos, pose.target, pose.fov), sh = s * dist; const to = k => ({ ...pose, pos: pose.pos.map((v, i) => v + cf.r[i] * sh * k), target: pose.target.map((v, i) => v + cf.r[i] * sh * k) }); return poses(to(-0.5), to(0.5)); }
  if (kind === 'arc') {   // a slow orbit around the subject (at most 5 deg/s, 12 deg total): the background slides, so a held shot has parallax and never reads as a slideshow. Yaw stays inside the face-angle limit because the solved pose is the middle.
    const deg = Math.min(Math.abs(move.amount ?? 8), 5 * dur, 12) * Math.sign(move.amount || 1) * Math.PI / 180, rot = (p, th) => [A[0] + (p[0] - A[0]) * Math.cos(th) + (p[2] - A[2]) * Math.sin(th), p[1], A[2] - (p[0] - A[0]) * Math.sin(th) + (p[2] - A[2]) * Math.cos(th)];
    const p0 = { ...pose, pos: rot(pose.pos, -deg / 2) }, p1 = { ...pose, pos: rot(pose.pos, deg / 2) }, clear = p => !insideGeometry(ctx, p.pos) && inLane(ctx, p.pos) && !occluded(ctx, p.pos, pose.target, intent.subjects[0], {});
    if (!clear(p0) || !clear(p1)) { notes.push('arc dropped: the orbit would leave the camera lanes or hit a wall, so the shot holds'); return poses(pose, pose); }
    return poses(p0, p1);
  }
  if (kind === 'rise') {   // a pedestal move: the camera and its aim lift together (no tilt): for a peek over cover or a character standing up
    const h = Math.min(Math.abs(move.amount ?? 0.25), 0.15 * dur) * Math.sign(move.amount || 1), up = k => ({ ...pose, pos: [pose.pos[0], pose.pos[1] + h * k, pose.pos[2]], target: [pose.target[0], pose.target[1] + h * k, pose.target[2]] });
    return poses(up(-0.5), up(0.5));
  }
  return poses(pose, end);
  function poses(p0, p1) {
    const frames = fr.map((f, i) => { const k = n > 1 ? smoother(i / (n - 1)) : 0; return { f, pos: lerp(p0.pos, p1.pos, k), target: lerp(p0.target, p1.target, k), fov: lerp(p0.fov, p1.fov, k) }; });
    return { ok: true, lens_mm, frames, notes, kind };
  }
}

// ---------- write a solved shot into a timeline (one key per frame, linear: exact at frame times; a cut is just the next shot's first key)
export function writeCamera(tl, solved, fps) {
  for (const n of ['pos', 'target', 'fov']) tl.tracks['cam.' + n] ||= [];
  for (const k of solved.frames) { const t = k.f / fps; tl.tracks['cam.pos'].push({ t, v: k.pos, e: 'linear' }); tl.tracks['cam.target'].push({ t, v: k.target, e: 'linear' }); tl.tracks['cam.fov'].push({ t, v: k.fov, e: 'linear' }); }
}
