// C8 direction critic: film grammar on the solved timeline (after C3). Taste, not physics: every finding is a warning unless the caller
// passes strict (build_story --strict-direct). Thresholds come from the story's profile (data/profiles.json plan_gate.profiles: size_budget,
// ending). Optional data (angle, why, walks, cameras, sets) may be missing in old stories: a check with nothing to read is skipped and noted in metrics.skipped.
import { sampleTrack, sampleCamera } from '../src/timeline.js'; import { camFrame, faceAngleDeg, screenBox, corners } from '../src/camera.js'; import { makeBoxes } from '../src/boxes.js';
const WIDE = ['wide', 'landmark'];
export function c8(tl, G = {}, opts = {}) {
  const errors = [], warns = [], m = { skipped: [] }, W = (rule, msg, shot) => (opts.strict ? errors : warns).push({ shot, rule, msg });
  const S = tl.shots || [], fps = tl.fps || 30, D = tl.duration || (S.length ? (S.at(-1).f1 + 1) / fps : 0), dur = s => (s.f1 - s.f0 + 1) / fps, ch = tl.characters || {};
  const chars = s => (s.intent?.subjects || []).filter(x => ch[x]), I = s => s.intent || {}, mid = s => ((s.f0 + s.f1) / 2) / fps;
  const pos = (id, t) => { const ws = (tl.walks || []).filter(w => w.id === id), w = ws.find(w => t >= w.t0 && t <= w.t1);   // shortcut: a walk is read as a straight line from..to (enough for which side of a line), not the gait curve
    if (w) { const k = (t - w.t0) / (w.t1 - w.t0 || 1); return [w.from[0] + k * (w.to[0] - w.from[0]), 0, w.from[1] + k * (w.to[1] - w.from[1])]; }
    const p = sampleTrack(tl.tracks?.[`${id}.pos`], t); if (p) return p; const done = ws.filter(w => w.t1 < t).at(-1); return done ? [done.to[0], 0, done.to[1]] : ws[0] ? [ws[0].from[0], 0, ws[0].from[1]] : null; };
  const camAt = t => { const k = tl.tracks?.['cam.pos']?.length ? sampleCamera(tl, t) : null; return k?.pos && k.target ? { ...k, c: camFrame(k.pos, k.target, k.fov, k.roll) } : null; };
  const hasCam = !!tl.tracks?.['cam.pos']?.length; if (!hasCam) m.skipped.push('AXIS, SCREENDIR, LAYERS: no solved camera');
  // MOTIVE: a low/high angle or a planned push/orbit needs a reason (why or purpose)
  m.motive = 0; for (const s of S) { const a = I(s).angle, mv = I(s).move; if ((a === 'low' || a === 'high' || (['push', 'orbit'].includes(mv?.kind) && !mv.auto)) && !(I(s).why || s.why || s.purpose || '').trim()) { m.motive++; W('MOTIVE', `${a === 'low' || a === 'high' ? a + ' angle' : mv.kind} with no why: say what the angle or move tells the viewer`, s.id); } }
  // AXIS: consecutive shots of the same two characters keep the camera on one side of the line between them
  if (hasCam) { let cur = null; m.axis = 0;
    for (const s of S) { const c = chars(s), pair = I(s).line?.length === 2 ? I(s).line : c.length === 2 ? c : cur && c.length && c.every(x => cur.pair.includes(x)) && cur.world === s.world ? cur.pair : null;
      if (!pair) { cur = null; continue; } const t = mid(s), a = pos(pair[0], t), b = pos(pair[1], t), k = camAt(t); if (!a || !b || !k) { cur = null; continue; }
      const side = Math.sign((b[0] - a[0]) * (k.pos[2] - a[2]) - (b[2] - a[2]) * (k.pos[0] - a[0])), same = cur && cur.world === s.world && cur.pair.slice().sort().join() === pair.slice().sort().join();
      if (same && side && cur.side && side !== cur.side) { m.axis++; W('AXIS', `camera crosses the ${pair.join('-')} line (${cur.shot} was on the other side): the two swap screen sides`, s.id); }
      cur = { pair, side: side || cur?.side, shot: s.id, world: s.world }; } }
  // SCREENDIR: a walker seen on both sides of a cut keeps its screen direction (sign of walk direction on the camera's right vector)
  if (hasCam) { m.screendir = 0; const dirOn = (id, t, k) => { const w = (tl.walks || []).find(w => w.id === id && t >= w.t0 - 0.05 && t <= w.t1 + 0.05); if (!w) return 0; const d = [w.to[0] - w.from[0], w.to[1] - w.from[1]], L = Math.hypot(...d) || 1, x = (d[0] * k.c.r[0] + d[1] * k.c.r[2]) / L; return Math.abs(x) < 0.3 ? 0 : Math.sign(x); };
    S.forEach((s, i) => { const p = S[i - 1]; if (!p) return; const ta = p.f1 / fps, tb = s.f0 / fps, ka = camAt(ta), kb = camAt(tb); if (!ka || !kb) return;
      for (const id of chars(s).filter(x => chars(p).includes(x))) { const a = dirOn(id, ta, ka), b = dirOn(id, tb, kb); if (a && b && a !== b) { m.screendir++; W('SCREENDIR', `${id} walks screen-${a > 0 ? 'right' : 'left'} in ${p.id} and screen-${b > 0 ? 'right' : 'left'} here`, s.id); } } }); }
  // SIZE_BUDGET: share of runtime in face shots and in wide/landmark shots, against the profile
  const share = f => +(S.filter(f).reduce((a, s) => a + dur(s), 0) / (D || 1)).toFixed(2); m.face_share = share(s => I(s).size === 'face'); m.wide_share = share(s => WIDE.includes(I(s).size));
  if (G.size_budget) { if (m.face_share > G.size_budget.face_max) W('SIZE_BUDGET', `${(m.face_share * 100).toFixed(0)} % of runtime in face shots (profile max ${G.size_budget.face_max * 100} %)`); if (m.wide_share < G.size_budget.wide_min) W('SIZE_BUDGET', `${(m.wide_share * 100).toFixed(0)} % of runtime in wide/landmark shots (profile min ${G.size_budget.wide_min * 100} %): show the place`); } else m.skipped.push('SIZE_BUDGET: profile has no size_budget');
  // RHYTHM: mean shot length, last third vs first third (by start time); only an "accelerate" ending is checked
  { const third = k => S.filter(s => Math.min(2, Math.floor(s.f0 / fps / (D / 3))) === k), mean = a => a.reduce((x, s) => x + dur(s), 0) / a.length, A = third(0), Z = third(2);
    if (A.length >= 2 && Z.length >= 2) { m.rhythm = [+mean(A).toFixed(2), +mean(Z).toFixed(2)]; if (G.ending === 'accelerate' && m.rhythm[1] > 1.15 * m.rhythm[0]) W('RHYTHM', `shots get longer toward the end (${m.rhythm[0]} s first third, ${m.rhythm[1]} s last third): this profile ends faster`); } else m.skipped.push('RHYTHM: under 2 shots in a third'); }
  // LAYERS: a wide/landmark shot (not scale:true) has something in front of the subject: a foreground character, or a set collider crossing the camera-to-subject line at mid shot
  { const sets = opts.worldSets || {}; m.layers = 0; if (!Object.keys(sets).length) m.skipped.push('LAYERS: no sets given (foreground characters only)');
    for (const s of S.filter(s => WIDE.includes(I(s).size) && !I(s).scale)) { if ((I(s).foreground || []).length) continue; const t = mid(s), k = hasCam && camAt(t), tg = chars(s).map(id => pos(id, t)).find(Boolean) || k?.target; if (!k || !tg) continue;
      const hit = (sets[s.world]?.colliders || []).some(c => { let lo = 0.05, hi = 0.85; for (const [i, a0, a1] of [[0, c.x0, c.x1], [2, c.z0, c.z1]]) { const d = tg[i] - k.pos[i]; if (Math.abs(d) < 1e-9) { if (k.pos[i] < a0 || k.pos[i] > a1) return false; continue; } let u = (a0 - k.pos[i]) / d, v = (a1 - k.pos[i]) / d; if (u > v) [u, v] = [v, u]; lo = Math.max(lo, u); hi = Math.min(hi, v); } return lo <= hi; });   // shortcut: footprint test on the ground plane (heights ignored), segment trimmed to 5-85 % so the subject's own block does not count
      if (!hit) { m.layers++; W('LAYERS', 'wide shot with nothing in front of the subject: add a foreground prop or character for depth, or flag scale:true', s.id); } } }
  // LIFE: moving or alive things per world: visible characters, effects (particles) and animated props in the world's time span
  m.life = {}; for (const w of tl.worlds || []) { const ws = S.filter(s => s.world === w.id), t0 = w.t0, t1 = w.t1 ?? D, o = w.origin || [0, 0, 0];
    const who = new Set(ws.flatMap(s => Object.keys(ch).filter(id => !(s.hide || []).includes(id) && (p => p && Math.hypot(p[0] - o[0], p[2] - o[2]) < 200)(pos(id, mid(s))))));
    const n = who.size + (tl.effects || []).filter(e => e.t0 >= t0 && e.t0 < t1).length + Object.values(tl.props || {}).filter(p => (p.stages || []).some(st => st.t0 >= t0 && st.t0 < t1)).length;
    m.life[w.id] = n; if (n < 10) W('LIFE', `${w.id} has ${n} moving or alive things (characters, effects, animated props; min 10): fill the world`); }
  if (!(tl.worlds || []).length) m.skipped.push('LIFE: no worlds');
  // DETAIL_INSERT: place (wide/landmark) -> detail (face close, insert, or a prop/place close) -> person, at least once per 20 s of each world
  m.detail = {}; for (const w of tl.worlds || []) { const ws = S.filter(s => s.world === w.id), need = Math.max(1, Math.floor(((w.t1 ?? D) - w.t0) / 20)), place = s => WIDE.includes(I(s).size), detail = s => !place(s) && (I(s).size === 'face' || I(s).insert || !chars(s).length), person = s => !place(s) && chars(s).length > 0;
    let n = 0; for (let i = 0; i + 2 < ws.length; i++) if (place(ws[i]) && detail(ws[i + 1]) && person(ws[i + 2])) n++; m.detail[w.id] = n;
    if (n < need) W('DETAIL_INSERT', `${w.id}: ${n} place-detail-person sequences (want ${need}, one per 20 s): cut wide, then a detail, then the person`); }
  // FACING: in a face/medium/full shot the story subject (first subject) and anyone speaking in the shot shows the face, not the back (median over the shot's frames > 100 deg
  // between body facing and the direction to the camera), unless the shot says why and flags profile:true. FACE_READ: the solved head is legible (median head height
  // >= 18 % of frame height in a face shot, >= 12 % in a medium). Both read the per-frame solved cameras and the rig boxes C3 uses.
  if (hasCam && Object.keys(ch).length) { m.facing = 0; m.face_read = 0; const B = makeBoxes(tl, undefined, true), med = a => a.slice().sort((x, y) => x - y)[a.length >> 1], READ = { face: 0.18, medium: 0.12 };
    for (const s of S.filter(s => ['face', 'medium', 'full'].includes(I(s).size))) { const c = chars(s), talk = (tl.speech || []).filter(sp => sp.t1 > s.f0 / fps && sp.t0 < (s.f1 + 1) / fps).map(sp => sp.who), ids = c.filter((id, i) => !i || talk.includes(id)); if (!ids.length) continue;
      const ang = {}, hh = {}; for (let f = s.f0; f <= s.f1; f += 3) { const k = camAt(f / fps), bx = B.at(f); if (!k) continue;
        for (const id of ids) { const e = bx[id]; if (!e?.head) continue; const hc = [0, 1, 2].map(i => ((e.head.min[['x', 'y', 'z'][i]] + e.head.max[['x', 'y', 'z'][i]]) / 2)), sb = screenBox(k.c, corners(e.head));
          if (e.facing) (ang[id] ||= []).push(faceAngleDeg(e.facing, hc, k.pos)); if (sb.valid) (hh[id] ||= []).push((sb.y1 - sb.y0) / 2); } }
      const exempt = (I(s).why || s.why || '').trim() && I(s).profile;
      for (const id of ids) { const a = ang[id] && med(ang[id]); if (a > 100 && !exempt) { m.facing++; W('FACING', `${id} is ${a.toFixed(0)} deg off the camera (median over the shot; limit 100): we see the back of the head. Turn them toward the lens (rotY, lookat) or move the camera; a deliberate profile/back view needs why + profile:true`, s.id); } }
      const lim = READ[I(s).size], h = hh[ids[0]] && med(hh[ids[0]]); if (lim && h !== undefined && h < lim) { m.face_read++; W('FACE_READ', `${ids[0]}'s head is ${(h * 100).toFixed(0)} % of frame height in a ${I(s).size} shot (min ${lim * 100} %): the face cannot be read. Bring the camera closer (shorter walk, staging near the camera lane) or change the size`, s.id); } } }
  else m.skipped.push('FACING, FACE_READ: no solved camera or no characters');
  // spoken words: voice timing (opts.timing, word starts) or, without it, caption chunks split into words at the chunk's middle
  const low = x => String(x).toLowerCase().replace(/[^a-z0-9_]/g, ''), WD = opts.timing?.lines ? opts.timing.lines.flatMap(l => l.words || []).map(w => ({ w: low(w.word), t: w.start })) : (tl.hud || []).filter(h => h.kind === 'caption').flatMap(h => String(h.text || '').split(/\s+/).map(x => ({ w: low(x), t: (h.t0 + h.t1) / 2 })));
  const shotsNear = (t, r = 0) => S.filter(s => s.f0 / fps <= t + r && (s.f1 + 1) / fps >= t - r), sets = opts.worldSets || {};
  // NAMED_IN_FRAME: a shot's shows:[...] items, and any spoken word that names a character, prop (id or kind) or set piece (id or kind), project inside the frame of at least one shot overlapping the word (+-1 s)
  if (hasCam) { m.named = 0; const pieces = w => (sets[w]?.set?.def?.pieces || []).map(p => ({ ...p, o: sets[w].origin || [0, 0, 0] })), vocab = new Set([...Object.keys(ch), ...Object.entries(tl.props || {}).flatMap(([id, p]) => [id, p.kind]), ...Object.keys(sets).flatMap(w => pieces(w).flatMap(p => [p.id, p.kind]))].filter(Boolean).map(low));
    const pts = (n, s, t) => [...(ch[n] ? [pos(n, t)].filter(Boolean).map(p => [p[0], 1, p[2]]) : []), ...Object.entries(tl.props || {}).filter(([id, p]) => low(id) === n || low(p.kind) === n).map(([, p]) => { let st = p.stages?.[0]; for (const x of p.stages || []) if (x.t0 <= t) st = x; return st?.world || (st?.parent?.char && (q => q && [q[0], 1, q[2]])(pos(st.parent.char, t))); }).filter(Boolean), ...pieces(s.world).filter(p => low(p.id) === n || low(p.kind) === n).map(p => [p.at[0] + p.o[0], p.y ?? 1, p.at[1] + p.o[2]])];
    const seen = (n, s) => { const t = mid(s), k = camAt(t); return !!k && pts(n, s, t).some(p => { const b = screenBox(k.c, [p]); return b.valid && b.x1 > -1 && b.x0 < 1 && b.y1 > -1 && b.y0 < 1; }); };
    for (const s of S) for (const n of (s.shows || []).map(low)) if (!seen(n, s)) { m.named++; W('NAMED_IN_FRAME', `${n} is listed in shows but is not inside the frame: move the camera or the ${n}`, s.id); }
    for (const { w, t } of WD.filter(x => vocab.has(x.w))) if (!shotsNear(t, 1).some(s => seen(w, s))) { m.named++; W('NAMED_IN_FRAME', `${w} is spoken at ${t.toFixed(1)} s but no shot shows it: add an insert or a wide that includes it`, shotsNear(t)[0]?.id); }
  }
  else m.skipped.push('NAMED_IN_FRAME: no solved camera');
  // TWO_SHOT_PAYOFF: the last beat and any payoff beat whose shots feature two or more characters hold at least one shot with two of them together (any size)
  m.two_shot = 0; for (const b of (tl.beats || []).filter((b, i, a) => i === a.length - 1 || b.job === 'payoff')) { const bs = S.filter(s => s.beat === b.i), who = new Set(bs.flatMap(chars)); if (who.size >= 2 && !bs.some(s => chars(s).length >= 2)) { m.two_shot++; W('TWO_SHOT_PAYOFF', `${b.job || 'beat ' + b.i}: payoff shows only one of the two (${[...who].join(', ')}) per shot: add a shot with both`, bs[0]?.id); } }
  // MIN_SHOT: a shot under plan_gate.min_shot_s (default 0.8 s) does not read
  m.min_shot = 0; for (const s of S) if (dur(s) < (G.min_shot_s ?? 0.8) - 1e-3) { m.min_shot++; W('MIN_SHOT', `${dur(s).toFixed(2)} s shot at ${(s.f0 / fps).toFixed(2)} s (min ${G.min_shot_s ?? 0.8} s): merge it or hold it longer`, s.id); }
  // JUMP_CUT: two consecutive shots of the same single subject at the same size, camera direction to the subject turning under 25 deg, no snap/effect device on the cut
  if (hasCam) { m.jump_cut = 0; const dirTo = (s, t) => { const k = camAt(t), p = pos(chars(s)[0], t); return k && p ? Math.atan2(k.pos[0] - p[0], k.pos[2] - p[2]) : null; };
    S.forEach((s, i) => { const p = S[i - 1], tc = s.f0 / fps; if (!p || chars(s).length !== 1 || chars(p).join() !== chars(s).join() || I(s).size !== I(p).size || s.world !== p.world || I(s).move?.kind === 'snap' || (tl.effects || []).some(e => Math.abs(e.t0 - tc) < 0.15)) return; const a = dirTo(p, (p.f1 - 1) / fps), b = dirTo(s, tc); if (a === null || b === null) return; const d = Math.abs(((b - a) * 180 / Math.PI + 540) % 360 - 180);
      if (d < 25) { m.jump_cut++; W('JUMP_CUT', `same subject (${chars(s)[0]}) and size (${I(s).size}) as ${p.id}, camera turns only ${d.toFixed(0)} deg: change the size or angle (25 deg+), or put a snap/effect on the cut`, s.id); }
    }); }
  // TIME_PRESSURE: the script says time runs out (dusk, before dark, hurry...) so the light changes later in that world (a lamp change, or a vignette/tint/flash)
  { const P = /^(sunset|dusk|midnight|hurry|late|before|last|running|going|dark)$/, hits = WD.filter((x, i) => P.test(x.w) && (['sunset', 'dusk', 'midnight', 'hurry'].includes(x.w) || (x.w === 'going' && WD[i + 1]?.w === 'down') || (x.w === 'running' && WD[i + 1]?.w === 'out') || (x.w === 'before' && ['dark', 'sunset', 'night'].includes(WD[i + 1]?.w)))); m.time_pressure = hits.length;
    for (const h of hits.slice(0, 1)) { const w = (tl.worlds || []).find(w => h.t >= w.t0 && h.t < (w.t1 ?? D)), t1 = (w?.t1 ?? D) - 0.05, lit = (tl.lamps || []).some(l => l.t0 >= h.t - 1 && l.t0 < t1) || (tl.hud || []).some(x => ['vignette', 'tint', 'flash'].includes(x.kind) && x.t0 >= h.t - 1 && x.t0 < t1); if (!lit) W('TIME_PRESSURE', `script says time runs out ("${h.w}" at ${h.t.toFixed(1)} s) but the light never changes before ${(t1 + 0.05).toFixed(1)} s: dim a lamp, darken the sky or add a tint/vignette`, shotsNear(h.t)[0]?.id); }
  }
  return { ok: !errors.length, errors, warns, metrics: m };
}
