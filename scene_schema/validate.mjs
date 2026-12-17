// Canonical scene spec validator. Renderer-independent. Usage: node validate.mjs scene.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SCENE_VERSION = 1;
const SHOT_TYPES = ['extreme_wide','wide','medium','medium_close','close','extreme_close','ots','two_shot','group','establishing','reaction','low_angle'];
const MOVES = ['static','dolly','track','orbit','crane','follow','handheld'];

export function loadRegistry(p = path.join(HERE, '../asset_registry/registry.json')) {
  const r = JSON.parse(fs.readFileSync(p, 'utf8'));
  return new Map(r.assets.map(a => [a.id, a]));
}

export function validateScene(s, registry = loadRegistry()) {
  const err = [];
  const e = (m) => err.push(m);
  if (s.version !== SCENE_VERSION) e(`version must be ${SCENE_VERSION}, got ${s.version}`);
  if (!s.meta?.title) e('meta.title missing');
  const fps = s.meta?.fps; if (!Number.isInteger(fps) || fps < 12 || fps > 60) e('meta.fps must be int 12..60');
  const chars = new Map();
  for (const c of s.characters ?? []) {
    if (!c.id) { e('character without id'); continue; }
    if (chars.has(c.id)) e(`duplicate character ${c.id}`);
    chars.set(c.id, c);
    const a = registry.get(c.asset);
    if (!a) e(`character ${c.id}: asset ${c.asset} not in registry`);
    else if (a.category !== 'character') e(`character ${c.id}: asset ${c.asset} is ${a.category}`);
    else if (a.final_character_ok === false && s.meta?.quality === 'final') e(`character ${c.id}: asset ${c.asset} is proof_of_concept_only`);
  }
  const locs = new Set();
  for (const l of s.locations ?? []) {
    locs.add(l.id);
    if (!registry.get(l.kit)) e(`location ${l.id}: kit ${l.kit} not in registry`);
    if (!l.time_of_day) e(`location ${l.id}: time_of_day missing`);
  }
  let t = 0;
  const shotIds = new Set();
  (s.shots ?? []).forEach((sh, i) => {
    const w = `shot[${i}]${sh.id ? ' ' + sh.id : ''}`;
    if (!sh.id || shotIds.has(sh.id)) e(`${w}: id missing or duplicate`); shotIds.add(sh.id);
    if (!locs.has(sh.location)) e(`${w}: unknown location ${sh.location}`);
    if (!SHOT_TYPES.includes(sh.type)) e(`${w}: bad type ${sh.type}`);
    if (!MOVES.includes(sh.camera?.move ?? 'static')) e(`${w}: bad camera.move`);
    if (!sh.camera?.auto && !(sh.camera?.lens >= 12 && sh.camera.lens <= 200)) e(`${w}: camera.lens must be 12..200 (or camera.auto)`);
    for (const fx of sh.fx ?? []) { if (!['impact', 'dust', 'flash'].includes(fx.kind)) e(`${w}: unknown fx ${fx.kind}`); if (!(fx.t >= 0 && fx.t < sh.dur)) e(`${w}: fx t outside shot`); }
    if (sh.start !== t) e(`${w}: start ${sh.start} != previous end ${t} (timeline must be gap-free, in frames)`);
    if (!Number.isInteger(sh.dur) || sh.dur < 1) e(`${w}: dur must be positive int frames`);
    t = sh.start + sh.dur;
    for (const ev of sh.actions ?? []) {
      const c = chars.get(ev.who);
      if (!c) { e(`${w}: action who ${ev.who} unknown`); continue; }
      const a = registry.get(c.asset);
      if (ev.clip && a && !a.clips?.includes(ev.clip)) e(`${w}: clip ${ev.clip} not available on ${c.asset}`);
      if (!(ev.t >= 0 && ev.t < sh.dur)) e(`${w}: action t=${ev.t} outside shot`);
      if (ev.target && !chars.has(ev.target) && !(s.props ?? []).some(p => p.id === ev.target)) e(`${w}: target ${ev.target} unknown`);
    }
    for (const w2 of sh.frame ?? []) if (!chars.has(w2)) e(`${w}: framed character ${w2} unknown`);
  });
  s.meta && (s.meta.duration_frames = t);
  return err;
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv[2]) {
  const errs = validateScene(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')));
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  console.log('scene OK');
}
