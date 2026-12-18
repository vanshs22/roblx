import assert from 'node:assert/strict'; import { moderate } from '../tools/scroll_moderator.mjs';
const V = (id, s, tag = 'slow') => ({ id, kind: 'x', scroll_s: s, tag });
const good = moderate([2, 12, 20, 30, null, null, null, null, 25, null].map((s, i) => V(i + 1, s)), 40);
assert.equal(good.ok, true); assert.equal(good.stayed, 5); assert.equal(good.gone_by_3, 1);
const bad = moderate([1, 2, 2, 2, 5, 6, null, 8, 9, 10].map((s, i) => V(i + 1, s, i < 4 ? 'slow hook' : 'confusing')), 40);
assert.equal(bad.ok, false, 'SCROLL_GATE fixture did not fire'); assert.ok(bad.fails.length >= 2); assert.equal(bad.findings[0].kind, 'finding');
console.log('scroll ok');
