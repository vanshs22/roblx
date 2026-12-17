import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { validateScene, loadRegistry } from './validate.mjs';
const ex = () => JSON.parse(fs.readFileSync(new URL('./example_scene.json', import.meta.url), 'utf8'));
// test-only registry: the example needs an environment-category kit, which the real registry does not have yet
const reg = () => { const r = loadRegistry(); r.set('env.test_street', { id: 'env.test_street', category: 'environment' }); return r; };
const good = () => { const s = ex(); return s; };

test('valid scene passes and gets duration', () => { const s = good(); assert.deepEqual(validateScene(s, reg()), []); assert.equal(s.meta.duration_frames, 72); });
test('unknown asset', () => { const s = good(); s.characters[0].asset = 'nope'; assert.match(validateScene(s, reg()).join(), /not in registry/); });
test('timeline gap', () => { const s = good(); s.shots[1].start = 50; assert.match(validateScene(s, reg()).join(), /gap-free/); });
test('missing clip', () => { const s = good(); s.shots[0].actions[0].clip = 'Moonwalk'; assert.match(validateScene(s, reg()).join(), /not available/); });
test('action outside shot', () => { const s = good(); s.shots[1].actions[0].t = 99; assert.match(validateScene(s, reg()).join(), /outside shot/); });
test('proof-of-concept character blocked in final quality', () => { const s = good(); s.characters[0].asset = 'char.robot_expressive'; s.shots = []; s.meta.quality = 'final'; assert.match(validateScene(s, reg()).join(), /proof_of_concept_only/); });
test('bad shot type', () => { const s = good(); s.shots[0].type = 'selfie'; assert.match(validateScene(s, reg()).join(), /bad type/); });

test('actor checks: unknown expression, bad hair style, missing clip on actor', async () => {
  const { validateScene } = await import('./validate.mjs');
  const s = JSON.parse(fs.readFileSync(new URL('../scenes/char_showcase.json', import.meta.url)));
  assert.deepEqual(validateScene(structuredClone(s)), []);
  const b = structuredClone(s); b.shots[0].actors[0].emotion = 'grumpy'; b.characters[1].look.hair.style = 'mohawk'; b.shots[1].actors[0].clip = 'Moonwalk';
  const errs = validateScene(b).join('\n');
  assert.match(errs, /expression grumpy unknown/); assert.match(errs, /hair style mohawk unknown/); assert.match(errs, /clip Moonwalk not available/);
});
