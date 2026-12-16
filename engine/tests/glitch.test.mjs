// glitch act: a HUD time-jump transition (RGB-split bars + REW/FF label), seeded so every render draws the same thing.
import assert from 'node:assert/strict'; import { drawHud } from '../src/hud.js'; import { compileWith, refuses } from './_fx.mjs';
const calls = (items, t) => { const log = [], st = { globalAlpha: 1, fillStyle: '' }; const g = new Proxy(st, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? () => ({ width: 10 }) : (...a) => { if (k === 'fillRect' || k === 'fillText') log.push([k, o.fillStyle, +o.globalAlpha.toFixed(4), ...a.map(v => typeof v === 'number' ? +v.toFixed(2) : v)]); }, set: (o, k, v) => { o[k] = v; return true; } }); drawHud(g, 720, 1280, items, t, 99); return log; };
const it = [{ kind: 'glitch', t0: 2, t1: 2.25, label: 'REW', seed: 3 }], a = calls(it, 2.1);
assert.ok(a.filter(c => c[0] === 'fillRect' && c[1] === '#ff1e3c').length >= 5 && a.some(c => c[1] === '#00e5ff'), 'red and cyan split bars');
assert.ok(a.some(c => c[0] === 'fillText' && c[3] === 'REW'), 'REW label drawn');
assert.deepEqual(calls(it, 2.1), a, 'identical every render'); assert.notDeepEqual(calls(it, 2.1 + 1 / 30), a, 'bars re-roll each frame');
assert.equal(calls(it, 1.9).length + calls(it, 2.3).length, 0, 'nothing outside the window');
assert.ok(calls([{ ...it[0], label: 'FF' }], 2.1).some(c => c[3] === 'FF') && calls([{ ...it[0], label: 'next day' }], 2.1).some(c => c[3] === 'NEXT DAY'), 'FF and free text labels');
const tl = compileWith([{ act: 'glitch', at: 'w:seven', label: 'FF' }]), h = tl.hud.find(x => x.kind === 'glitch');
assert.ok(h && Math.abs(h.t1 - h.t0 - 0.25) < 1e-9 && h.label === 'FF', 'glitch act adds a 0.25 s hud item: ' + JSON.stringify(h));
assert.match(refuses([{ act: 'glitch', at: 'w:seven', text: 'REW' }], /unknown field "text"/), /unknown field/);
console.log('glitch ok');
