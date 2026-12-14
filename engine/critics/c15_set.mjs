// C15 set realism (Phase 4), on a set definition (sets/*.json) before anything is rendered.
//   layers     every set has foreground, midground and background pieces; a layer is the piece's `layer` tag, else its distance from the nearest camera lane
//              (under 3 m = foreground, under 14 m = midground, farther = background). Each layer needs 2+ pieces with different colours/materials.
//   props      hand-built pieces are blocky; sets should carry real Sculta GLB props (bevels, cut-outs, PBR) on the midground and foreground layers.
//   wet        a night/horror/dusk set should have wet ground (reflective) so lamps and sky read as reflections.
// The floor cap (floor <= 25 % of the frame) is a per-frame measure: engine/tools/set_review.mjs reads the telemetry of rendered frames.
const SKIP = new Set(['ground', 'floor', 'curb', 'dashes', 'grass', 'parkpath']);
const NIGHT = new Set(['night', 'horror', 'dusk', 'dusk_town']);
const colorOf = p => p.color ?? p.wall ?? p.tint ?? p.roof ?? p.file ?? p.kind;
export function layerOf(p, lanes) {
  if (p.layer) return p.layer;
  const rooms = (lanes || []).filter(l => l.name !== 'anywhere'); if (!rooms.length) return 'mid';
  const [x, z] = p.at || [0, 0], d = Math.min(...rooms.map(l => { const [x0, z0, x1, z1] = l.box, dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1); return Math.hypot(dx, dz); }));
  return d < 3 ? 'fg' : d < 14 ? 'mid' : 'bg';
}
export function c15(def, opts = {}) {
  const warns = [], infos = [], W = (rule, msg) => warns.push({ rule, msg, tier: 'warn' }), pcs = (def.pieces || []).filter(p => !SKIP.has(p.kind)), m = {};
  const L = { fg: [], mid: [], bg: [] }; for (const p of pcs) (L[layerOf(p, def.lanes)] ||= []).push(p);
  m.layers = Object.fromEntries(Object.entries(L).map(([k, v]) => [k, v.length])); m.glb = pcs.filter(p => p.kind === 'glb').length; m.pieces = pcs.length;
  for (const [k, v] of Object.entries(L)) { const name = { fg: 'foreground', mid: 'midground', bg: 'background' }[k]; if (v.length < 2) W('layer_thin', `${name} layer has ${v.length} piece(s) (need 2 or more): the frame reads flat without depth layers`); else if (new Set(v.map(colorOf)).size < 2) W('layer_flat', `${name} layer uses one colour/material for all ${v.length} pieces`); }
  if (!m.glb && !opts.allowBlocky) W('blocky', 'no Sculta GLB props in this set: hand-built boxes read as blocky; add props from props/glb (counter, locker, bench, car_body, lamp, door, window, table)');
  const wetGround = (def.pieces || []).some(p => p.kind === 'ground' && p.wet); m.wet = wetGround;
  if (NIGHT.has(def.mood) && !wetGround) W('dry_night', 'a night/dusk set with dry ground: give the road and pavement wet:{} so the lamps and sky reflect (the night references all have wet cobbles)');
  m.score = Math.max(0, 100 - 12 * warns.length); return { ok: true, errors: [], warns, infos, metrics: m, score: m.score };
}
