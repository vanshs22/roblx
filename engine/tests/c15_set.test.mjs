// C15 set realism: fixtures that must fire, and the new GLB night set must score better than the old blocky one.
import assert from 'node:assert'; import fs from 'node:fs'; import { c15, layerOf } from '../critics/c15_set.mjs';
const rd = n => JSON.parse(fs.readFileSync(new URL(`../sets/${n}.json`, import.meta.url)));
const old = c15(rd('town_night')), neu = c15(rd('town_night_glb'));
assert.ok(old.warns.some(w => w.rule === 'blocky') && old.warns.some(w => w.rule === 'dry_night'), 'the old night town is blocky and dry: ' + JSON.stringify(old.warns.map(w => w.rule)));
assert.ok(!neu.warns.some(w => w.rule === 'blocky' || w.rule === 'dry_night'), 'the new one has GLB props and wet ground: ' + JSON.stringify(neu.warns.map(w => w.rule)));
assert.ok(neu.score > old.score, `score ${old.score} -> ${neu.score}`);
const lanes = [{ name: 'road', box: [-10, -3, 10, 3] }, { name: 'anywhere', box: [-60, -60, 60, 60] }];
assert.equal(layerOf({ at: [0, 2] }, lanes), 'fg'); assert.equal(layerOf({ at: [0, 8] }, lanes), 'mid'); assert.equal(layerOf({ at: [0, 30] }, lanes), 'bg'); assert.equal(layerOf({ at: [0, 30], layer: 'fg' }, lanes), 'fg');
const thin = c15({ mood: 'day', lanes, pieces: [{ kind: 'house', at: [0, 30] }, { kind: 'glb', file: 'bench', at: [0, 2] }] }); assert.ok(thin.warns.some(w => w.rule === 'layer_thin'), 'a set with one piece per layer is thin');
console.log(`c15 ok: town_night ${old.score} (${old.warns.map(w => w.rule)}) -> town_night_glb ${neu.score} (${neu.warns.map(w => w.rule)})`);
