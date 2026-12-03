// Browser-only: loads what the vendored avatars need (face pack, outfit templates, hair meshes) before characters are built.
// Look fields per character: { outfit: '<id in assets/chars/outfits>', hairModel: '<id in hair/index.json>', body, top, pants, hair, face, skin, wear }.
import { loadTemplate } from './classic/classic.js';
import { rbxLook } from './classic/rbxlook.js';
import { loadHairs } from './classic/rbxhair.js';

async function loadFacePack() {
  if (globalThis.FK_FACEPACK !== undefined) return;
  try {
    const base = '/assets/chars/faces/', pack = await (await fetch(base + 'pack.json')).json(), img = {}, names = new Set();
    for (const f of Object.values(pack.faces)) for (const n of f) if (n) names.add(n);
    for (const l of Object.values(pack.talk)) for (const n of l) names.add(n);
    const cat = await fetch(base + 'catalog.json').then(r => r.json()).catch(() => null);
    if (cat) { for (const k of ['eyes', 'mouths', 'decals']) for (const v of Object.values(cat[k])) { names.add(v.file); if (v.blink) names.add(v.blink); } for (const l of Object.values(cat.talk)) for (const n of l) names.add(n); }
    await Promise.all([...names].map(n => new Promise(ok => { const im = new Image(); im.onload = () => { img[n] = im; ok(); }; im.onerror = ok; im.src = base + n; })));
    globalThis.FK_FACEPACK = { pack, img, cat };
  } catch { globalThis.FK_FACEPACK = null; }
}
// Resolves each cast member's look: an outfit id becomes the template images + body + skin; returns a new characters map.
export async function prepareCast(characters) {
  await loadFacePack();
  const hairIds = Object.values(characters).map(c => c.look?.hairModel).filter(Boolean);
  await loadHairs(hairIds);
  const out = {};
  for (const [id, spec] of Object.entries(characters)) {
    let look = { ...(spec.look || {}) };
    if (look.outfit) {
      const r = await rbxLook(`/assets/chars/outfits/${look.outfit}`, id);
      look = { ...r, ...look, hair: look.hair ?? (look.hairModel ? { style: 'none' } : r.hair), face: look.face ?? r.face };
    }
    out[id] = { ...spec, look };
  }
  return out;
}
