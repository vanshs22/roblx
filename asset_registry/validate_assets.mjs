// Registry validator: files exist, licence set, gltf buffers/images resolve (missing textures are errors, never silently replaced)
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const reg = JSON.parse(fs.readFileSync(path.join(root, 'asset_registry/registry.json'), 'utf8'));
const errs = []; let checked = 0;
const seen = new Set();
for (const a of reg.assets) {
  if (seen.has(a.id)) errs.push(`dup id ${a.id}`); seen.add(a.id);
  for (const k of ['id', 'category', 'path', 'license']) if (!a[k]) errs.push(`${a.id}: ${k} missing`);
  const p = path.join(root, a.path);
  if (!fs.existsSync(p)) { errs.push(`${a.id}: ${a.path} missing (run asset_registry/fetch_all.sh)`); continue; }
  if (fs.statSync(p).isDirectory() || a.format !== 'gltf') continue;
  const j = JSON.parse(fs.readFileSync(p, 'utf8')); const dir = path.dirname(p);
  for (const r of [...(j.buffers ?? []), ...(j.images ?? [])]) if (r.uri && !r.uri.startsWith('data:') && !fs.existsSync(path.join(dir, decodeURIComponent(r.uri)))) errs.push(`${a.id}: missing ${r.uri}`);
  if (a.category === 'character' && !(j.skins?.length)) errs.push(`${a.id}: no skin/skeleton`);
  checked++;
}
console.log(`checked ${checked} gltf, ${reg.assets.length} entries`); if (errs.length) { console.error(errs.slice(0, 30).join('\n') + `\n${errs.length} errors`); process.exit(1); }
console.log('registry OK');
