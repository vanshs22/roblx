// Compiler: story package (bible + beats + scene + voice timing) -> timeline.json, with cuts on words and every gesture, effect and shot placed.
// It refuses plans that cannot be true (teleports, unknown names, an action before its beat). Facts are checked by critics/c2_logic.mjs.
import * as THREE from 'three';
import { buildSet } from './world.js';
import { planWalk, armPose, armReach, armRelease, bodyPose, faceTo, grow, turnTo, oscillate, POSES } from './anim.js';
import { sampleTrack, sampleCharacter } from './timeline.js';
import { studM } from './units.js';
import { EXPRESSIONS } from './face.js';
import { compileCameras } from './compile_camera.js';
import { makeBoxes } from './boxes.js';
import './classic/dom-shim.js';

const FPS = 30, GAP = 0.16, LEAD = 2 / FPS;
const strip = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const fail = (m) => { throw new Error('compile: ' + m); };
// A step (teleport between scenes, facing change at a cut) must not be eased into: the previous key holds its value until the new key.
const step = (tr, ...keys) => { if (tr.length) tr[tr.length - 1] = { ...tr[tr.length - 1], e: 'hold' }; tr.push(...keys); };

// ---- world sets for node-side geometry (no textures needed)
const fake = () => Object.fromEntries(['tex_grass', 'tex_asphalt', 'tex_concrete', 'tex_cobble', 'tex_wood', 'tex_brick'].map(k => [k, new THREE.Texture()]));
export function loadSets(defs, worlds, landmarksByWorld = {}) {
  const out = {};
  for (const [id, w] of Object.entries(worlds)) {
    const set = buildSet(defs[w.set], fake(), { landmarks: w.landmarks || landmarksByWorld[id] || {} }), o = w.origin || [0, 0, 0]; set.root.position.set(...o); set.root.updateMatrixWorld(true);
    out[id] = { set, origin: o, colliders: set.colliders.map(c => ({ ...c, x0: c.x0 + o[0], x1: c.x1 + o[0], z0: c.z0 + o[2], z1: c.z1 + o[2] })), lanes: set.lanes.map(l => ({ ...l, box: [l.box[0] + o[0], l.box[1] + o[2], l.box[2] + o[0], l.box[3] + o[2]] })), marks: set.marks, landmarks: set.landmarks };
  }
  return out;
}
export const charPoint = (tl, id, t, yfrac = 0.5) => { const st = sampleCharacter(tl, id, t); return [st.pos[0], st.pos[1] + yfrac * tl.characters[id].height_m * st.scale * st.stretch, st.pos[2]]; };

export function compile({ bible, beats, scene, timing }, worldSets) {
  const T0 = {}; const tl = { fps: FPS, duration: 0, worlds: [], characters: {}, tracks: T0, walks: [], growths: [], speech: [], effects: [], props: {}, hud: [], shots: [], sfx: [], notes: [], shakes: [], beats: [], lamps: [], beds: [], music: scene.music || { mood: 'warm' } };
  tl.posture = {}; tl.hides = []; tl.ir = scene.beats.map(b => ({ beat: b.beat, ir: b.ir, expect: b.expect }));
  tl.profile = bible.profile || 'comedy'; const L = timing.lines; if (L.length !== beats.length) fail(`voice has ${L.length} lines, beats has ${beats.length}`);
  for (const [id, c] of Object.entries(bible.cast)) { tl.characters[id] = { height_m: c.height_m, look: c.look }; (T0[`${id}.pos`] ||= []).push({ t: -1, v: [-5000, 0, -5000], e: 'hold' }); }   // unplaced characters wait far away, never in someone's shot
  tl.tracks = T0; const T = tl.tracks, keysOf = bible.keys || [];
  const beatT0 = i => L[i].start, beatT1 = i => (i + 1 < L.length ? L[i + 1].start : L[i].end + 0.9);
  tl.duration = +(L.at(-1).end + 0.9).toFixed(3);
  const wordT = (i, ref, which = 'start') => {
    const W = L[i].words;
    if (ref === 'end') return beatT1(i); if (ref === 'start' || ref === 0 && false) return beatT0(i);
    if (typeof ref === 'number') { if (!W[ref]) fail(`beat ${i}: no word #${ref} (line has ${W.length} words)`); return W[ref][which]; }
    if (ref.startsWith('t:')) return beatT0(i) + parseFloat(ref.slice(2));
    if (ref.startsWith('w:')) { const [text, nth = 1] = ref.slice(2).split('#'), hit = W.map((w, k) => [k, strip(w.word)]).filter(([, x]) => x === strip(text)); if (hit.length < +nth) fail(`beat ${i}: word "${text}" #${nth} not in "${L[i].text}"`); return W[hit[+nth - 1][0]][which]; }
    fail(`beat ${i}: bad time reference ${JSON.stringify(ref)}`);
  };
  const origin = {}; for (const [id, w] of Object.entries(scene.worlds)) origin[id] = w.origin || [0, 0, 0];
  const mark = (world, m) => { if (Array.isArray(m)) return [m[0] + origin[world][0], m[1] + origin[world][2]]; const mk = worldSets[world].marks[m]; if (!mk) fail(`unknown mark "${m}" in ${world}`); return [mk[0] + origin[world][0], mk[1] + origin[world][2], mk[2]]; };
  const pos = {};      // current position per character {world, p:[x,z], rotY, tEnd}
  const speakers = []; let curWorld = null, worldStart = 0;
  // ---- posture state: a stance (stand, crouch, deep_crouch, kneel, sit) lasts until an explicit stance change. Every later pose, emote and gesture is merged
  // with it, so nothing can silently stand a crouching character up. Walks and jumps need a standing character.
  const STANCES = ['stand', 'crouch', 'deep_crouch', 'kneel', 'sit'], stance = {}, stOf = id => stance[id] || 'stand';
  const setStance = (id, name, t, dur = 0.35) => { stance[id] = name; (tl.posture[id] ||= []).push({ t, pose: name }); return bodyPose(T, id, name, t, dur); };
  const bp = (id, name, t, dur) => {
    const s0 = stOf(id); if (s0 === 'stand') return bodyPose(T, id, name, t, dur);
    const sp = POSES.body[s0], b0 = POSES.body[name]; if (!b0) fail(`unknown body pose "${name}"`);
    const add = (u, v) => (u || v ? [0, 1, 2].map(k => (u?.[k] || 0) + (v?.[k] || 0)) : undefined);
    return bodyPose(T, id, { ...b0, pelvisY: sp.pelvisY, hipL: sp.hipL, hipR: sp.hipR, chest: add(sp.chest, b0.chest), neck: b0.neck }, t, dur);
  };

  for (let i = 0; i < beats.length; i++) {
    const b = scene.beats.find(x => x.beat === i); if (!b) fail(`scene has no entry for beat ${i}`);
    const t0 = beatT0(i), t1 = beatT1(i), world = b.world; tl.beats.push({ i, t0, t1, peak: !!b.peak, job: beats[i].job }); if (!scene.worlds[world]) fail(`beat ${i}: unknown world "${world}"`);
    if (world !== curWorld || b.newWorld) { if (curWorld) tl.worlds.at(-1).t1 = t0; tl.worlds.push({ id: world, set: scene.worlds[world].set, mood: b.mood || scene.worlds[world].mood, origin: origin[world], t0, t1: tl.duration, landmarks: scene.worlds[world].landmarks || {} }); curWorld = world; }
    // blocking at the beat start: allowed to move only across a world change; otherwise it must match where they already are
    for (const [id, pl] of Object.entries(b.place || {})) {
      if (!tl.characters[id]) fail(`beat ${i}: unknown character "${id}"`);
      const [x, z, mrot] = mark(world, pl.at), prev = pos[id];
      if (prev && prev.world === world && Math.hypot(prev.p[0] - x, prev.p[1] - z) > 0.05) fail(`beat ${i}: ${id} would teleport from ${prev.p.map(v => v.toFixed(1))} to ${[x, z].map(v => v.toFixed(1))} inside the same place. Add a walk, or change the place.`);
      pos[id] = { world, p: [x, z], rotY: pl.rotY ?? mrot ?? 0, face: pl.face };
      step((T[`${id}.pos`] ||= []), { t: t0, v: [x, 0, z], e: 'hold' });
    }
    for (const [id, pl] of Object.entries(b.place || {})) {   // facing (needs everyone's position)
      let ry = pos[id].rotY; if (pl.face && typeof pl.face === 'string' && pl.face.startsWith('toward:')) { const o = pos[pl.face.slice(7)]; if (!o) fail(`beat ${i}: ${id} faces unknown/unplaced ${pl.face}`); ry = Math.atan2(o.p[0] - pos[id].p[0], o.p[1] - pos[id].p[1]); }
      pos[id].rotY = ry; step((T[`${id}.rotY`] ||= []), { t: t0, v: ry, e: 'hold' });
      if (pl.face_expr) faceTo(T, id, pl.face_expr, t0, 0.01);
      if (pl.pose) for (const [k, v] of Object.entries(pl.pose)) { if (k === 'armL' || k === 'armR') armPose(T, id, k.slice(3), v, t0 - 0.2); else if (k === 'body') { if (STANCES.includes(v)) setStance(id, v, t0 - 0.2); else bp(id, v, t0 - 0.2); } }
    }
    // actions in time order
    const tref = a => (a.at_t !== undefined ? a.at_t : typeof a.at === 'string' || typeof a.at === 'number' ? a.at : undefined);
    const acts = (b.do || []).map(a => ({ ...a, t: tref(a) === undefined ? t0 : wordT(i, tref(a)) + (a.after || 0) })).sort((a, c) => a.t - c.t);
    for (const a of acts) act(a, i, world);
    // shots
    const shots = b.shots; if (!shots?.length) fail(`beat ${i}: no shots`);
    shots.forEach((s, k) => { const ts = k === 0 ? t0 : Math.max(t0, wordT(i, s.at, 'start') - LEAD); tl.shots.push({ id: `b${i}s${k}`, beat: i, world, t0: ts, f0: Math.ceil(ts * FPS - 1e-6), intent: { subjects: s.subjects, size: (s.size === 'face' || s.size === 'medium') && !s.crop ? 'full' : s.size, crop: s.crop, angle: s.angle || 'eye', move: s.move === false ? undefined : s.move || { kind: 'push', amount: s.hold ? 0.03 : 0.035, auto: true }, profile: s.profile, back: s.back, foreground: s.foreground, side: s.side, lens: s.lens, line: s.line, cover: s.cover, reaction: s.reaction, newPlace: s.newPlace, elements: s.elements, bias: s.bias, allowOverlap: s.allowOverlap, band: s.band }, purpose: s.purpose, shows: s.shows || [], device: s.device, hold: s.hold, crowd: s.crowd }); tl.shots.at(-1).intent.solo = s.solo;
      if (s.move?.kind === 'snap') tl.sfx.push({ t: ts + (s.move.delay || 0), kind: 'whoosh', gain: 0.7 });
      for (const f of s.fx || []) act({ ...f, t: (f.at !== undefined ? wordT(i, f.at) : ts) + (f.after || 0) }, i, world); });
  }
  tl.worlds.at(-1).t1 = tl.duration;
  // shot end frames
  tl.shots.forEach((s, k) => { s.f1 = (k + 1 < tl.shots.length ? tl.shots[k + 1].f0 : Math.round(tl.duration * FPS)) - 1; if (s.f1 < s.f0 + 3) fail(`shot ${s.id} is only ${s.f1 - s.f0 + 1} frames long`); });
  tl.shots[0].f0 = 0;
  for (const s of tl.shots) if (s.intent.solo !== false) s.hide = Object.keys(tl.characters).filter(x => !s.intent.subjects.includes(x) && !(s.intent.foreground || []).includes(x));   // a shot shows exactly the characters it names; solo:false keeps real bystanders

  // ---- captions: 1-3 word chunks from the voice; key words coloured
  const KEYC = bible.captionColors || ['#ffd21f', '#3fd04b', '#ff5fb0', '#39a7ff']; let kc = 0;
  const FW = new Set("the a an and or but to of in on at for with from by as is was it its his her their my our your you i he she they we that this then so not no".split(' '));   // a chunk never ends on one of these: "AND YOU / INSIDE BEFORE" reads badly
  // the voice timing carries bare words: copy the script's trailing punctuation back on so a chunk can end at a clause
  for (const ln of L) { const toks = (ln.text || '').split(/\s+/).filter(Boolean), norm = x => x.toLowerCase().replace(/[^a-z0-9']/g, ''); let j = 0;
    for (const w of ln.words) { for (let q = j; q < Math.min(toks.length, j + 3); q++) if (norm(toks[q]) === norm(w.word)) { const m = toks[q].match(/[.,?!;:]+$/); if (m && !/[.,?!;:]$/.test(w.word)) w.word += m[0]; j = q + 1; break; } } }
  for (const ln of L) { const W = ln.words; let k = 0; while (k < W.length) { let n = Math.min(2, W.length - k); const endsClause = x => /[.,?!;:]$/.test(x.word), last = () => W[k + n - 1];
      while (k + n < W.length && n < 3 && !endsClause(last()) && FW.has(strip(last().word))) n++;   // extend over trailing function words (up to 3 words)
      if (n === 1 && k + 1 < W.length && !endsClause(W[k]) && W[k].word.length <= 3 && !FW.has(strip(W[k].word))) n = 2;
      const grp = W.slice(k, k + n), nextStart = W[k + n] ? W[k + n].start : ln.end + 0.1, key = grp.findIndex(w => keysOf.includes(strip(w.word)));
      tl.hud.push({ kind: 'caption', t0: grp[0].start, t1: Math.max(grp.at(-1).end, nextStart - 0.01), text: grp.map(w => w.word.replace(/[.,?!"]/g, '')).join(' '), key: key < 0 ? 0 : key, color: key < 0 ? KEYC[0] : KEYC[kc++ % KEYC.length] }); k += n; } }

  // ---------------- actions ----------------
  function act(a, i, world) {
    const { t } = a, id = a.who, ch = id && tl.characters[id]; if (id && !ch) fail(`beat ${i}: action ${a.act} on unknown character "${id}"`);
    if (t < beatT0(i) - 1e-6 || t > beatT1(i) + 1e-6) fail(`beat ${i}: action ${a.act} at ${t.toFixed(2)} s is outside the beat (${beatT0(i).toFixed(2)}-${beatT1(i).toFixed(2)})`);
    switch (a.act) {
      case 'face': if (!EXPRESSIONS.includes(a.v)) fail(`unknown expression "${a.v}"`); faceTo(T, id, a.v, t); break;
      case 'arm': for (const side of a.side === 'both' ? ['L', 'R'] : [a.side]) armPose(T, id, side, a.pose, t); break;
      case 'body': if (STANCES.includes(a.pose)) setStance(id, a.pose, t, a.dur ?? 0.35); else bp(id, a.pose, t, a.dur); break;
      case 'stance': { if (!STANCES.includes(a.pose)) fail(`beat ${i}: unknown stance "${a.pose}" (${STANCES.join(', ')})`); setStance(id, a.pose, t, a.dur ?? 0.4); if (a.pose === 'stand' && T[`${id}.fear`]) T[`${id}.fear`].push({ t: Math.max(t, T[`${id}.fear`].at(-1).t + 1e-3), v: 1, e: 'inOutSine' }, { t: Math.max(t, T[`${id}.fear`].at(-1).t + 1e-3) + 0.5, v: 0, e: 'hold' }); if (a.face) faceTo(T, id, a.face, t); break; }
      case 'peek': {   // lean out past the cover and look, then settle back into the stance
        const d = a.dur ?? 1.0; bp(id, 'peek_' + (a.side || 'R'), t, 0.3); if (a.face) faceTo(T, id, a.face, t); bp(id, 'stand', t + d, 0.3); tl.sfx.push({ t, kind: 'rustle', gain: 0.25 }); break; }
      case 'hide': hide(a, i, world); break;
      case 'turn': { const o = a.to.startsWith?.('toward:') ? pos[a.to.slice(7)] : null, ry = o ? Math.atan2(o.p[0] - pos[id].p[0], o.p[1] - pos[id].p[1]) : a.to; turnTo(T, id, ry, t, a.dur); pos[id].rotY = ry; break; }
      case 'walk': {
        if (stOf(id) !== 'stand') fail(`beat ${i}: ${id} is ${stOf(id)} and cannot walk. Add {act:'stance', who:'${id}', pose:'stand'} first (a posture only changes on purpose).`);
        const [x, z] = mark(world, a.to), from = pos[id].p, u = studM(ch.height_m), w = planWalk({ id, from, to: [x, z], t0: t, u, speed: a.speed ?? (a.run ? 2.8 : 1.4), run: !!a.run });
        if (w.t1 > beatT1(i) + (a.spill ?? 0.0)) fail(`beat ${i}: ${id}'s walk takes ${(w.t1 - t).toFixed(1)} s and ends at ${w.t1.toFixed(1)} s, after the beat ends (${beatT1(i).toFixed(1)} s). Start earlier, shorten it, or raise speed.`);
        const tr = (T[`${id}.rotY`] ||= []), tp = (T[`${id}.pos`] ||= []), r0 = sampleTrack(tr, t) ?? pos[id].rotY;
        step(tr, { t: Math.max(t - 0.35, tr.length ? tr.at(-1).t + 1e-3 : 0), v: r0, e: 'inOutCubic' }, { t, v: w.dir }); tr.push({ t: w.t1 + 1e-3, v: w.dir, e: 'hold' });
        step(tp, { t, v: [from[0], 0, from[1]], e: 'hold' }, { t: w.t1 + 1e-3, v: [x, 0, z], e: 'hold' }); tl.walks.push(w); pos[id].p = [x, z]; pos[id].rotY = w.dir; break; }
      case 'jump': {   // crouch, spring, hang, land; apex_m is the rise of the feet
        if (stOf(id) !== 'stand') fail(`beat ${i}: ${id} is ${stOf(id)} and cannot jump or cheer; stand up first`);
        const d = a.dur || 0.7, lift = (T[`${id}.lift`] ||= []), n = Math.round(d * FPS); bp(id, 'crouch', t - 0.2, 0.2);
        for (let k = 0; k <= n; k++) lift.push({ t: t + (k / n) * d, v: 4 * a.apex_m * (k / n) * (1 - k / n), e: 'linear' }); armPose(T, id, 'L', 'up', t); armPose(T, id, 'R', 'up', t + 0.01);
        bp(id, 'stand', t + d, 0.15); armPose(T, id, 'L', 'down', t + d + 0.1); armPose(T, id, 'R', 'down', t + d + 0.11); tl.sfx.push({ t: t + d, kind: 'thud', gain: 0.6 }); break; }
      case 'grow': { const s = a.to_m / ch.height_m; if (a.gentle) { const tr = (T[`${id}.scale`] ||= []), from = sampleTrack(tr, t) ?? 1; tr.push({ t, v: from, e: 'inOutSine' }, { t: t + a.dur, v: s }); tl.growths.push({ id, t0: t, t1: t + a.dur, to: a.to_m }); } else { const end = grow(T, id, s, t, a.dur); tl.growths.push({ id, t0: t, t1: end, to: a.to_m }); tl.sfx.push({ t, kind: 'rise', gain: 0.8 }); } break; }
      case 'reach': { const tgt = a.target === 'crown' ? propPoint('crown', t + (a.lead ?? 0)) : a.target; armReach(T, id, a.side, tgt, t); if (a.release) armRelease(T, id, a.side, t + a.release); break; }
      case 'speak': { const w0 = wordT(i, a.from, 'start'), w1 = wordT(i, a.to, 'end'), W = L[i].words.filter(w => w.start >= w0 - 1e-6 && w.end <= w1 + 1e-6); tl.speech.push({ who: id, mode: 'dialogue', t0: w0, t1: w1, words: W.map(w => ({ t0: w.start, t1: w.end, text: w.word })) }); break; }
      case 'fx': fx(a, i, world); break;
      case 'prop': stage(a.id, { t0: t, parent: a.parent }); break;
      case 'crown_fly': crownFly(a, i, world); break;
      case 'lamp': tl.lamps.push({ i: a.i ?? 'all', t0: t, t1: t + (a.dur ?? 0.25), to: a.to ?? 0 }); if (a.sfx !== false) tl.sfx.push({ t, kind: a.to === 1 ? 'pop' : 'thud', gain: 0.5 }); break;
      case 'sfx': tl.sfx.push({ t, kind: a.kind, gain: a.gain ?? 1 }); break;
      case 'bed': tl.beds.push({ kind: a.kind, t0: t, t1: t + (a.dur ?? 4), gain: a.gain ?? 1 }); break;
      case 'release': armRelease(T, id, a.side || 'R', t); break;
      case 'fade': tl.hud.push({ kind: 'fade', t0: t, t1: t + (a.dur ?? 0.6), color: a.color }); break;
      case 'flash': tl.hud.push({ kind: 'flash', t0: t, t1: t + (a.dur ?? 0.2), color: a.color, alpha: a.alpha }); tl.sfx.push({ t, kind: 'hit', gain: 0.6 }); break;
      case 'shake': tl.shakes.push({ t0: t, t1: t + (a.dur ?? 0.4), amp: a.amp ?? 0.012 }); tl.sfx.push({ t, kind: 'hit', gain: 0.8 }); break;
      case 'speedlines': tl.hud.push({ kind: 'speedlines', t0: t, t1: t + (a.dur ?? 0.7) }); tl.sfx.push({ t, kind: 'whoosh', gain: 0.6 }); break;
      case 'vignette': tl.hud.push({ kind: 'vignette', t0: t, t1: t + (a.dur ?? 1.2), alpha: a.alpha, color: a.color }); break;
      case 'emote': emote(a, i, world); break;
      case 'badge': tl.hud.push({ kind: 'badge', t0: t, t1: t + (a.dur ?? 1.6), label: a.label, value: a.value, x: a.x ?? 0.5, y: a.y ?? 0.16 }); tl.sfx.push({ t, kind: 'pop', gain: 0.7 }); break;
      default: fail(`beat ${i}: unknown action "${a.act}"`);
    }
  }
  // hide: run to the far side of cover (a collider id, e.g. 'crate'), face the threat point, drop into a deep crouch and stay there until a stance:'stand'.
  // The spot is on the line from the threat through the cover, one body clear of it, so the cover really stands between them (C0 measures this).
  function hide(a, i, world) {
    const { t, who: id } = a, ch = tl.characters[id], cols = worldSets[world].colliders.filter(c => c.id === a.behind); if (!cols.length) fail(`beat ${i}: hide: no cover "${a.behind}" in world ${world}`);
    const x0 = Math.min(...cols.map(c => c.x0)), x1 = Math.max(...cols.map(c => c.x1)), z0 = Math.min(...cols.map(c => c.z0)), z1 = Math.max(...cols.map(c => c.z1)), h = Math.min(...cols.map(c => c.h));
    const P = mark(world, a.from), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, dl = Math.hypot(cx - P[0], cz - P[1]), d = [(cx - P[0]) / dl, (cz - P[1]) / dl];
    const te = Math.min(Math.abs(d[0]) > 1e-6 ? (x1 - x0) / 2 / Math.abs(d[0]) : 1e9, Math.abs(d[1]) > 1e-6 ? (z1 - z0) / 2 / Math.abs(d[1]) : 1e9), k = te + (a.clear ?? 0.5), off = a.offset ?? 0;
    const spot = [cx + d[0] * k - d[1] * off, cz + d[1] * k + d[0] * off], u = studM(ch.height_m), cl = a.clear ?? 0.5;
    for (let n = 0; n < 40 && spot[0] > x0 - cl * 0.7 && spot[0] < x1 + cl * 0.7 && spot[1] > z0 - cl * 0.7 && spot[1] < z1 + cl * 0.7; n++) { spot[0] += d[0] * 0.1; spot[1] += d[1] * 0.1; }   // a lateral offset must never push someone into the cover
    if (stOf(id) !== 'stand') fail(`beat ${i}: ${id} is already ${stOf(id)}; hide starts from standing`);
    const w = planWalk({ id, from: pos[id].p, to: spot, t0: t, u, speed: a.speed ?? 2.8, run: a.run !== false }); if (process.env.DBG) console.log('hide', id, 'from', pos[id].p, 'spot', spot, 'D', w.D, 't', t, 't1', w.t1);
    if (w.t1 + 0.5 > beatT1(i)) fail(`beat ${i}: ${id} needs ${(w.t1 - t).toFixed(1)} s to reach cover; it ends at ${w.t1.toFixed(1)} s after the beat ends (${beatT1(i).toFixed(1)} s). Start earlier or hide closer.`);
    const tr = (T[`${id}.rotY`] ||= []), tp = (T[`${id}.pos`] ||= []), r0 = sampleTrack(tr, t) ?? pos[id].rotY;
    step(tr, { t: Math.max(t - 0.35, tr.length ? tr.at(-1).t + 1e-3 : 0), v: r0, e: 'inOutCubic' }, { t, v: w.dir }); tr.push({ t: w.t1 + 1e-3, v: w.dir, e: 'hold' });
    step(tp, { t, v: [pos[id].p[0], 0, pos[id].p[1]], e: 'hold' }, { t: w.t1 + 1e-3, v: [spot[0], 0, spot[1]], e: 'hold' }); tl.walks.push(w);
    // default facing: the threat; a.facing (rotY) lets the plan face the camera side instead
    const face = a.facing ?? Math.atan2(P[0] - spot[0], P[1] - spot[1]); turnTo(T, id, face, w.t1 + 0.02, 0.3); pos[id].p = spot; pos[id].rotY = face;
    faceTo(T, id, a.face || 'scared', w.t1); setStance(id, a.stance || 'crouch', w.t1, 0.35); (T[`${id}.fear`] ||= []).push({ t: w.t1, v: 0, e: 'inOutSine' }, { t: w.t1 + 0.6, v: 1, e: 'hold' }); armPose(T, id, 'L', a.arms || 'down', w.t1 + 0.1); armPose(T, id, 'R', a.arms || 'down', w.t1 + 0.11);
    tl.sfx.push({ t: w.t1, kind: 'rustle', gain: 0.35 }); tl.hides.push({ who: id, behind: a.behind, from: P, spot, cover: [x0, z0, x1, z1, h], world, t0: w.t1 + 0.4 });
  }
  // Emotes: one word in the scene file becomes a whole-body reaction (face + body + arms + hop), in time order, and returns to standing after `dur`.
  function emote(a, i, world) {
    const { t, who: id } = a, d = a.dur ?? 0.9, rest = (sides = ['L', 'R']) => { bp(id, 'stand', t + d, 0.2); for (const sd of sides) armPose(T, id, sd, 'down', t + d); };   // return only the limbs the emote used
    switch (a.kind) {
      case 'shock': faceTo(T, id, 'shock', t); bp(id, 'stagger', t, 0.12); armPose(T, id, 'L', 'up', t); armPose(T, id, 'R', 'up', t); tl.sfx.push({ t, kind: 'pop', gain: 0.6 }); rest(); break;
      case 'recoil': faceTo(T, id, 'scared', t); bp(id, 'lean_back', t, 0.1); armPose(T, id, 'L', 'stop', t); armPose(T, id, 'R', 'stop', t); rest(); break;
      case 'cheer': faceTo(T, id, 'grin', t); act({ act: 'jump', who: id, t, apex_m: a.apex_m ?? 0.35, dur: Math.max(0.6, d - 0.2) }, i, world); break;
      case 'hop': act({ act: 'jump', who: id, t, apex_m: a.apex_m ?? 0.2, dur: d }, i, world); break;
      case 'laugh': faceTo(T, id, 'laugh', t); bp(id, 'lean_back', t, 0.15); oscillate(T, id + '.j.chest', 0, 0.1, 4, t + 0.15, Math.max(1, Math.round(d * 4 - 1))); bp(id, 'stand', t + d + 0.1, 0.2); break;
      case 'knock': faceTo(T, id, 'worried', t); bp(id, 'lean_fwd', t, 0.15); armPose(T, id, a.side || 'R', 'hold_out', t); oscillate(T, id + '.j.shoulder' + (a.side || 'R'), 0, 0.3, 4, t + 0.5, Math.max(2, Math.round(d * 4 - 2))); bp(id, 'stand', t + d + 0.5, 0.2); armPose(T, id, a.side || 'R', 'down', t + d + 0.5); break;
      case 'tremble': faceTo(T, id, 'scared', t); bp(id, 'cower', t, 0.2); oscillate(T, id + '.j.chest', 2, 0.04, 7, t + 0.2, Math.max(2, Math.round(d * 7 - 1))); bp(id, 'stand', t + d + 0.3, 0.3); break;
      case 'cower': faceTo(T, id, 'scared', t); bp(id, 'cower', t, 0.25); armPose(T, id, 'L', 'cover_face', t); armPose(T, id, 'R', 'cover_face', t); rest(); break;
      case 'freeze': faceTo(T, id, a.face || 'scared', t); bp(id, 'lean_back', t, 0.1); armPose(T, id, 'L', 'stop', t); armPose(T, id, 'R', 'stop', t); rest(); break;
      case 'gulp': faceTo(T, id, 'worried', t); oscillate(T, id + '.j.neck', 0, 0.2, 4, t, 1); break;
      case 'sob': faceTo(T, id, 'cry', t); bp(id, 'slouch', t, 0.25); oscillate(T, id + '.j.chest', 0, 0.06, 3.5, t + 0.25, Math.max(2, Math.round(d * 3.5 - 1))); bp(id, 'stand', t + d + 0.3, 0.3); break;
      case 'nod': oscillate(T, id + '.j.neck', 0, 0.28, 3, t, 2); break;
      case 'shake_head': oscillate(T, id + '.j.neck', 1, 0.5, 3, t, 2); break;
      case 'point': faceTo(T, id, a.face || 'determined', t); bp(id, 'lean_fwd', t, 0.15); armPose(T, id, a.side || 'R', 'point', t); rest([a.side || 'R']); break;
      case 'think': faceTo(T, id, 'thinking', t); armPose(T, id, a.side || 'R', 'on_chin', t); bp(id, 'tilt', t, 0.2); rest([a.side || 'R']); break;
      case 'proud': faceTo(T, id, 'proud', t); bp(id, 'proud', t, 0.2); armPose(T, id, a.side || 'R', 'hand_on_chest', t); rest([a.side || 'R']); break;
      case 'facepalm': faceTo(T, id, 'annoyed', t); armPose(T, id, a.side || 'R', 'cover_face', t); bp(id, 'slouch', t, 0.2); rest([a.side || 'R']); break;
      case 'wave': faceTo(T, id, 'happy', t); armPose(T, id, a.side || 'R', 'wave_up', t); oscillate(T, id + '.j.shoulder' + (a.side || 'R'), 2, 0.3, 3, t + 0.5, 3); armPose(T, id, a.side || 'R', 'down', t + Math.max(d, 1.7)); break;
      default: fail(`beat ${i}: unknown emote "${a.kind}"`);
    }
  }
  function fx(a, i, world) {
    const e = { kind: a.kind, t0: a.t, t1: a.t + (a.dur ?? 1) }, o = origin[world];
    if (a.kind === 'wind') Object.assign(e, { strength: a.strength ?? 0.8, dir: a.dir ?? [1, 0], centre: [o[0] + (a.centre?.[0] ?? 0), a.centre?.[1] ?? 5, o[2] + (a.centre?.[2] ?? 0)], half: a.half ?? [30, 8, 25], seed: a.seed ?? i }), tl.sfx.push({ t: a.t, kind: 'gust', gain: 0.55 });
    else if (a.at?.char) { Object.assign(e, { at: charPoint(tl, a.at.char, a.t, a.at.y ?? 1) }); } else if (a.at?.prop) e.follow = a.at.prop; else if (a.at) e.at = [a.at[0] + o[0], a.at[1], a.at[2] + o[2]];
    for (const k of ['count', 'life', 'size', 'color', 'spread', 'up']) if (a[k] !== undefined) e[k] = a[k];
    if (a.follow) e.follow = a.follow;
    tl.effects.push(e); if (a.kind === 'sparkle') tl.sfx.push({ t: a.t, kind: 'sparkle', gain: 0.5 }); if (a.kind === 'hearts') tl.sfx.push({ t: a.t, kind: 'pop', gain: 0.5 }); if (a.kind === 'poof') tl.sfx.push({ t: a.t, kind: 'poof', gain: 0.6 });
  }
  function stage(id, st) { const p = (tl.props[id] ||= { kind: id, size_m: bible.props[id].size_m, stages: [] }); p.stages.push(st); p.stages.sort((x, y) => x.t0 - y.t0); }
  function propPoint(id, t) {   // where the prop is at time t (resolved through rigs in node)
    const B = makeBoxes(tl, worldSets); return B.propAt(id, t);
  }
  function crownFly(a, i, world) {
    const t0 = a.t, t1 = t0 + a.dur, o = origin[world], dir = a.wind_dir ?? [1, 0], from = charPoint(tl, a.from_char, t0, 1.0), L = worldSets[world].landmarks[a.to_landmark];
    if (!L) fail(`crown_fly: no landmark "${a.to_landmark}" in ${world}`);
    const end = [o[0] + L.at[0], L.topY + 0.05, o[2] + L.at[1]], up = a.arc ?? 4, pts = [{ t: t0, p: from }, { t: t0 + a.dur * 0.18, p: [from[0] + dir[0] * 1.2, from[1] + 1.5, from[2] + dir[1] * 1.2] },
      { t: t0 + a.dur * 0.5, p: [(from[0] + end[0]) / 2 + dir[0] * 1.5, Math.max(from[1], end[1]) + up, (from[2] + end[2]) / 2 + dir[1] * 1.5] }, { t: t0 + a.dur * 0.85, p: [end[0] + dir[0] * 0.2, end[1] + 1.2, end[2] + dir[1] * 0.2] }, { t: t1, p: end }];
    stage('crown', { t0, t1, path: pts, spin: a.spin ?? 2 }); stage('crown', { t0: t1, parent: { landmark: a.to_landmark, socket: 'crown' } });
    tl.effects.push({ kind: 'trail', t0, t1, count: 24, life: 0.5, size: 0.35, follow: 'crown' }); tl.sfx.push({ t: t1, kind: 'ding', gain: 0.6 });
  }
  // starting stage for props declared in the bible
  for (const [id, p] of Object.entries(bible.props || {})) if (p.start) stage(id, { t0: 0, parent: p.start });
  return tl;
}

// ---- build per-world sets once, then solve cameras shot by shot
export const solveCameras = (tl, worldSets) => compileCameras(tl, s => ({ lanes: worldSets[s.world].lanes, colliders: worldSets[s.world].colliders }), worldSets);

// Put every caption where no head is: tries lower third first, then the bottom edge, then the top; written into hud items as `y` (fraction of frame height from the top).
export function placeCaptions(tl, worldSets) {
  const B = makeBoxes(tl, worldSets, true), cands = [0.70, 0.78, 0.62, 0.86, 0.24, 0.16];
  for (const cap of tl.hud.filter(h => h.kind === 'caption')) {
    let best = null, bestScore = 1e9;
    for (const y of cands) { let hits = 0, n = 0; for (let t = cap.t0; t <= cap.t1 + 1e-6; t += 1 / 6) { const f = Math.min(Math.round(t * tl.fps), tl.shots.at(-1).f1), k = tl.tracks['cam.pos'] && sampleCamFor(tl, f); if (!k) continue; n++;
        const c = camFrameOf(k), yc = 1 - 2 * y; for (const [id, e] of Object.entries(B.at(f))) { if (e.landmark) continue; const hb = screenBoxOf(c, e.head); if (hb && hb.y1 > yc - 0.09 && hb.y0 < yc + 0.09 && hb.x1 > -1 && hb.x0 < 1) hits++; } }
      const score = hits * 10 + cands.indexOf(y); if (score < bestScore) { bestScore = score; best = y; } }
    cap.y = best;
  }
}
import { sampleCamera } from './timeline.js'; import { camFrame, screenBox, corners } from './camera.js';
const sampleCamFor = (tl, f) => sampleCamera(tl, f / tl.fps), camFrameOf = k => camFrame(k.pos, k.target, k.fov);
const screenBoxOf = (c, box) => { const b = screenBox(c, corners(box)); return b.valid ? b : null; };
