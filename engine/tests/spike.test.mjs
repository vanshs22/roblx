import assert from 'node:assert'; import { open, grab, sha } from '../render.mjs';
const { p, close } = await open('spike.html', 540, 960);
const a = await grab(p, 10), b = await grab(p, 10);
assert.equal(sha(a.png), sha(b.png), 'same frame twice must be bit-exact');
await grab(p, 55); const c = await grab(p, 10);                 // order independence
assert.equal(sha(a.png), sha(c.png), 'frame must not depend on previously rendered frames');
assert.ok(a.tel.inFrame, 'hero fully in frame'); assert.ok(a.tel.heroPx > 500, 'hero has pixels');
assert.ok(a.tel.occludedFraction > 0.02 && a.tel.occludedFraction < 0.9, 'occluder partially hides hero: ' + a.tel.occludedFraction);
console.log('spike ok', JSON.stringify(a.tel));
await close();
