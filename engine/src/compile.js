// Compiler: story package (bible + beats + scene + voice timing) -> timeline.json, with cuts on words and every gesture, effect and shot placed.
// It refuses plans that cannot be true (teleports, unknown names, an action before its beat). Facts are checked by critics/c2_logic.mjs.
import * as THREE from 'three';
import { buildSet, CAR_DOOR, GLB_SIZES } from './world.js';
import { planWalk, armPose, armReach, armRelease, bodyPose, faceTo, grow, turnTo, oscillate, push, POSES } from './anim.js';
import { ARM } from './units.js';
import { expandEvents } from './director.js';
import { sampleTrack, sampleCharacter } from './timeline.js';
import { studM } from './units.js';
import { EXPRESSIONS } from './face.js';
import { compileCameras } from './compile_camera.js';
import { makeBoxes } from './boxes.js';
import fs from 'node:fs';
import './classic/dom-shim.js';
import { BODIES } from './classic/classic.js';

const FPS = 30, GAP = 0.16, LEAD = 2 / FPS;
try { Object.assign(GLB_SIZES, JSON.parse(fs.readFileSync(new URL('../props/glb/sizes.json', import.meta.url)))); } catch { /* no GLB props built yet */ }
let LIB; const expandLib = s => { if (!s.lib) return s; LIB ||= JSON.parse(fs.readFileSync(new URL('../../skills/roblox-story-studio/data/shot_library.json', import.meta.url))); const r = LIB[s.lib]; if (!r || s.lib.startsWith('_')) fail(`unknown shot lib "${s.lib}" (use ${Object.keys(LIB).filter(k => !k.startsWith('_')).join('|')})`); const { _why, ...rec } = r; return { ...rec, ...s, move: s.move === undefined ? rec.move : (s.move && rec.move && typeof s.move === 'object' ? { ...rec.move, ...s.move } : s.move) }; };
const strip = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const fail = (m) => { throw new Error('compile: ' + m); };
const only = (a, i, keys) => { const ok = ['act', 'at', 'at_t', 'after', 't', ...keys]; for (const k in a) if (!ok.includes(k)) fail(`beat ${i}: ${a.act} has unknown field "${k}" (known: ${ok.slice(1).join(', ')})`); };   // the fx acts refuse typos instead of ignoring them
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

const ANGLES = ['eye', 'low', 'high', 'ots', 'top', 'ground'], LENSES = ['wide', 'normal', 'long', 'macro'];   // shot words; a numeric lens stays a focal length for the solver, a lens word is carried for the critics only
export function compile({ bible, beats, scene, timing }, worldSets) {
  const T0 = {}; const tl = { fps: FPS, duration: 0, worlds: [], characters: {}, tracks: T0, walks: [], growths: [], speech: [], effects: [], props: {}, hud: [], shots: [], sfx: [], notes: [], shakes: [], beats: [], lamps: [], beds: [], music: scene.music || { mood: 'warm' } };
  tl.posture = {}; tl.propActs = []; tl.hides = []; tl.doors = []; tl.tints = []; tl.doorShake = []; tl.contacts = []; tl.events = []; tl.ir = scene.beats.map(b => ({ beat: b.beat, ir: b.ir, expect: b.expect }));
  tl.profile = bible.profile || 'comedy'; tl.pace = bible.pace || null; const L = timing.lines; if (L.length !== beats.length) fail(`voice has ${L.length} lines, beats has ${beats.length}`);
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
  let primCache; const prim = new Proxy({}, { get: (_, k) => (primCache ||= mkPrim())[k] });   // primitives are defined below the main loop (function hoisting)
  const speakers = [], evShots = []; let curWorld = null, worldStart = 0;
  // ---- posture state: a stance (stand, crouch, deep_crouch, kneel, sit) lasts until an explicit stance change. Every later pose, emote and gesture is merged
  // with it, so nothing can silently stand a crouching character up. Walks and jumps need a standing character.
  const STANCES = ['stand', 'crouch', 'deep_crouch', 'kneel', 'sit'], stance = {}, seated = {}, stOf = id => stance[id] || 'stand';
  const stPose = {};   // a stance's pose as set (a seated sit carries its own pelvis height), so later poses merge with it
  const setStance = (id, name, t, dur = 0.35, p = POSES.body[name]) => { stance[id] = name; stPose[id] = p; (tl.posture[id] ||= []).push({ t, pose: name }); return bodyPose(T, id, p, t, dur); };
  const bp = (id, name, t, dur) => {
    const s0 = stOf(id); if (s0 === 'stand') return bodyPose(T, id, name, t, dur);
    const sp = stPose[id] || POSES.body[s0], b0 = POSES.body[name]; if (!b0) fail(`unknown body pose "${name}"`);
    const add = (u, v) => (u || v ? [0, 1, 2].map(k => (u?.[k] || 0) + (v?.[k] || 0)) : undefined);
    return bodyPose(T, id, { ...b0, pelvisY: sp.pelvisY, hipL: sp.hipL, hipR: sp.hipR, chest: add(sp.chest, b0.chest), neck: b0.neck }, t, dur);
  };

  // props start where the bible says: on a character's socket, or lying at a world position [x, y, z]
  for (const [id, p] of Object.entries(bible.props || {})) if (p.start) stage(id, p.start.world ? { t0: 0, world: p.start.world } : { t0: 0, parent: p.start });
  for (const [id, p] of Object.entries(bible.props || {})) if (p.lit !== undefined && p.start) litKey(id, 0, p.lit, 0);   // bible lit: true | 0..1, a practical light from frame 0
  for (let i = 0; i < beats.length; i++) {
    const b = scene.beats.find(x => x.beat === i); if (!b) fail(`scene has no entry for beat ${i}`);
    const t0 = beatT0(i), t1 = beatT1(i), world = b.world; tl.beats.push({ i, t0, t1, peak: !!b.peak, job: beats[i].job }); { const gr = b.grade ?? beats[i].grade; if (gr) (tl.grades ||= []).push({ beat: i, t0, t1, look: gr }); } if (!scene.worlds[world]) fail(`beat ${i}: unknown world "${world}"`);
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
    const own = (b.shots || []).map((s, k) => ({ s, ts: Math.max(t0, wordT(i, s.at, 'start') - LEAD), own: true })), gen = evShots.splice(0).map(e => ({ s: e.s, ts: Math.max(t0, e.t) }));
    for (const o of [...own, ...gen]) o.s = expandLib(o.s);
    const list = [...own, ...gen].sort((x, y) => x.ts - y.ts); if (!list.length) fail(`beat ${i}: no shots (give the beat shots or an event that makes them)`);
    list[0].ts = t0; for (let q = 1; q < list.length; q++) if (list[q].ts < list[q - 1].ts + 0.45) list[q].ts = list[q - 1].ts + 0.45;   // a shot is at least 0.45 s long
    for (const { s } of list) { if (s.angle && !ANGLES.includes(s.angle)) fail(`beat ${i}: shot angle "${s.angle}" (use ${ANGLES.join('|')})`); if (typeof s.lens === 'string' && !LENSES.includes(s.lens)) fail(`beat ${i}: shot lens "${s.lens}" (use ${LENSES.join('|')} or a focal length in mm)`); }
    list.forEach(({ s, ts }, k) => { tl.shots.push({ id: `b${i}s${k}`, beat: i, world, t0: ts, f0: Math.ceil(ts * FPS - 1e-6), intent: { subjects: s.subjects, size: (s.size === 'face' || s.size === 'medium') && !s.crop ? 'full' : s.size, sizeWritten: s.size, crop: s.crop, angle: s.angle || 'eye', move: s.move === false ? undefined : (s.move?.beat ? { ...s.move, land: Math.max(0.3, wordT(i, s.move.beat, 'start') - ts) } : s.move) || (s.size === 'wide' || s.size === 'landmark' ? { kind: 'arc', amount: k % 2 ? 7 : -7, auto: true } : { kind: 'push', amount: s.hold ? 0.03 : 0.035, auto: true }), insert: s.insert, anchor: s.anchor, profile: s.profile, back: s.back, foreground: s.foreground, side: s.side, lens: typeof s.lens === 'number' ? s.lens : undefined, lensKind: typeof s.lens === 'string' ? s.lens : 'normal', land: s.land, why: s.why, scale: !!s.scale, line: s.line, cover: s.cover, reaction: s.reaction, newPlace: s.newPlace, elements: s.elements, bias: s.bias, allowOverlap: s.allowOverlap, band: s.band, roll: s.roll, pitchUp: s.pitchUp, symmetric: s.symmetric, lib: s.lib }, purpose: s.purpose, tag: s.tag, whip: s.whip, shows: s.shows || [], device: s.device, hold: s.hold, crowd: s.crowd }); tl.shots.at(-1).intent.solo = s.solo;
      if (s.move?.kind === 'snap') tl.sfx.push({ t: ts + (s.move.delay || 0), kind: 'whoosh', gain: 0.7 });
      for (const f of s.fx || []) act({ ...f, t: (f.at !== undefined ? wordT(i, f.at) : ts) + (f.after || 0) }, i, world); });
  }
  tl.worlds.at(-1).t1 = tl.duration;
  // series tag + end card (bible.part = {n}, bible.end_card = {text, sub?}): "PART N" on the first 3.6 s, the end card on the last 2.4 s
  if (bible.part?.n) tl.hud.push({ kind: 'tag', t0: 0.15, t1: Math.min(3.8, tl.duration), text: `Part ${bible.part.n}` });
  if (bible.end_card) tl.hud.push({ kind: 'endcard', t0: Math.max(0, tl.duration - 2.4), t1: tl.duration, text: bible.end_card.text || `Part ${(bible.part?.n || 1) + 1} soon`, sub: bible.end_card.sub ?? 'Follow for part ' + ((bible.part?.n || 1) + 1) });
  tl.look = bible.look || null; tl.pace = bible.pace || null; if (scene.worlds) for (const w of tl.worlds) { if (scene.worlds[w.id]?.look) w.look = scene.worlds[w.id].look; if (scene.worlds[w.id]?.rim !== undefined) w.rim = scene.worlds[w.id].rim; }   // rim: multiplier on the mood's back light (it lights the ground around the feet pale blue at full strength)
  // whip blur on the cut INTO a shot flagged whip:true (a cut to a threat): smears the last 3 frames of the old shot and the first 3 of the new one, with a whoosh. dir alternates left/right.
  tl.whips = []; tl.shots.forEach((sh, k) => { if (sh.whip && k > 0) { tl.whips.push({ f: sh.f0, dir: [tl.whips.length % 2 ? -1 : 1, 0], len: 0.11 }); tl.sfx.push({ t: sh.f0 / FPS - 0.08, kind: 'whoosh', gain: 0.8 }); } });
  // shot end frames
  tl.shots.forEach((s, k) => { s.f1 = (k + 1 < tl.shots.length ? tl.shots[k + 1].f0 : Math.round(tl.duration * FPS)) - 1; if (s.f1 < s.f0 + 3) fail(`shot ${s.id} is only ${s.f1 - s.f0 + 1} frames long`); });
  tl.shots[0].f0 = 0;
  for (const s of tl.shots) if (s.intent.solo !== false) s.hide = Object.keys(tl.characters).filter(x => !s.intent.subjects.includes(x) && !(s.intent.foreground || []).includes(x));   // a shot shows exactly the characters it names; solo:false keeps real bystanders

  // ---- captions: 1-3 word chunks from the voice; key words coloured
  tl.hud.push(...captionChunks(L, keysOf, bible.captionColors, { style: bible.caption_style, roles: bible.caption_roles, colors: bible.caption_colors, speech: tl.speech }));   // style presets: phrase (default) | oneword | caps_dialogue

  // ---------------- actions ----------------
  function act(a, i, world) {
    const { t } = a, id = Array.isArray(a.who) ? undefined : a.who, ch = id && tl.characters[id]; if (id && !ch) fail(`beat ${i}: action ${a.act} on unknown character "${id}"`);
    if (t < beatT0(i) - 1e-6 || t > beatT1(i) + 1e-6) fail(`beat ${i}: action ${a.act} at ${t.toFixed(2)} s is outside the beat (${beatT0(i).toFixed(2)}-${beatT1(i).toFixed(2)})`);
    if (['prop', 'pickup', 'crown_fly'].includes(a.act)) tl.propActs.push({ id: a.id || a.prop || 'crown', act: a.act, t0: t, t1: t + (a.act === 'pickup' ? 1.3 : a.dur ?? 0.3) });   // C11 PROP_STATE: a prop's owner or light changes only inside one of these
    switch (a.act) {
      case 'face': if (!EXPRESSIONS.includes(a.v)) fail(`unknown expression "${a.v}"`); faceTo(T, id, a.v, t); break;
      case 'arm': for (const side of a.side === 'both' ? ['L', 'R'] : [a.side]) armPose(T, id, side, a.pose, t); break;
      case 'body': if (STANCES.includes(a.pose)) setStance(id, a.pose, t, a.dur ?? 0.35); else bp(id, a.pose, t, a.dur); break;
      case 'event': { const io = { t: a.t, act: (x) => { const ex = { ...x, t: x.t ?? a.t }; act(ex, i, world); return ex.__end ?? ex.t; }, hidEnd: id => tl.hides.filter(h => h.who === id).at(-1).t0, shot: (t, intent) => evShots.push({ t, s: intent }), legEnds: (id, t0) => tl.walks.filter(w => w.id === id && w.t0 >= t0 - 0.2).map(w => w.t1) }; const end = expandEvents(a, io); if (end > beatT1(i) + 0.25) fail(`beat ${i}: event ${a.ev} runs until ${end.toFixed(1)} s but the beat ends at ${beatT1(i).toFixed(1)} s. Give the line more pad (beats.json "pad": seconds of silence) or shorten the action.`); tl.events.push({ kind: a.ev, t0: a.t, t1: end, who: a.who, world }); a.__end = end; break; }
      case 'approach': { prim.approach(a, i, world); break; }
      case 'opendoor': { prim.opendoor(a, i, world); break; }
      case 'knock': { prim.knock(a, i, world); break; }
      case 'rattle': { prim.rattle(a, i, world); break; }
      case 'door': { prim.door(a, i, world); break; }
      case 'closedoor': { const x = { ...a, to: 0 }; prim.door(x, i, world); a.__end = x.__end; break; }
      case 'lookat': { prim.lookat(a, i, world); break; }
      case 'hear': { prim.hear(a, i, world); break; }
      case 'pickup': { prim.pickup(a, i, world); break; }
      case 'stance': { if (!STANCES.includes(a.pose)) fail(`beat ${i}: unknown stance "${a.pose}" (${STANCES.join(', ')})`);
        if (a.pose === 'sit' && a.on) sitOn(a, i, world); else { if (seated[id]) standUp(id, t); setStance(id, a.pose, t, a.dur ?? 0.4); }
if (a.pose === 'stand' && T[`${id}.fear`]) T[`${id}.fear`].push({ t: Math.max(t, T[`${id}.fear`].at(-1).t + 1e-3), v: 1, e: 'inOutSine' }, { t: Math.max(t, T[`${id}.fear`].at(-1).t + 1e-3) + 0.5, v: 0, e: 'hold' }); if (a.face) faceTo(T, id, a.face, t); break; }
      case 'peek': {   // lean out past the cover and look, then settle back into the stance
        const d = a.dur ?? 1.0; bp(id, 'peek_' + (a.side || 'R'), t, 0.3); if (a.face) faceTo(T, id, a.face, t); bp(id, 'stand', t + d, 0.3); tl.sfx.push({ t, kind: 'rustle', gain: 0.25 }); a.__end = t + d + 0.35; break; }
      case 'hide': hide(a, i, world); break;
      case 'turn': { const o = a.to.startsWith?.('toward:') ? pos[a.to.slice(7)] : null, ry = o ? Math.atan2(o.p[0] - pos[id].p[0], o.p[1] - pos[id].p[1]) : a.to; turnTo(T, id, ry, t, a.dur); pos[id].rotY = ry; break; }
      case 'walk': {
        if (stOf(id) !== 'stand') fail(`beat ${i}: ${id} is ${stOf(id)} and cannot walk. Add {act:'stance', who:'${id}', pose:'stand'} first (a posture only changes on purpose).`);
        const [x, z] = mark(world, a.to), from = pos[id].p, u = studM(ch.height_m), w = planWalk({ id, from, to: [x, z], t0: t, u, speed: a.speed ?? (a.run ? 2.8 : 1.4), run: !!a.run });
        if (w.t1 > beatT1(i) + (a.spill ?? 0.0)) fail(`beat ${i}: ${id}'s walk takes ${(w.t1 - t).toFixed(1)} s and ends at ${w.t1.toFixed(1)} s, after the beat ends (${beatT1(i).toFixed(1)} s). Start earlier, shorten it, or raise speed.`);
        const tr = (T[`${id}.rotY`] ||= []), tp = (T[`${id}.pos`] ||= []), r0 = sampleTrack(tr, t) ?? pos[id].rotY;
        step(tr, { t: Math.max(t - 0.35, tr.length ? tr.at(-1).t + 1e-3 : 0), v: r0, e: 'inOutCubic' }, { t, v: w.dir }); tr.push({ t: w.t1 + 1e-3, v: w.dir, e: 'hold' });
        step(tp, { t, v: [from[0], 0, from[1]], e: 'hold' }, { t: w.t1, v: [x, 0, z], e: 'hold' }); tl.walks.push(w); pos[id].p = [x, z]; pos[id].rotY = w.dir; break; }
      case 'jump': {   // crouch, spring, hang, land; apex_m is the rise of the feet
        if (stOf(id) !== 'stand') fail(`beat ${i}: ${id} is ${stOf(id)} and cannot jump or cheer; stand up first`);
        const d = a.dur || 0.7, lift = (T[`${id}.lift`] ||= []), n = Math.round(d * FPS); bp(id, 'crouch', t - 0.2, 0.2);
        for (let k = 0; k <= n; k++) lift.push({ t: t + (k / n) * d, v: 4 * a.apex_m * (k / n) * (1 - k / n), e: 'linear' }); armPose(T, id, 'L', 'up', t); armPose(T, id, 'R', 'up', t + 0.01);
        bp(id, 'stand', t + d, 0.15); armPose(T, id, 'L', 'down', t + d + 0.1); armPose(T, id, 'R', 'down', t + d + 0.11); tl.sfx.push({ t: t + d, kind: 'thud', gain: 0.6 }); break; }
      case 'grow': { const s = a.to_m / ch.height_m; if (a.gentle) { const tr = (T[`${id}.scale`] ||= []), from = sampleTrack(tr, t) ?? 1; tr.push({ t, v: from, e: 'inOutSine' }, { t: t + a.dur, v: s }); tl.growths.push({ id, t0: t, t1: t + a.dur, to: a.to_m }); } else { const end = grow(T, id, s, t, a.dur); tl.growths.push({ id, t0: t, t1: end, to: a.to_m }); tl.sfx.push({ t, kind: 'rise', gain: 0.8 }); } break; }
      case 'reach': { let tgt = a.target === 'crown' ? propPoint('crown', t + (a.lead ?? 0)) : a.target; if (typeof tgt === 'string' && tgt !== 'crown') { const lm = worldSets[world].landmarks?.[tgt]; if (!lm?.at) fail(`beat ${i}: reach target "${tgt}" is not a landmark of ${world}`); tgt = [lm.at[0] + origin[world][0], (lm.topY ?? 2) - (lm.height_m ?? 1) / 2, lm.at[1] + origin[world][2]]; } armReach(T, id, a.side, tgt, t); if (a.release) armRelease(T, id, a.side, t + a.release); break; }   // target: a world point, or a landmark id (clock, chapel_door, lamp4): the hand aims at its middle
      case 'speak': { const w0 = wordT(i, a.from, 'start'), w1 = wordT(i, a.to, 'end'), W = L[i].words.filter(w => w.start >= w0 - 1e-6 && w.end <= w1 + 1e-6); tl.speech.push({ who: id, mode: 'dialogue', t0: w0, t1: w1, words: W.map(w => ({ t0: w.start, t1: w.end, text: w.word })) }); break; }
      case 'fx': fx(a, i, world); break;
      case 'prop': if (a.world || a.parent) stage(a.id, a.world ? { t0: t, world: a.world } : { t0: t, parent: a.parent }); if (a.lit !== undefined) litKey(a.id, t, a.lit, a.dur ?? 0.3); break;   // lit: true|false|0..1 ramps the prop's light over dur
      case 'crown_fly': crownFly(a, i, world); break;
      case 'lamp': tl.lamps.push({ i: a.i ?? 'all', t0: t, t1: t + (a.dur ?? 0.25), to: a.to ?? 0 }); if (a.sfx !== false) tl.sfx.push({ t, kind: a.to === 1 ? 'pop' : 'thud', gain: 0.5 }); break;
      case 'sfx': tl.sfx.push({ t, kind: a.kind, gain: a.gain ?? 1 }); break;
      case 'bed': tl.beds.push({ kind: a.kind, t0: t, t1: t + (a.dur ?? 4), gain: a.gain ?? 1 }); break;
      case 'release': armRelease(T, id, a.side || 'R', t); break;
      case 'fade': tl.hud.push({ kind: 'fade', t0: t, t1: t + (a.dur ?? 0.6), color: a.color }); break;
      case 'flash': tl.hud.push({ kind: 'flash', t0: t, t1: t + (a.dur ?? 0.2), color: a.color, alpha: a.alpha }); tl.sfx.push({ t, kind: 'hit', gain: 0.6 }); break;
      case 'shake': tl.shakes.push({ t0: t, t1: t + (a.dur ?? 0.4), amp: a.amp ?? 0.012 }); tl.sfx.push({ t, kind: 'hit', gain: 0.8 }); break;
      case 'speedlines': tl.hud.push({ kind: 'speedlines', t0: t, t1: t + (a.dur ?? 0.7) }); tl.sfx.push({ t, kind: 'whoosh', gain: 0.6 }); break;
      case 'tint': tl.tints.push({ mat: a.mat, t0: t, t1: t + (a.dur ?? 0.6), color: a.color || [1, 0.1, 0.08], i: a.intensity ?? 2.2 }); break;   // a named material (clock_glow, chapel_glow...) fades to a colour: the object itself changes, not the whole frame
      case 'wash': tl.hud.push({ kind: 'wash', t0: t, t1: t + (a.dur ?? 1.4), color: a.color || [1, 0.15, 0.12], alpha: a.alpha ?? 0.55 }); break;   // a sustained colour wash (red at the climax)
      case 'vignette': tl.hud.push({ kind: 'vignette', t0: t, t1: t + (a.dur ?? 1.2), alpha: a.alpha, color: a.color }); break;
      case 'emote': emote(a, i, world); break;
      case 'badge': tl.hud.push({ kind: 'badge', t0: t, t1: t + (a.dur ?? 1.6), label: a.label, value: a.value, x: a.x ?? 0.5, y: a.y ?? 0.16 }); tl.sfx.push({ t, kind: 'pop', gain: 0.7 }); break;
      case 'aura': { only(a, i, ['who', 'dur', 'color', 'scale', 'intensity']); if (!ch) fail(`beat ${i}: aura needs who (a character id)`); if (!(typeof a.color === 'string' && /^#[0-9a-f]{6}$/i.test(a.color))) fail(`beat ${i}: aura color must be "#rrggbb", got ${JSON.stringify(a.color)}`);
        (tl.auras ||= []).push({ who: id, t0: t, t1: a.dur ? t + a.dur : tl.duration, color: a.color, scale: a.scale ?? 1.5, i: Math.min(1, Math.max(0, a.intensity ?? 1)) }); tl.sfx.push({ t, kind: 'rise', gain: 0.4 }); break; }   // a glow around the body; no dur = to the end of the film
      case 'impact': { only(a, i, ['power']); const pw = a.power ?? 1, o = origin[world]; let p;
        if (Array.isArray(a.at)) p = [a.at[0] + o[0], a.at[1], a.at[2] + o[2]];
        else if (a.at?.who) { const PART = { head: c => c.head, torso: c => c.joints.chest, handL: c => c.sockets.handL, handR: c => c.sockets.handR }; if (!tl.characters[a.at.who]) fail(`beat ${i}: impact on unknown character "${a.at.who}"`); if (!PART[a.at.part ?? 'torso']) fail(`beat ${i}: impact part must be ${Object.keys(PART).join('|')}, got "${a.at.part}"`);
          const c = makeBoxes(tl, worldSets).chars[a.at.who]; c.apply(sampleCharacter(tl, a.at.who, t)); p = PART[a.at.part ?? 'torso'](c).getWorldPosition(new THREE.Vector3()).toArray(); }
        else fail(`beat ${i}: impact needs at: [x,y,z] or {who, part}`);
        tl.effects.push({ kind: 'poof', t0: t, t1: t + 1, at: p, count: Math.round(14 + 8 * pw), life: 0.7, size: 0.22 * pw, color: 0xcdbb9c, spread: 1.6 * pw, up: 1.1 });   // dust
        tl.hud.push({ kind: 'speedlines', t0: t, t1: t + 0.35 }); tl.shakes.push({ t0: t, t1: t + 5 / FPS, amp: 0.02 * pw }); tl.sfx.push({ t, kind: 'hit', gain: Math.min(1, 0.7 + 0.2 * pw) });   // 5-frame shake
        let best = { d: p[1], at: [p[0], 0.02, p[2]], n: [0, 1, 0] };   // decal on the nearest face of a set collider within reach, else the ground under the hit
        for (const b of worldSets[world].colliders) { const q = [Math.min(b.x1, Math.max(b.x0, p[0])), Math.min(b.h ?? 3, Math.max(0, p[1])), Math.min(b.z1, Math.max(b.z0, p[2]))], d = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); if (d < 0.8 && d < best.d) { const f = [[p[0] - b.x0, -1, 0], [b.x1 - p[0], 1, 0], [p[2] - b.z0, -1, 2], [b.z1 - p[2], 1, 2]].sort((x, y) => x[0] - y[0])[0], n = [0, 0, 0]; n[f[2]] = f[1]; q[f[2]] = f[2] ? (f[1] > 0 ? b.z1 : b.z0) + 0.02 * f[1] : (f[1] > 0 ? b.x1 : b.x0) + 0.02 * f[1]; best = { d, at: q, n }; } }
        (tl.decals ||= []).push({ t0: t, at: best.at, n: best.n, size: 0.9 * pw, seed: tl.decals.length + i }); break; }
      case 'glitch': { only(a, i, ['dur', 'label']); tl.hud.push({ kind: 'glitch', t0: t, t1: t + (a.dur ?? 0.25), label: a.label ?? 'REW', seed: i }); tl.sfx.push({ t, kind: 'whoosh', gain: 0.5 }); break; }   // time-jump transition: RGB-split bars + REW/FF label
      default: fail(`beat ${i}: unknown action "${a.act}"`);
    }
  }
  // ---- acting primitives that touch the environment. Every one resolves real positions from the set (door points, props) and records contacts for the critics.
  function mkPrim() { return {
    pt(world, did) { const p = worldSets[world].set.points?.[did]; if (!p) fail(`unknown interaction point "${did}" in ${world} (known: ${Object.keys(worldSets[world].set.points || {}).join(', ')})`); const o = origin[world]; return { ...p, door: [p.door[0] + o[0], p.door[1] + o[2]], stand: [p.stand[0] + o[0], p.stand[1] + o[2]], knock: [p.knock[0] + o[0], p.knock[1], p.knock[2] + o[2]], handle: [p.handle[0] + o[0], p.handle[1], p.handle[2] + o[2]] }; },
    standFor(world, did, id, lat = 0) { const P = this.pt(world, did), u = studM(tl.characters[id].height_m), d = ARM * u + 0.15 + 0.07; const tg = [P.normal[1], -P.normal[0]]; return { P, spot: [P.door[0] + P.normal[0] * d + tg[0] * lat, P.door[1] + P.normal[1] * d + tg[1] * lat], ky: 3.45 * u, hy: Math.min(P.handle[1], 3.0 * u) }; },
    approach(a, i, world) {   // walk to the place in front of a door (or any mark / [x,z]) and face it. returns the arrival time
      const { t, who: id } = a, u = studM(tl.characters[id].height_m); if (stOf(id) !== 'stand') fail(`beat ${i}: ${id} is ${stOf(id)} and cannot approach; stand first`);
      let to, face; if (typeof a.to === 'string' && worldSets[world].set.points?.[a.to]) { const f = this.standFor(world, a.to, id, a.lateral || 0); to = f.spot; face = f.P.face; } else { const m = mark(world, a.to); to = [m[0], m[1]]; face = a.face ?? m[2]; }
      const from = pos[id].p, D0 = Math.hypot(to[0] - from[0], to[1] - from[1]); if (D0 < 0.1) { a.__end = t; return t; }
      if (D0 < 0.7) {   // too short for a stride: a half-second shuffle (a small slide, body leaning into it)
        const tp = (T[`${id}.pos`] ||= []); step(tp, { t, v: [from[0], 0, from[1]], e: 'inOutSine' }, { t: t + 0.5, v: [to[0], 0, to[1]], e: 'hold' }); pos[id].p = to;
        if (face !== undefined) { turnTo(T, id, face, t, 0.4); pos[id].rotY = face; } a.__end = t + 0.55; return t + 0.55; }
      const w = planWalk({ id, from, to, t0: t, u, speed: a.speed ?? (a.run ? 2.8 : 1.4), run: !!a.run }); a.__end = w.t1;
      if (w.t1 > beatT1(i) + (a.spill ?? 0)) fail(`beat ${i}: ${id}'s approach to ${a.to} takes ${(w.t1 - t).toFixed(1)} s and ends at ${w.t1.toFixed(1)} s, after the beat ends (${beatT1(i).toFixed(1)} s). Start earlier, run, or add pad to the line.`);
      const tr = (T[`${id}.rotY`] ||= []), tp = (T[`${id}.pos`] ||= []), r0 = sampleTrack(tr, t) ?? pos[id].rotY;
      step(tr, { t: Math.max(t - 0.35, tr.length ? tr.at(-1).t + 1e-3 : 0), v: r0, e: 'inOutCubic' }, { t, v: w.dir }); tr.push({ t: w.t1 + 1e-3, v: w.dir, e: 'hold' });
      step(tp, { t, v: [from[0], 0, from[1]], e: 'hold' }, { t: w.t1, v: [to[0], 0, to[1]], e: 'hold' }); tl.walks.push(w); pos[id].p = to; pos[id].rotY = w.dir;
      if (face !== undefined) { turnTo(T, id, face, w.t1 + 0.02, 0.3); pos[id].rotY = face; } return w.t1;
    },
    reachDoorPoint(a, i, world, which) {
      const { who: id } = a, f = this.standFor(world, a.door, id, a.lateral || 0), at = Math.hypot(pos[id].p[0] - f.spot[0], pos[id].p[1] - f.spot[1]);
      if (at > 0.4) fail(`beat ${i}: ${id} is ${at.toFixed(1)} m from the place in front of ${a.door}; approach the door first`);
      const pt = which === 'handle' ? [f.P.handle[0], f.hy, f.P.handle[2]] : [f.P.knock[0], f.ky, f.P.knock[2]]; return { f, pt };
    },
    knock(a, i, world) {   // raise the fist to the door, knock n times with a swing from the shoulder; the door shudders and a knock sound plays
      const { t, who: id } = a, side = a.side || 'R', n = a.n ?? 3, gap = a.gap ?? 0.34, { f, pt } = this.reachDoorPoint(a, i, world, 'knock'), back = [pt[0] + f.P.normal[0] * 0.16, pt[1] + 0.03, pt[2] + f.P.normal[1] * 0.16];
      faceTo(T, id, a.face || 'worried', t); armReach(T, id, side, back, t); const tn = `${id}.ikworld.hand${side}`; let tt = t + 0.55;
      for (let k = 0; k < n; k++) { push(T, tn, [{ t: tt, v: back, e: 'inOutSine' }, { t: tt + 0.09, v: pt, e: 'hold' }]); tl.sfx.push({ t: tt + 0.09, kind: 'knock', gain: 0.9 }); tl.doorShake.push({ id: a.door, t0: tt + 0.09, t1: tt + 0.09 + 0.14, amp: 0.012 }); tl.contacts.push({ kind: 'knock', who: id, door: a.door, t: tt + 0.09, point: pt, hand: 'hand' + side, world }); tt += gap + 0.09; }
      push(T, tn, [{ t: tt, v: back, e: 'inOutSine' }]); armRelease(T, id, side, tt + 0.1, 0.35); armPose(T, id, side, 'down', tt + 0.5); a.__end = tt + 0.6;
      tl.events.push({ kind: 'knock', who: id, door: a.door, t0: t, t1: tt, world });
    },
    opendoor(a, i, world) {   // take the handle, pull the door inward; the hand rides the handle along its arc
      const { t, who: id } = a, side = a.side || 'R', { f, pt } = this.reachDoorPoint(a, i, world, 'handle'), P = f.P, car = P.kind === 'car_door', to = a.to ?? (car ? CAR_DOOR.to : 1.5), dur = a.dur ?? (car ? CAR_DOOR.dur : 0.9), tn = `${id}.ikworld.hand${side}`, t1 = t + 0.5, tg = [P.door[0] + 0, 0], dw = P.w;
      const tang = [P.normal[1], -P.normal[0]], hinge = [P.door[0] - tang[0] * dw / 2, P.door[1] - tang[1] * dw / 2], r = dw - 0.2;
      const hp = th => { const along = r * Math.cos(th) + 0.16 * Math.sin(th), nrm = r * Math.sin(th) + 0.16 * Math.cos(th); return [hinge[0] + tang[0] * along + P.normal[0] * nrm, pt[1], hinge[1] + tang[1] * along + P.normal[1] * nrm]; };
      faceTo(T, id, a.face || 'determined', t); armReach(T, id, side, hp(0), t); tl.contacts.push({ kind: 'grip', who: id, door: a.door, t: t1, point: hp(0), hand: 'hand' + side, world });
      const keys = []; for (let k = 0; k <= 6; k++) { const th = (to * k) / 6; keys.push({ t: t1 + (dur * k) / 6, v: hp(th), e: 'inOutSine' }); } push(T, tn, keys);
      tl.doors.push({ id: a.door, t0: t1, t1: t1 + dur, to, world }); tl.sfx.push({ t: t1, kind: 'creak', gain: 0.6 }); armRelease(T, id, side, t1 + dur + 0.1, 0.35); armPose(T, id, side, 'down', t1 + dur + 0.5);
      tl.events.push({ kind: 'open_door', who: id, door: a.door, t0: t, t1: t1 + dur, world }); a.__end = t1 + dur + 0.5;
    },
    rattle(a, i, world) {   // try the handle: grab, jiggle three times, let go; the door does not open
      const { t, who: id } = a, side = a.side || 'R', { f, pt } = this.reachDoorPoint(a, i, world, 'handle'), tn = `${id}.ikworld.hand${side}`;
      faceTo(T, id, a.face || 'worried', t); armReach(T, id, side, pt, t); let tt = t + 0.5;
      for (let k = 0; k < 3; k++) { push(T, tn, [{ t: tt, v: [pt[0], pt[1] - 0.06, pt[2]], e: 'inOutSine' }, { t: tt + 0.1, v: [pt[0], pt[1] + 0.05, pt[2]], e: 'inOutSine' }]); tl.sfx.push({ t: tt + 0.1, kind: 'rattle', gain: 0.7 }); tl.doorShake.push({ id: a.door, t0: tt + 0.1, t1: tt + 0.2, amp: 0.006 }); tl.contacts.push({ kind: 'rattle', who: id, door: a.door, t: tt + 0.1, point: pt, hand: 'hand' + side, world }); tt += 0.24; }
      armRelease(T, id, side, tt + 0.05, 0.3); armPose(T, id, side, 'down', tt + 0.4); a.__end = tt + 0.45; tl.events.push({ kind: 'rattle', who: id, door: a.door, t0: t, t1: tt, world });
    },
    door(a, i, world) {   // swing a door: to = radians (about 1.5 open, 0 closed)
      const { t } = a, car = this.pt(world, a.door).kind === 'car_door', d = a.dur ?? (car ? CAR_DOOR.dur : 0.9); if (car && a.to === undefined) a.to = tl.doors.filter(e => e.id === a.door && e.t0 <= t).at(-1)?.to > 0 ? 0 : CAR_DOOR.to;   // a car door toggles: a second 'door' closes it
      tl.doors.push({ id: a.door, t0: t, t1: t + d, to: a.to ?? 1.5, world }); tl.sfx.push({ t, kind: 'creak', gain: 0.6 }); if ((a.to ?? 1.5) === 0) tl.sfx.push({ t: t + d, kind: 'thud', gain: 0.6 });
      tl.events.push({ kind: a.to === 0 ? 'close_door' : 'open_door', door: a.door, t0: t, t1: t + d, world }); a.__end = t + d;
    },
    lookat(a, i, world) {   // turn the head (and the body if the target is far to the side) toward a world point, a character, or a door
      const { t, who: id } = a, ch = tl.characters[id]; let tgt = a.at; if (typeof tgt === 'string') { if (worldSets[world].set.points?.[tgt]) tgt = this.pt(world, tgt).door; else if (pos[tgt]) tgt = pos[tgt].p; else if (worldSets[world].landmarks?.[tgt]) { const L = worldSets[world].landmarks[tgt]; tgt = [L.at[0] + origin[world][0], L.at[1] + origin[world][2]]; } else tgt = mark(world, tgt); }
      else if (Array.isArray(tgt)) tgt = [tgt[0] + origin[world][0], tgt[1] + origin[world][2]];
      const hd = Math.atan2(tgt[0] - pos[id].p[0], tgt[1] - pos[id].p[1]), rel = Math.atan2(Math.sin(hd - pos[id].rotY), Math.cos(hd - pos[id].rotY)), dur = a.dur ?? 0.35;
      let yaw = rel; if (Math.abs(rel) > 1.1) { turnTo(T, id, hd - Math.sign(rel) * 0.35, t, dur + 0.15); pos[id].rotY = hd - Math.sign(rel) * 0.35; yaw = Math.sign(rel) * 0.35; }
      const nk = `${id}.j.neck`, cur = sampleTrack(T[nk], t) ?? [0, 0, 0]; push(T, nk, [{ t, v: cur, e: 'inOutCubic' }, { t: t + dur, v: [a.pitch ?? 0.05, Math.max(-1.2, Math.min(1.2, yaw)), 0] }]);
      if (a.face) faceTo(T, id, a.face, t); a.__end = t + dur;
    },
    hear(a, i, world) {   // a sound: freeze, the head snaps toward the source, the face drops, and the body leans away
      const { t, who: id } = a; faceTo(T, id, a.face || 'scared', t + 0.1); bp(id, 'lean_back', t, 0.15); armPose(T, id, 'L', 'stop', t); armPose(T, id, 'R', 'down', t + 0.9);
      this.lookat({ ...a, t: t + 0.2, dur: 0.3, at: a.from }, i, world); tl.events.push({ kind: 'hear', who: id, t0: t, t1: t + 0.8, world }); a.__end = t + 0.8;
    },
    pickup(a, i, world) {   // bend, reach to the prop, close the hand on it (the prop re-parents to the hand), straighten up with it
      let { t } = a; const { who: id } = a, side = a.side || 'R', p = bible.props?.[a.prop]; if (!p) fail(`beat ${i}: pickup of unknown prop "${a.prop}"`);
      let faced = false, at = propPoint(a.prop, t), me = pos[id].p; const o = origin[world], dist = Math.hypot(at[0] - me[0], at[2] - me[1]);
      if (dist > 0.75) { const u = studM(tl.characters[id].height_m), k = (ARM * u + 0.2) / dist, to = [at[0] - (at[0] - me[0]) * k - o[0], at[2] - (at[2] - me[1]) * k - o[2]]; const e = this.approach({ who: id, to, t, speed: 1.4, face: Math.atan2(at[0] - me[0], at[2] - me[1]) }, i, world); a.t = t = e + 0.4; me = pos[id].p; faced = true; }
      const hd = Math.atan2(at[0] - me[0], at[2] - me[1]); if (!faced) { turnTo(T, id, hd, t, 0.3); pos[id].rotY = hd; } bp(id, 'lean_fwd', t + 0.2, 0.3); armReach(T, id, side, at, t + 0.3);
      stage(a.prop, { t0: t + 0.85, parent: { char: id, socket: 'hand' + side } }); armRelease(T, id, side, t + 0.9, 0.3); armPose(T, id, side, 'hold_out', t + 1.25); bp(id, 'stand', t + 1.2, 0.35);
      tl.contacts.push({ kind: 'pickup', who: id, prop: a.prop, t: t + 0.85, world }); tl.events.push({ kind: 'pickup', who: id, prop: a.prop, t0: t, t1: t + 1.3, world }); a.__end = t + 1.4;
    },
  }; }
  // hide: run to the far side of cover (a collider id, e.g. 'crate'), face the threat point, drop into a deep crouch and stay there until a stance:'stand'.
  // The spot is on the line from the threat through the cover, one body clear of it, so the cover really stands between them (C0 measures this).
  // sit on a seat (a collider or landmark id): hips over the seat centre, thighs level on the seat top (the rigid leg's underside rests on it), hands on the lap
  function sitOn(a, i, world) {
    const { t, who: id } = a, d = a.dur ?? 0.4, W = worldSets[world], col = W.colliders.find(c => c.id === a.on), lm = W.landmarks?.[a.on];
    const c = col ? [(col.x0 + col.x1) / 2, (col.z0 + col.z1) / 2] : lm?.at ? [lm.at[0] + origin[world][0], lm.at[1] + origin[world][2]] : fail(`beat ${i}: sit on "${a.on}": no collider or landmark of that id in ${world}`);
    const top = bible.props?.[a.on]?.seat ?? lm?.seat ?? bible.props?.[a.on]?.height_m ?? col?.h ?? fail(`beat ${i}: sit on "${a.on}": no seat height`);
    const ch = tl.characters[id], u = studM(ch.height_m), lw = (BODIES[ch.look?.body] ?? BODIES.normal).lw;   // shortcut: an outfit's body is only known in the browser, so it sits as 'normal' (thigh off by <= 1.5 cm); give look.body to be exact
    const p = { ...POSES.body.sit, pelvisY: top / u + 0.495 * lw }, from = pos[id].p, ry = a.rotY ?? pos[id].rotY, tp = (T[`${id}.pos`] ||= []);
    seated[id] = { from, rotY: pos[id].rotY };
    step(tp, { t, v: [from[0], 0, from[1]], e: 'inOutCubic' }, { t: t + d, v: [c[0], 0, c[1]], e: 'hold' }); pos[id].p = c;
    if (ry !== pos[id].rotY) { turnTo(T, id, ry, t, d); pos[id].rotY = ry; }
    setStance(id, 'sit', t, d, p); armPose(T, id, 'L', 'lap', t); armPose(T, id, 'R', 'lap', t);
  }
  function standUp(id, t) {   // back to where they stood before sitting
    const s = seated[id], tp = T[`${id}.pos`]; delete seated[id];
    step(tp, { t, v: [pos[id].p[0], 0, pos[id].p[1]], e: 'inOutCubic' }, { t: t + 0.4, v: [s.from[0], 0, s.from[1]], e: 'hold' }); pos[id].p = s.from;
    armPose(T, id, 'L', 'down', t); armPose(T, id, 'R', 'down', t);
  }
  function hide(a, i, world) {
    const { t, who: id } = a, ch = tl.characters[id], cols = worldSets[world].colliders.filter(c => c.id === a.behind); if (!cols.length) fail(`beat ${i}: hide: no cover "${a.behind}" in world ${world}`);
    const x0 = Math.min(...cols.map(c => c.x0)), x1 = Math.max(...cols.map(c => c.x1)), z0 = Math.min(...cols.map(c => c.z0)), z1 = Math.max(...cols.map(c => c.z1)), h = Math.min(...cols.map(c => c.h));
    const P = mark(world, a.from), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, dl = Math.hypot(cx - P[0], cz - P[1]), d = [(cx - P[0]) / dl, (cz - P[1]) / dl];
    const te = Math.min(Math.abs(d[0]) > 1e-6 ? (x1 - x0) / 2 / Math.abs(d[0]) : 1e9, Math.abs(d[1]) > 1e-6 ? (z1 - z0) / 2 / Math.abs(d[1]) : 1e9), k = te + (a.clear ?? 0.5), off = a.offset ?? 0;
    const spot = [cx + d[0] * k - d[1] * off, cz + d[1] * k + d[0] * off], u = studM(ch.height_m), cl = a.clear ?? 0.5;
    for (let n = 0; n < 40 && spot[0] > x0 - cl * 0.7 && spot[0] < x1 + cl * 0.7 && spot[1] > z0 - cl * 0.7 && spot[1] < z1 + cl * 0.7; n++) { spot[0] += d[0] * 0.1; spot[1] += d[1] * 0.1; }   // a lateral offset must never push someone into the cover
    if (stOf(id) !== 'stand') fail(`beat ${i}: ${id} is already ${stOf(id)}; hide starts from standing`);
    // waypoints (a.via, set coordinates) keep the path out of walls: one planted-foot leg per segment, each starting where the last ended
    let w = null, tt = t; const stops = [...(a.via || []).map(v => [v[0] + origin[world][0], v[1] + origin[world][2]]), spot];
    for (const to of stops) {
      w = planWalk({ id, from: pos[id].p, to, t0: tt, u, speed: a.speed ?? 2.8, run: a.run !== false });
      if (w.t1 + 0.5 > beatT1(i)) fail(`beat ${i}: ${id} needs ${(w.t1 - t).toFixed(1)} s to reach cover; it ends at ${w.t1.toFixed(1)} s after the beat ends (${beatT1(i).toFixed(1)} s). Start earlier, hide closer or add pad.`);
      const tr = (T[`${id}.rotY`] ||= []), tp = (T[`${id}.pos`] ||= []), r0 = sampleTrack(tr, tt) ?? pos[id].rotY;
      step(tr, { t: Math.max(tt - 0.35, tr.length ? tr.at(-1).t + 1e-3 : 0), v: r0, e: 'inOutCubic' }, { t: tt, v: w.dir }); tr.push({ t: w.t1 + 1e-3, v: w.dir, e: 'hold' });
      step(tp, { t: tt, v: [pos[id].p[0], 0, pos[id].p[1]], e: 'hold' }, { t: w.t1, v: [to[0], 0, to[1]], e: 'hold' }); tl.walks.push(w); pos[id].p = to; tt = w.t1 + 0.02; pos[id].rotY = w.dir;
    }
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
    else if (a.kind === 'embers') Object.assign(e, { centre: [o[0] + (a.centre?.[0] ?? 0), a.centre?.[1] ?? 1.5, o[2] + (a.centre?.[2] ?? 0)], half: a.half ?? [6, 2.5, 8], seed: a.seed ?? i, rise: a.rise });   // looping sparks: a moving effect for the whole window
    else if (a.at?.char) { Object.assign(e, { at: charPoint(tl, a.at.char, a.t, a.at.y ?? 1) }); } else if (a.at?.prop) e.follow = a.at.prop; else if (a.at) e.at = [a.at[0] + o[0], a.at[1], a.at[2] + o[2]];
    for (const k of ['count', 'life', 'size', 'color', 'spread', 'up']) if (a[k] !== undefined) e[k] = a[k];
    if (a.follow) e.follow = a.follow;
    tl.effects.push(e); if (a.kind === 'sparkle') tl.sfx.push({ t: a.t, kind: 'sparkle', gain: 0.5 }); if (a.kind === 'hearts') tl.sfx.push({ t: a.t, kind: 'pop', gain: 0.5 }); if (a.kind === 'poof') tl.sfx.push({ t: a.t, kind: 'poof', gain: 0.6 });
  }
  function litKey(id, t, v, dur) { const k = ((tl.props[id] ||= { kind: id, size_m: bible.props[id].size_m, stages: [] }).lit ||= []), to = Math.max(0, Math.min(1, +v)), from = sampleTrack(k, t) ?? to; k.push(...(dur > 0 ? [{ t, v: from }, { t: t + dur, v: to }] : [{ t, v: to }])); k.sort((x, y) => x.t - y.t); }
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
  // sound captions: what a silent action sounds like, shown only where no word is on screen, so picture and text still agree with the sound off
  { const spoken = tl.hud.filter(h => h.kind === 'caption'), free = (a, b) => !spoken.some(h => h.t0 < b && h.t1 > a), grp = (rows, text, color) => { let cur = null; for (const r of rows.sort((x, y) => x.t - y.t)) { if (cur && r.t - cur.t1 < 0.9 && r.door === cur.door && r.who === cur.who) { cur.t1 = r.t + 0.35; cur.n++; } else { if (cur) out(cur); cur = { t0: r.t - 0.05, t1: r.t + 0.35, n: 1, door: r.door, who: r.who }; } } if (cur) out(cur);
      function out(c) { if (free(c.t0, c.t1 + 0.3)) tl.hud.push({ kind: 'caption', sound: true, t0: c.t0, t1: c.t1 + 0.3, text: Array(Math.min(3, Math.max(2, c.n))).fill(text).join(' '), key: 0, color }); } };
    grp((tl.contacts || []).filter(c => c.kind === 'knock'), 'KNOCK', '#ffd21f'); grp((tl.contacts || []).filter(c => c.kind === 'rattle'), 'RATTLE', '#ff8a5f');
    for (const d of tl.doors || []) if (d.to > 0.3 && free(d.t0, d.t1)) tl.hud.push({ kind: 'caption', sound: true, t0: d.t0, t1: d.t1 + 0.4, text: 'CREAAK', key: 0, color: '#ffd21f' }); }

  return tl;
}

// ---- build per-world sets once, then solve cameras shot by shot
// Caption chunks from voice lines [{text, end, words:[{word,start,end}]}]: 1-3 words; a keyword is coloured, the same colour every time it is said; a chunk with no keyword has key null (no accent).
// opts.style: 'phrase' (default) | 'oneword' (one bigger word per card, timed to the word) | 'caps_dialogue' (a character's spoken words (tl.speech mode dialogue) in caps with no key colour, narration in script case with key colour).
// opts.roles {danger:[words], emotion:[words]} colour those words by role (opts.colors {default, danger, emotion}); once a story uses roles or colors, every other key word takes the default colour.
export const CAPTION_STYLES = { phrase: {}, oneword: { size: 0.135 }, caps_dialogue: { size: 0.12 } };   // size: font px as a fraction of frame width; Lilita cap height is 0.704 em, so 0.12-0.135 W is 4.7-5.3 % of a 9:16 frame's height (phrase keeps 0.105 W)
export function captionChunks(L, keysOf = [], palette, { style = 'phrase', roles, colors, speech = [] } = {}) {
  if (!CAPTION_STYLES[style]) fail(`bible.caption_style "${style}" (use ${Object.keys(CAPTION_STYLES).join('|')})`);
  const KEYC = palette || ['#ffd21f', '#ff8a1f'], out = [], RC = { default: '#FFD21F', danger: '#FF8A1E', emotion: '#FF6FAE', ...colors };
  const roleOf = w => Object.keys(roles || {}).find(r => roles[r].map(strip).includes(w)); if (roles) keysOf = [...keysOf, ...Object.values(roles).flat().map(strip)];
  const said = w => style === 'caps_dialogue' && speech.some(s => s.mode === 'dialogue' && w.start >= s.t0 - 1e-6 && w.end <= s.t1 + 1e-6);   // the references: one key word per caption in yellow, orange for the second key (red/green/blue only when bible.captionColors asks)
  const FW = new Set("the a an and or but to of in on at for with from by as is was it its his her their my our your you i he she they we that this then so not no".split(' '));   // a chunk never ends on one of these: "AND YOU / INSIDE BEFORE" reads badly
  const KEYS = [...new Set(L.flatMap(ln => (ln.words || []).map(w => strip(w.word))).filter(w => keysOf.includes(w)))];   // story order: a keyword keeps one colour for the whole film
  // the voice timing carries bare words: copy the script's trailing punctuation onto copies of the words so a chunk can end at a clause (timing stays untouched)
  const punct = ln => { const toks = (ln.text || '').split(/\s+/).filter(Boolean), norm = x => x.toLowerCase().replace(/[^a-z0-9']/g, ''); let j = 0;
    return ln.words.map(w => { let word = w.word; for (let q = j; q < Math.min(toks.length, j + 3); q++) if (norm(toks[q]) === norm(w.word)) { const m = toks[q].match(/[.,?!;:\u2026]+$/); if (m && !/[.,?!;:\u2026]$/.test(word)) word += m[0]; j = q + 1; break; } return { ...w, word }; }); };
  for (const [li, ln] of L.entries()) { const W = punct(ln); let k = 0;
    const brk = j => j + 1 >= W.length || /[.,?!;:\u2026]$/.test(W[j].word) || W[j + 1].start - W[j].end > 0.35 || said(W[j]) !== said(W[j + 1]);   // a chunk ends after punctuation, before a pause over 0.35 s, or where dialogue meets narration
    const G = [];   // phrase groups: [start, count]
    if (style === 'oneword') { G.push(...W.map((_, j) => [j, 1])); k = W.length; }
    while (k < W.length) { let n = 1; if (!brk(k)) n = 2;
      while (n < 3 && !brk(k + n - 1) && FW.has(strip(W[k + n - 1].word))) n++;   // extend over trailing function words (up to 3 words)
      G.push([k, n]); k += n; }
    // no sentence scraps: a lone non-key word left behind inside a sentence (no stop after the previous chunk, no pause) joins that chunk, up to 4 words
    const SENT = /[.?!\u2026]$/;
    for (let g = style === 'oneword' ? 0 : G.length - 1; g > 0; g--) { const [k1, n1] = G[g], [k0, n0] = G[g - 1];
      if (n1 === 1 && n0 <= 3 && !SENT.test(W[k0 + n0 - 1].word) && !/[,;:]$/.test(W[k0 + n0 - 1].word) && W[k1].start - W[k0 + n0 - 1].end <= 0.35 && !keysOf.includes(strip(W[k1].word))) { G[g - 1] = [k0, n0 + 1]; G.splice(g, 1); } }
    for (const [k, n] of G) {
      const grp = W.slice(k, k + n), nextStart = W[k + n] ? W[k + n].start : Math.min(ln.end + 1.0, L[li + 1]?.words?.[0] ? L[li + 1].words[0].start : 1e9),   // the last chunk of a line stays up through the pause that follows (up to 1 s), so a silent action never looks like a missing caption
         spoken = said(grp[0]), key = spoken ? -1 : grp.findIndex(w => keysOf.includes(strip(w.word))), kw = key < 0 ? null : strip(grp[key].word);
      out.push({ kind: 'caption', t0: grp[0].start, t1: Math.max(grp.at(-1).end, nextStart - 0.01), text: grp.map(w => w.word.replace(/[.,?!"\u2026]/g, '')).join(' '), key: key < 0 ? null : key, ...(key < 0 ? {} : { color: roleOf(kw) ? RC[roleOf(kw)] : roles || colors ? RC.default : KEYC[KEYS.indexOf(kw) % KEYC.length] }),
        ...(style === 'phrase' ? {} : { style, size: CAPTION_STYLES[style].size }), ...(style === 'caps_dialogue' ? { caps: spoken } : {}) }); } }
  return out;
}
export const solveCameras = (tl, worldSets) => { const r = compileCameras(tl, s => ({ lanes: worldSets[s.world].lanes, colliders: worldSets[s.world].colliders }), worldSets); markStill(tl); return r; };
// A shot whose camera barely moves (under 2 cm of travel and 0.5 deg of aim change) is `still`: the player adds a little handheld breathing to it (timeline.js shakeAt).
export function markStill(tl) { const P = tl.tracks['cam.pos'] || [], T = tl.tracks['cam.target'] || []; for (const s of tl.shots) { const a = P.filter(k => k.t >= s.f0 / tl.fps - 1e-9 && k.t < (s.f1 + 1) / tl.fps - 1e-9), b = T.filter(k => k.t >= s.f0 / tl.fps - 1e-9 && k.t < (s.f1 + 1) / tl.fps - 1e-9); if (a.length < 2) continue;
    const span = ks => Math.max(...[0, 1, 2].map(i => Math.max(...ks.map(k => k.v[i])) - Math.min(...ks.map(k => k.v[i])))); s.still = span(a) < 0.02 && span(b) < 0.02; } }

// Put every caption where no subject is (heads, hands, props): tries lower third first, then the bottom edge, then the top; written into hud items as `y` (fraction of frame height from the top).
// Returns CAPTION_COVERS_SUBJECT warnings for captions that cover a subject in every band.
export function placeCaptions(tl, worldSets) {
  const B = makeBoxes(tl, worldSets, true), cands = [0.68, 0.72, 0.64, 0.60, 0.78, 0.86, 0.24, 0.16], warns = [];   // the references keep captions at 61-78 % of the height (data/reference-bands.json caption); rows outside 58-80 % are fallbacks that warn
  const ptBox = (p, r) => ({ min: { x: p[0] - r, y: p[1] - r, z: p[2] - r }, max: { x: p[0] + r, y: p[1] + r, z: p[2] + r } });
  const memo = new Map(), subjects = f => memo.get(f) || memo.set(f, subjectsAt(f)).get(f);
  const subjectsAt = f => { const t = f / tl.fps, out = [], hid = tl.shots.find(s => f >= s.f0 && f <= s.f1)?.hide || [];   // [{what, box}] of everything a caption must not sit on at frame f (a character hidden in this shot is not on screen)
    for (const [id, e] of Object.entries(B.at(f))) { if (e.landmark || hid.includes(id)) continue; out.push({ what: `${id} face`, box: e.head }); for (const socket of ['handL', 'handR']) out.push({ what: `${id} ${socket}`, box: ptBox(B.resolveAt({ char: id, socket }, t), 0.08) }); }
    for (const [id, p] of Object.entries(tl.props || {})) if (p.stages?.length) out.push({ what: id, box: ptBox(B.propAt(id, t), (p.size_m || 0.3) / 2) });
    return out; };
  for (const cap of tl.hud.filter(h => h.kind === 'caption')) {
    let best = null, bestScore = 1e9, bestHit = null;
    for (const y of cands) { let hits = 0, hit = null; for (let t = cap.t0; t <= cap.t1 + 1e-6; t += 1 / 6) { const f = Math.min(Math.round(t * tl.fps), tl.shots.at(-1).f1), k = tl.tracks['cam.pos'] && sampleCamFor(tl, f); if (!k) continue;
        const c = camFrameOf(k), yc = 1 - 2 * y; for (const s of subjects(f)) { const hb = screenBoxOf(c, s.box); if (hb && hb.y1 > yc - 0.09 && hb.y0 < yc + 0.09 && hb.x1 > -1 && hb.x0 < 1) { hits++; hit ||= s.what; } } }
      const score = hits * 10 + cands.indexOf(y); if (score < bestScore) { bestScore = score; best = y; bestHit = hit; } }
    cap.y = best; if (best < 0.6 || best > 0.72) warns.push({ rule: 'CAPTION_OFF_BAND', msg: `caption "${cap.text}" at ${cap.t0.toFixed(2)} s sits at ${(best * 100).toFixed(0)} % of the height (references: 60-72 %)` });
    if (bestHit) warns.push({ rule: 'CAPTION_COVERS_SUBJECT', msg: `caption "${cap.text}" at ${cap.t0.toFixed(2)} s covers ${bestHit} in every band (best y ${best})` });
  }
  return warns;
}
import { sampleCamera } from './timeline.js'; import { camFrame, screenBox, corners } from './camera.js';
const sampleCamFor = (tl, f) => sampleCamera(tl, f / tl.fps), camFrameOf = k => camFrame(k.pos, k.target, k.fov, k.roll);
const screenBoxOf = (c, box) => { const b = screenBox(c, corners(box)); return b.valid ? b : null; };
