// Pure rules behind review.mjs's continuity and look checks (no browser, no ffmpeg), so engine/tests/review_checks.test.mjs can pin each one with synthetic numbers.
// Thresholds live in skills/roblox-story-studio/data/profiles.json look_targets (face_light, clip, light_jump, skin_drift, mood_bands.*.lit).
import { lab } from './tone.mjs';

// the 3 preview frames of a shot: start, middle, end
export const framesOf = s => [s.f0 + 3, Math.round((s.f0 + s.f1) / 2), s.f1 - 3].filter((v, i, a) => v >= s.f0 && v <= s.f1 && a.indexOf(v) === i);
// the spoken words of a time span: the caption hud items that overlap it
export const wordsIn = (hud, t0, t1) => (hud || []).filter(h => h.kind === 'caption' && h.t1 > t0 && h.t0 < t1).map(h => h.text).join(' ');
// one pair per cut: the last preview frame of shot A beside the first preview frame of shot B, with each shot's words
export const cutPairs = (shots, fps, hud) => shots.slice(1).map((b, i) => {
  const a = shots[i];
  return { a: a.id, b: b.id, fa: framesOf(a).at(-1), fb: framesOf(b)[0], wa: wordsIn(hud, a.f0 / fps, (a.f1 + 1) / fps), wb: wordsIn(hud, b.f0 / fps, (b.f1 + 1) / fps) };
});

// One frame's pixels against the object-ID pass. rgb: top-down rgb24 at w x h; labels: one byte per pixel, k = ids[k-1], 0 = no character.
// Head pixels = the character's own pixels inside the lower two thirds of its projected head box (the face; the top third is mostly hair or hat).
export function pixelStats(rgb, labels, w, h, ids, chars, white) {
  const box = ids.map(id => { const b = chars[id]?.headNDC; if (!b) return null; const top = (1 - b.y1) / 2 * h, bot = (1 - b.y0) / 2 * h; return { x0: (b.x0 + 1) / 2 * w, x1: (b.x1 + 1) / 2 * w, y0: top + (bot - top) / 3, y1: bot }; });
  const px = ids.map(() => 0), hot = ids.map(() => 0), head = ids.map(() => ({ n: 0, L: 0, a: 0, b: 0 }));
  let hotAll = 0;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const r = rgb[i * 3], g = rgb[i * 3 + 1], bl = rgb[i * 3 + 2], blown = Math.min(r, g, bl) >= white, k = labels[i] - 1;
    if (blown) hotAll++;
    if (k < 0) continue;
    px[k]++; if (blown) hot[k]++;
    const hb = box[k]; if (hb && x >= hb.x0 && x <= hb.x1 && y >= hb.y0 && y <= hb.y1) { const [L, A, B] = lab(r, g, bl), s = head[k]; s.n++; s.L += L; s.a += A; s.b += B; }
  }
  return { clip: hotAll / (w * h), chars: Object.fromEntries(ids.map((id, k) => [id, { px: px[k], hot: hot[k], head: head[k] }])) };
}
// sum the head sums of several frames into one mean colour: { n, L, a, b, C } (C = ab-chroma)
export const headMean = heads => { const s = heads.reduce((o, x) => ({ n: o.n + x.n, L: o.L + x.L, a: o.a + x.a, b: o.b + x.b }), { n: 0, L: 0, a: 0, b: 0 }); if (!s.n) return { n: 0 }; const a = s.a / s.n, b = s.b / s.n; return { n: s.n, L: s.L / s.n, a, b, C: Math.hypot(a, b) }; };

// CLIP: blown near-white share of the whole frame, or of the subject's own pixels
export const clipIssue = (frameShare, subjShare, c) => frameShare > c.frame_max ? `${(frameShare * 100).toFixed(1)} % of the frame is blown near-white (max ${c.frame_max * 100} %)`
  : subjShare > c.subject_max ? `${(subjShare * 100).toFixed(1)} % of the subject is blown near-white (max ${c.subject_max * 100} %)` : null;
// FACE_LIGHT: the first subject's face must read: L* at least min_L, and in an interior at least interior_ratio of the scene's mean L*
export const faceLightIssue = (faceL, sceneL, interior, f) => faceL < f.min_L ? `face L* ${faceL.toFixed(0)} is under ${f.min_L}: the face does not read`
  : interior && faceL / sceneL < f.interior_ratio ? `face L* ${faceL.toFixed(0)} is ${(faceL / sceneL).toFixed(2)} of the room's ${sceneL.toFixed(0)} (min ${f.interior_ratio}): the face is darker than the room` : null;

// light changes the story planned: lamp events (tl.lamps) and hud flashes, as [t0, t1]
export const lightEvents = tl => [...(tl.lamps || []).map(e => [e.t0, e.t1]), ...(tl.hud || []).filter(h => h.kind === 'flash').map(h => [h.t0, h.t1])];
// an event "between" two shots is anywhere from the start of the first to the end of the second: a lamp that comes on inside either shot explains the change
const eventIn = (ev, t0, t1) => ev.some(([a, b]) => a <= t1 && b >= t0);
// LIGHT_JUMP: consecutive shots of the same world whose mean L* differs by more than max with no planned light change. shots: [{ id, world, t0, t1, L }] in film order
export const lightJumps = (shots, ev, max) => shots.slice(1).flatMap((b, i) => { const a = shots[i], d = b.L - a.L; return a.world === b.world && Math.abs(d) > max && !eventIn(ev, a.t0, b.t1) ? [{ a: a.id, b: b.id, dL: d }] : []; });
// COLOR_DRIFT: a character's face colour against their previous appearance in the same world; relative change of L* or ab-chroma over max with no planned light change.
// skin: [{ shot, world, t0, t1, who, L, C }] in film order
export function colorDrift(skin, ev, max) {
  const last = {}, out = [], rel = (x, y) => Math.abs(x - y) / Math.max(x, y, 1e-9);
  for (const s of skin) {
    const k = `${s.world}|${s.who}`, p = last[k]; last[k] = s;
    if (!p || eventIn(ev, p.t0, s.t1)) continue;
    const dL = rel(p.L, s.L), dC = rel(p.C, s.C);
    if (dL > max || dC > max) out.push({ who: s.who, a: p.shot, b: s.shot, dL, dC, from: [p.L, p.C], to: [s.L, s.C] });
  }
  return out;
}
// exposure band by lamp level: an interior whose lamps are up (lamp level >= lit.at_lamp) is judged by its mood's lit band instead of the dark mood band.
// A night street keeps the night band at lamp level 1: its reference footage already has its street lamps on.
export const bandFor = (bands, mood, lamp, interior) => { const b = bands[mood]; return b?.lit && interior && lamp >= b.lit.at_lamp ? { ...b.lit, name: `${mood} lit` } : b && { ...b, name: mood }; };
