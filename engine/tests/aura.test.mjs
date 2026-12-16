// aura act: a persistent coloured glow around a character (compile -> tl.auras; player -> additive sprite + capped light).
import assert from 'node:assert/strict'; import { compileWith, refuses, fixture, frames, rgb, mean } from './_fx.mjs';
const tl = compileWith([{ act: 'aura', who: 'juno', at: 'start', dur: 2, color: '#30a0ff' }]), a = tl.auras?.[0];
assert.ok(a, 'aura act must add tl.auras'); assert.equal(a.who, 'juno'); assert.equal(a.scale, 1.5); assert.equal(a.color, '#30a0ff'); assert.ok(Math.abs(a.t1 - a.t0 - 2) < 1e-9);
assert.equal(compileWith([{ act: 'aura', who: 'juno', at: 'start', color: '#30a0ff' }]).auras[0].t1, tl.duration, 'no dur: the aura lasts to the end');
assert.match(refuses([{ act: 'aura', who: 'juno', at: 'start', color: '#30a0ff', colour: 'red' }], /unknown field "colour"/), /unknown field/);
assert.match(refuses([{ act: 'aura', who: 'juno', at: 'start' }], /color must be/), /color must be/);
assert.equal(compileWith([]).auras, undefined, 'a story without the act gets no auras key');
// render: the same fixture frame without and with the aura; the glow must tint the frame toward its colour
const f = fixture(); f.auras = [{ who: 'adult', t0: 1, t1: 4, color: '#30a0ff', scale: 1.5, i: 1 }];
const [off] = (await frames(fixture(), [45])).map(rgb), [on] = (await frames(f, [45])).map(rgb), db = mean(on, 2) - mean(off, 2), dr = mean(on, 0) - mean(off, 0);
assert.ok(db > 0.8 && db > dr + 0.5, `the aura must add blue light: blue +${db.toFixed(2)}, red +${dr.toFixed(2)}`);
console.log(`aura ok: blue +${db.toFixed(2)}, red +${dr.toFixed(2)}`);
