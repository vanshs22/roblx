// Downloads the CC0 assets in assets/manifest.json (1k resolution) and records file name + md5 in assets/files/lock.json.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const dir = new URL('../assets/', import.meta.url).pathname, out = path.join(dir, 'files'); fs.mkdirSync(out, { recursive: true });
const man = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'))), lockPath = path.join(out, 'lock.json');
const lock = fs.existsSync(lockPath) ? JSON.parse(fs.readFileSync(lockPath)) : {};
const get = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r; };
for (const a of man.assets) {
  if (lock[a.id] && fs.existsSync(path.join(out, lock[a.id].file))) continue;
  const files = await (await get(`https://api.polyhaven.com/files/${a.ph}`)).json();
  const f = a.kind === 'hdri' ? files.hdri['1k'].hdr : files.Diffuse['1k'].jpg;
  const file = `${a.id}${a.kind === 'hdri' ? '.hdr' : '.jpg'}`, buf = Buffer.from(await (await get(f.url)).arrayBuffer());
  const md5 = crypto.createHash('md5').update(buf).digest('hex'); if (md5 !== f.md5) throw new Error(`${a.id}: md5 mismatch`);
  fs.writeFileSync(path.join(out, file), buf); lock[a.id] = { file, md5, url: f.url, license: 'CC0-1.0', ph: a.ph }; console.log('fetched', a.id, (buf.length / 1e6).toFixed(1), 'MB');
}
fs.writeFileSync(lockPath, JSON.stringify(lock, null, 1));
