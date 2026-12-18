// C9 world critic: real-world scale, seats, palette and spoken nouns, checked on what the story declares (bible.props, scene.worlds[*].landmarks,
// tl.characters looks, world moods, bible.nouns). Set pieces in engine/sets are not checked. Optional data may be missing in old stories:
// a check with nothing to read is skipped and noted in metrics.skipped. Never throws.
// SET_COMPLETE / SET_LAYOUT check the engine sets the story uses (opts.defs: set name -> sets/*.json) against data/set_checklists.json.
import { MOODS, buildSet, GLB_SIZES } from '../src/world.js'; import * as THREE from 'three'; import fs from 'node:fs';
try { Object.assign(GLB_SIZES, JSON.parse(fs.readFileSync(new URL('../props/glb/sizes.json', import.meta.url)))); } catch { /* no GLB props built yet */ }
const CK = JSON.parse(fs.readFileSync(new URL('../../skills/roblox-story-studio/data/set_checklists.json', import.meta.url))), TEX = new Proxy({}, { get: () => new THREE.Texture() });
const SURF = new Set(['ground', 'floor', 'curb', 'dashes', 'grass', 'parkpath', 'room']), FLAT = new Set([...SURF, 'fence', 'wall', 'house', 'shop', 'home', 'bakery', 'alley']);   // FLAT: surfaces and buildings, left out of prop overlap
const REAL = { chair: 0.45, bench: 0.45, table: 0.75, door: 2.1, lamppost: 3.5 }, STOREY = 3, STUD = 0.28;
const HUES = ['red', 'orange', 'yellow', 'lime', 'green', 'mint', 'cyan', 'azure', 'blue', 'violet', 'magenta', 'pink'];   // hue names for bible.palette, one per 30 degrees from red
const isHex = v => typeof v === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v), hexes = v => isHex(v) ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(hexes) : [];
const hsv = hex => { let h = hex.slice(1); if (h.length === 3) h = [...h].map(c => c + c).join(''); const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
  const H = !d ? 0 : mx === r ? 60 * (((g - b) / d) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4); return [(H + 360) % 360, mx ? d / mx : 0]; };
export function c9(tl = {}, bible = {}, scene = {}, G = {}, opts = {}) {
  const errors = [], warns = [], m = { skipped: [] }, E = (rule, msg, id) => errors.push({ id, rule, msg }), W = (rule, msg, id) => warns.push({ id, rule, msg });
  try {
    const objs = [...Object.entries(bible.props || {}).map(([id, o]) => ({ ...o, id: o?.id ?? id })), ...Object.values(scene.worlds || {}).flatMap(w => Object.entries(w?.landmarks || {}).map(([id, o]) => ({ ...o, id: o?.id ?? id })))];
    const byId = Object.fromEntries(objs.map(o => [o.id, o])), top = o => o.seat ?? o.height_m ?? o.size_m;
    // SCALE: a declared object of a known kind is within 10 % of its real size, unless it says why
    m.scale = 0; for (const o of objs) { const k = String(o.kind || '').toLowerCase().replace(/[^a-z]/g, ''), want = k === 'house' ? (o.storeys ? o.storeys * STOREY : null) : REAL[k], got = k === 'chair' || k === 'bench' ? o.seat ?? o.height_m : o.height_m ?? o.size_m;
      if (!want || got == null || String(o.why || '').trim()) continue; m.scale++;
      if (Math.abs(got - want) / want > 0.1) E('SCALE', `${o.id} (${k}) is ${got} m, a real one is ${want} m: fix the size or give a why`, o.id); }
    m.studs = Object.fromEntries(Object.entries(tl.characters || {}).filter(([, c]) => c?.height_m).map(([id, c]) => [id, +(c.height_m / STUD).toFixed(1)]));
    // SEAT: a seat is 0.40-0.50 m; a sit stance with on:<id> sits on a prop or landmark whose top is 0.35-0.55 m
    for (const o of objs) { if (o.seat == null || (o.seat >= 0.4 && o.seat <= 0.5)) continue;
      E('SEAT', `${o.id} seat is ${o.seat} m (want 0.40-0.50 m)`, o.id); }
    let noOn = 0; for (const b of scene.beats || []) for (const a of b?.do || []) { if (a?.act !== 'stance' || a.pose !== 'sit') continue; if (!a.on) { noOn++; continue; } const o = byId[a.on], h = o && top(o);
      if (h == null) { m.skipped.push(`SEAT: beat ${b.beat} sits on ${a.on}, which has no height`); continue; }
      if (h < 0.35 || h > 0.55) E('SEAT', `beat ${b.beat}: ${a.who} sits on ${a.on}, top ${h} m (want 0.35-0.55 m)`, a.on); }
    if (noOn) m.skipped.push(`SEAT: ${noOn} sit stance(s) with no on`);
    // PALETTE: saturated hues of looks and world light, clustered within 20 degrees; over 5 hues warns, and a hue missing from bible.palette warns
    const cols = []; for (const [id, c] of Object.entries(tl.characters || {})) { const h = hexes(c?.look); if (h.length) cols.push(...h); else m.skipped.push(`PALETTE: ${id} look has no colour (outfit id)`); }
    for (const w of new Map((tl.worlds || []).map(w => [w.id + ':' + w.mood, w])).values()) { const p = hexes(scene.worlds?.[w.id]?.palette), M = MOODS[w.mood];
      if (p.length) cols.push(...p); else if (M) cols.push(...[M.sun, M.hemi?.[0], M.fog?.[0]].filter(n => n != null).map(n => '#' + n.toString(16).padStart(6, '0'))); else m.skipped.push(`PALETTE: ${w.id} has no palette or known mood`); }
    const hs = cols.map(hsv).filter(([, s]) => s >= 0.2).map(([h]) => h).sort((a, b) => a - b), cl = [];
    if (hs.length) { let g = 0, at = 0; hs.forEach((h, i) => { const d = (hs[(i + 1) % hs.length] - h + 360) % 360 || (hs.length === 1 ? 360 : 0); if (d > g) { g = d; at = (i + 1) % hs.length; } });   // start after the widest gap so the wrap at 360 never splits a cluster
      for (const h of [...hs.slice(at), ...hs.slice(0, at)]) { const c = cl.at(-1); if (c && (h - c[0] + 360) % 360 <= 20) c.push(h); else cl.push([h]); } }
    m.hues = cl.map(c => { const d = c[0] + ((c.at(-1) - c[0] + 360) % 360) / 2; return { name: HUES[Math.round(d / 30) % 12], deg: Math.round(d % 360), n: c.length }; });
    if (m.hues.length > 5) W('PALETTE', `${m.hues.length} hues (${m.hues.map(h => h.name).join(', ')}; max 5): drop or merge colours`);
    if (bible.palette) for (const h of m.hues) { if (bible.palette[h.name]) continue;
      W('PALETTE', `hue ${h.name} (${h.deg} deg) has no meaning in bible.palette`); }
    // NOUNS: each bible.nouns entry is framed (subject or foreground) within 3 frames of the first time its word is spoken
    const nouns = bible.nouns || [], fps = tl.fps || 30, N = s => String(s).toLowerCase().replace(/[^a-z0-9']/g, ''), words = (opts.timing?.lines || []).flatMap(l => l.words || []);
    if (!nouns.length) m.skipped.push('NOUNS: bible has no nouns'); else if (!words.length) m.skipped.push('NOUNS: no voice timing'); else for (const { noun, id } of nouns) {
      const parts = String(noun).split(/\s+/).map(N), i = words.findIndex((_, i) => parts.every((p, j) => N(words[i + j]?.word) === p));
      if (i < 0) {
        E('NOUNS', `noun_unspoken: "${noun}" is never spoken`, id);
        continue; }
      const fw = Math.round(words[i].start * fps), seen = (tl.shots || []).some(s => [...(s.intent?.subjects || []), ...(s.intent?.foreground || [])].includes(id) && s.f0 <= fw + 3 && s.f1 >= fw);
      if (!seen) E('NOUNS', `"${noun}" is spoken at frame ${fw} but no shot frames ${id} within 3 frames`, id); }
    // SET_COMPLETE + SET_LAYOUT, once per set. Place type: scene.worlds[id].place, else the set's own place, else a token of the set name (CK.infer).
    // Warnings unless opts.strict (build_story --strict-world). Groups that only engine gaps could fill go to metrics.sets, never to a warning.
    const S = (rule, msg, id) => (opts.strict ? E : W)(rule, msg, id), done = new Set(), gap = new Set(CK.engine_gaps); m.sets = {};
    if (!opts.defs) m.skipped.push('SET: no set defs'); else for (const [wid, w] of Object.entries(scene.worlds || {})) {
      const def = opts.defs[w?.set], id = w?.set, place = w?.place || def?.place || String(id).split(/[^a-z]+/).map(t => CK.infer[t]).find(Boolean), ck = CK.places[place];
      if (!def || done.has(id + ':' + place)) continue; done.add(id + ':' + place);
      const ps = def.pieces.map(p => { const s = buildSet({ pieces: [p] }, TEX, { landmarks: w.landmarks || {} }); return { p: { ...p, ...(w.landmarks?.[p.id] || {}) }, cols: s.colliders, doors: Object.values(s.points || {}) }; });
      const n = ps.filter(({ p }) => !SURF.has(p.kind)).length, have = new Set(ps.flatMap(({ p }) => { const k = p.kind === 'glb' ? p.file.replace(/_[a-z]$/, '') : p.kind; return [k, ...(CK.provides[k] || [])]; }));   // a Sculta GLB piece counts as its file name (tree, bush, house, bench...)
      if (!ck) m.skipped.push(`SET_COMPLETE: ${id} has no place type (give scene.worlds.${wid}.place)`); else {
        const miss = ck.required_kinds.filter(g => !g.some(k => have.has(k))), todo = miss.filter(g => !g.every(k => gap.has(k)));
        m.sets[id] = { place, props: n, engine_gaps: miss.filter(g => g.every(k => gap.has(k))).map(g => g.join('|')) };
        if (todo.length) S('SET_COMPLETE', `${id} (${place}) has no ${todo.map(g => g.join(' or ')).join(', ')}: a real ${place} has them (set-realism.md)`, id);
        if (n < ck.min_props) S('SET_COMPLETE', `${id} (${place}) has ${n} props, a ${place} needs at least ${ck.min_props}: no empty walls`, id); }
      // SET_LAYOUT: props pass through each other, tables closer than min_gap, a prop within half a walking lane of a door, a prop outside the room
      const L = ck?.layout || { min_gap: 1.2, lane: 0.9 }, box = ps.filter(({ p }) => !FLAT.has(p.kind)).flatMap(({ p, cols }) => cols.map(c => ({ ...c, kind: p.kind, y0: p.y || 0 })));
      for (let i = 0; i < box.length; i++) for (let j = i + 1; j < box.length; j++) { const a = box[i], b = box[j], gx = Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1), gz = Math.max(a.z0, b.z0) - Math.min(a.z1, b.z1), oy = Math.min(a.y0 + a.h, b.y0 + b.h) - Math.max(a.y0, b.y0), d = Math.hypot(Math.max(gx, 0), Math.max(gz, 0));
        if (gx < -0.1 && gz < -0.1 && oy > 0.05) S('SET_LAYOUT', `${id}: ${a.id} and ${b.id} overlap ${(-gx).toFixed(2)} x ${(-gz).toFixed(2)} m: props pass through each other`, id);
        else if (a.kind === 'table' && b.kind === 'table' && d < L.min_gap) S('SET_LAYOUT', `${id}: two tables ${d.toFixed(2)} m apart (want ${L.min_gap} m for chairs and a lane)`, id); }
      const doors = [...ps.flatMap(({ doors }) => doors.map(o => ['door', o.stand])), ...Object.entries(def.marks || {}).filter(([k]) => /door/.test(k)).map(([k, v]) => [k, v])];
      for (const [dn, [x, z]] of doors) for (const b of box) if (Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1)) < L.lane / 2) S('SET_LAYOUT', `${id}: ${b.id} blocks ${dn} at [${x}, ${z}] (keep ${L.lane / 2} m clear)`, id);
      const room = ps.find(({ p }) => p.kind === 'room')?.p; if (room) { const [rx, rz] = room.at || [0, 0], hw = room.size[0] / 2 + 0.3, hd = room.size[1] / 2 + 0.3;
        for (const { p, cols } of ps) if (!FLAT.has(p.kind) && [p.at || [0, 0], ...cols.flatMap(c => [[c.x0, c.z0], [c.x1, c.z1]])].some(([x, z]) => Math.abs(x - rx) > hw || Math.abs(z - rz) > hd)) S('SET_LAYOUT', `${id}: ${p.id || p.kind} at [${p.at}] is outside the ${room.size[0]} x ${room.size[1]} m room`, id); } }
  } catch (e) { m.skipped.push(`C9 stopped: ${e.message}`); }
  return { ok: !errors.length, errors, warns, metrics: m };
}
