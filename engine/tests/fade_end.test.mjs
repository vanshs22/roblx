import assert from 'node:assert/strict'; import { drawHud } from '../src/hud.js';
const alphaAt = (t, items, end = 49) => { const fills = [], st = { globalAlpha: 1 }, g = new Proxy(st, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? () => ({ width: 10 }) : k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : (...a) => { if (k === 'fillRect' && a[2] > 5) fills.push(o.globalAlpha); }, set: (o, k, v) => { o[k] = v; return true; } }); drawHud(g, 10, 10, items, t, end); return fills.at(-1) ?? 0; };
const fade = [{ kind: 'fade', t0: 48.21, t1: 48.91 }];
assert.ok(alphaAt(48.5, fade) > 0.3 && alphaAt(48.5, fade) < 1);
assert.equal(alphaAt(48.93, fade), 1, 'FADE_END fixture did not fire: picture reappears after the fade');
assert.equal(alphaAt(48.967, fade), 1);
assert.equal(alphaAt(10, [{ kind: 'fade', t0: 10, t1: 10.5 }], 49) >= 0, true);
assert.equal(alphaAt(11, [{ kind: 'fade', t0: 10, t1: 10.5 }], 49), 0, 'a mid-film fade must release');
console.log('fade_end ok');
