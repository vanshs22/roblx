// Effects as pure functions of time. Each takes (effect, t) and returns plain arrays of what to draw; no randomness except a seeded hash,
// so a frame is identical every time it is rendered. Units: metres, world space.
const h01 = (i, k = 0) => { let x = (Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(k + 7, 0x85ebca6b)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d) >>> 0; x ^= x >>> 12; return (x >>> 0) / 4294967296; };
const clamp01 = x => Math.min(1, Math.max(0, x)), env = (e, t, a = 0.4, b = 0.6) => clamp01((t - e.t0) / a) * clamp01((e.t1 - t) / b);
export const norm2 = d => { const l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l]; };

// ---------- wind: streaks and leaves drifting through a box; strength in 0..1 (gusting); direction in the ground plane
// e: {kind:'wind', t0, t1, strength, dir:[x,z], centre:[x,y,z], half:[hx,hy,hz], speed? (m/s), seed?}
export const windStrength = (e, t) => (t < e.t0 || t > e.t1 ? 0 : e.strength * env(e, t) * (0.8 + 0.2 * Math.sin(t * 2.3 + (e.seed || 0))));
export function wind(e, t) {
  const s = windStrength(e, t), out = { strength: s, streaks: [], leaves: [] }; if (s <= 0.01) return out;
  const d = norm2(e.dir), sp = e.speed ?? 7 + 6 * s, [hx, hy, hz] = e.half, span = 2 * Math.max(hx, hz), perp = [-d[1], d[0]], seed = e.seed || 0;
  const nS = Math.round(420 * s), nL = Math.round(130 * s);
  for (let i = 0; i < nS; i++) {
    const u = (h01(i, seed) * span + sp * t * (0.8 + 0.4 * h01(i, seed + 1))) % span - span / 2, lat = (h01(i, seed + 2) - 0.5) * 2 * (Math.abs(perp[0]) * hx + Math.abs(perp[1]) * hz), y = (h01(i, seed + 3) - 0.1) * hy;
    out.streaks.push({ p: [e.centre[0] + d[0] * u + perp[0] * lat, e.centre[1] - hy / 2 + y, e.centre[2] + d[1] * u + perp[1] * lat], dir: [d[0], 0, d[1]], len: 0.9 + 1.6 * h01(i, seed + 4) });
  }
  for (let i = 0; i < nL; i++) {
    const u = (h01(i, seed + 5) * span + sp * 0.7 * t) % span - span / 2, lat = (h01(i, seed + 6) - 0.5) * 2 * (Math.abs(perp[0]) * hx + Math.abs(perp[1]) * hz), y = h01(i, seed + 7) * hy * 0.9 + 0.2 * Math.sin(t * 3 + i);
    out.leaves.push({ p: [e.centre[0] + d[0] * u + perp[0] * lat, e.centre[1] - hy / 2 + Math.abs(y), e.centre[2] + d[1] * u + perp[1] * lat], rot: [t * (2 + 4 * h01(i, 8)), t * (3 + 3 * h01(i, 9)), i], size: 0.1 + 0.1 * h01(i, 10), color: h01(i, 11) > 0.5 ? 0x6fbf3a : 0xe0a030 });
  }
  return out;
}
// sway of trees/bushes (radians) from the wind strength at time t; the lean goes with the wind direction
export const sway = (e, t, k) => { const s = windStrength(e, t); return s <= 0.01 ? 0 : s * (0.07 + 0.05 * Math.sin(t * 4.1 + k)) + 0.02 * s * Math.sin(t * 9 + k * 3); };

// ---------- burst emitters: sparkle, hearts, poof, dust. e: {kind, t0, at:[x,y,z], count, life, size, color, spread, up}
export function burst(e, t, originAt) {
  const age0 = t - e.t0, life = e.life ?? 0.9, n = e.count ?? 14, out = [];
  if (age0 < 0 || age0 > life + 0.3) return out;
  const o = originAt ? originAt(e.t0) : e.at;
  for (let i = 0; i < n; i++) {
    const a = h01(i, 1) * Math.PI * 2, r = (e.spread ?? 1.2) * (0.4 + 0.6 * h01(i, 2)), up = (e.up ?? 1.6) * (0.5 + h01(i, 3)), age = age0, g = e.kind === 'poof' ? 0.5 : e.kind === 'hearts' ? -0.4 : 4;
    out.push({ p: [o[0] + Math.cos(a) * r * age, o[1] + up * age - 0.5 * g * age * age, o[2] + Math.sin(a) * r * age], size: (e.size ?? 0.18) * (e.kind === 'poof' ? 1 + 2.2 * age / life : 1 - 0.7 * clamp01(age / life)) * (0.7 + 0.6 * h01(i, 4)), alpha: 1 - clamp01((age - life * 0.4) / (life * 0.7)), color: e.color ?? 0xffe066, kind: e.kind });
  }
  return out;
}

// ---------- embers: sparks that rise from flames and drift, looping for the whole effect (a moving effect in every long shot).
// e: {kind:'embers', t0, t1, centre:[x,y,z], half:[hx,hy,hz], count (<=200), rise? (m/s), life? (s), size? (m), seed?, color?}
export function embers(e, t) {
  if (t < e.t0 || t > e.t1) return [];
  const n = Math.min(200, e.count ?? 80), life = e.life ?? 3.2, rise = e.rise ?? 0.9, [hx, hy, hz] = e.half, seed = e.seed || 0, out = [], fade = env(e, t, 0.5, 0.5);
  for (let i = 0; i < n; i++) {
    const ph = (((t - e.t0) / life + h01(i, seed + 11)) % 1 + 1) % 1, x = (h01(i, seed + 1) - 0.5) * 2 * hx + 0.35 * Math.sin(t * 1.7 + i) + 0.4 * ph, z = (h01(i, seed + 2) - 0.5) * 2 * hz + 0.3 * Math.cos(t * 1.3 + i * 0.7);
    out.push({ p: [e.centre[0] + x, e.centre[1] - hy + rise * life * ph * (0.6 + 0.8 * h01(i, seed + 3)), e.centre[2] + z], size: (e.size ?? 0.07) * (0.6 + 0.8 * h01(i, seed + 4)) * (1 - 0.5 * ph), alpha: Math.min(1, ph * 6) * (1 - ph) * 1.4 * fade, color: e.color ?? (h01(i, seed + 5) > 0.35 ? 0xffa43a : 0xffd27a), kind: 'ember' });
  }
  return out;
}
// ---------- trail behind a moving thing (rocket): particles born along the path, then drift down and fade
export function trail(e, t, originAt) {
  const out = [], n = e.count ?? 30, life = e.life ?? 0.7;
  if (t < e.t0 || t > e.t1 + life) return out;
  for (let i = 0; i < n; i++) {
    const born = e.t0 + ((e.t1 - e.t0) * i) / n, age = t - born; if (age < 0 || age > life) continue;
    const o = originAt(born), j = (k) => (h01(i, k) - 0.5);
    out.push({ p: [o[0] + j(1) * 0.8 * (e.size ?? 1), o[1] - 0.4 * age * (e.size ?? 1) * 3 + j(2) * 0.3, o[2] + j(3) * 0.8 * (e.size ?? 1)], size: (e.size ?? 1) * (0.5 + 0.9 * age / life), alpha: (1 - age / life) * 0.8, color: h01(i, 4) > 0.5 ? 0xfff2c4 : 0xff9a3c, kind: 'trail' });
  }
  return out;
}

// ---------- a smooth path through points (Catmull-Rom), parametrised by time: [{t, p:[x,y,z]}] -> sampler. Used for the crown's flight.
export function pathSampler(pts) {
  const P = pts.map(q => q.p), T = pts.map(q => q.t);
  return t => {
    if (t <= T[0]) return P[0]; if (t >= T[T.length - 1]) return P[P.length - 1];
    let i = 0; while (T[i + 1] <= t) i++; const k = (t - T[i]) / (T[i + 1] - T[i]), q = n => P[Math.max(0, Math.min(P.length - 1, n))];
    return P[i].map((_, a) => 0.5 * (2 * q(i)[a] + (-q(i - 1)[a] + q(i + 1)[a]) * k + (2 * q(i - 1)[a] - 5 * q(i)[a] + 4 * q(i + 1)[a] - q(i + 2)[a]) * k * k + (-q(i - 1)[a] + 3 * q(i)[a] - 3 * q(i + 1)[a] + q(i + 2)[a]) * k ** 3));
  };
}
