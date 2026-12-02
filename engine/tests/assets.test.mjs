// Licence gate: every file in assets/files is listed in the manifest as CC0 and its md5 matches the lock; nothing else is present.
import assert from 'node:assert'; import fs from 'node:fs'; import crypto from 'node:crypto';
const dir = new URL('../assets/', import.meta.url).pathname, man = JSON.parse(fs.readFileSync(dir + 'manifest.json'));
assert.equal(man.license, 'CC0-1.0'); assert.ok(man.assets.every(a => a.ph && a.id));
if (!fs.existsSync(dir + 'files/lock.json')) { console.log('assets not fetched (run tools/fetch_assets.mjs): skipped'); process.exit(0); }
const lock = JSON.parse(fs.readFileSync(dir + 'files/lock.json')), listed = new Set(['lock.json']);
for (const a of man.assets) { const l = lock[a.id]; assert.ok(l, `${a.id} not fetched`); assert.equal(l.license, 'CC0-1.0'); listed.add(l.file);
  assert.equal(crypto.createHash('md5').update(fs.readFileSync(dir + 'files/' + l.file)).digest('hex'), l.md5, a.id + ' md5'); }
for (const f of fs.readdirSync(dir + 'files')) assert.ok(listed.has(f), `unlisted file in assets/files: ${f}`);
console.log('assets ok (all CC0, md5 verified)');
