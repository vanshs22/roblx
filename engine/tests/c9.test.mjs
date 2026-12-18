// C9 world critic: one clean story passes every rule; each fixture below breaks exactly one rule and must make it fire.
import assert from 'node:assert'; import { c9 } from '../critics/c9_world.mjs';
const timing = { lines: [{ words: [{ word: 'The', start: 0.1 }, { word: 'bench,', start: 1.0 }, { word: 'is', start: 1.4 }, { word: 'red', start: 1.6 }] }] };
const clean = () => ({
  tl: { fps: 30, characters: { a: { height_m: 1.4, look: { top: { color: '#3a6ea5' }, hair: { color: '#3a2620' } } } }, worlds: [{ id: 'w', mood: 'day' }],
    shots: [{ id: 's0', f0: 0, f1: 29, intent: { subjects: ['a'] } }, { id: 's1', f0: 30, f1: 59, intent: { subjects: ['a'], foreground: ['bench'] } }] },
  bible: { props: { cup: { size_m: 0.1 } }, nouns: [{ noun: 'bench', id: 'bench' }], palette: { azure: 'sky and her shirt', red: 'her hair' } },
  scene: { worlds: { w: { landmarks: { bench: { kind: 'bench', seat: 0.45, height_m: 0.8 }, door1: { kind: 'door', height_m: 2.1 } } } }, beats: [{ beat: 0, do: [{ act: 'stance', who: 'a', pose: 'sit', on: 'bench' }] }] } });
const run = x => c9(x.tl, x.bible, x.scene, {}, { timing });
const fires = (rule, x, where = 'errors') => { const r = run(x); assert.ok(r[where].some(e => e.rule === rule), `${rule} fixture did not fire: ${JSON.stringify(r)}`); if (where === 'errors') assert.ok(!r.ok); console.log(`PASS ${rule}: fixture fires in ${where} (${r[where].filter(e => e.rule === rule).length})`); };
{ const r = run(clean()); assert.deepStrictEqual([r.errors, r.warns], [[], []], 'clean story must give no C9 finding: ' + JSON.stringify(r)); assert.ok(r.ok); console.log('PASS clean: no C9 findings', JSON.stringify(r.metrics)); }
{ const x = clean(); x.scene.worlds.w.landmarks.door1.height_m = 3; fires('SCALE', x); x.scene.worlds.w.landmarks.door1.why = 'a giant lives here'; assert.ok(!run(x).errors.some(e => e.rule === 'SCALE'), 'a why silences SCALE'); console.log('PASS SCALE: why silences it'); }
{ const x = clean(); x.bible.props.stool = { kind: 'table', size_m: 0.5 }; fires('SCALE', x); }
{ const x = clean(); x.bible.props.cup.seat = 0.7; fires('SEAT', x); }
{ const x = clean(); x.bible.props.crate = { size_m: 0.9 }; x.scene.beats[0].do[0].on = 'crate'; fires('SEAT', x); delete x.scene.beats[0].do[0].on; const r = run(x); assert.ok(r.ok && r.metrics.skipped.some(s => s.startsWith('SEAT')), 'no on = skipped with a note'); }
{ const x = clean(); x.tl.characters.a.look.shoes = { color: '#22aa22' }; fires('PALETTE', x, 'warns'); }
{ const x = clean(); delete x.bible.palette; Object.assign(x.tl.characters.a.look, ['#ff0000', '#ffff00', '#00ff00', '#ff00ff', '#8000ff'].map(c => ({ color: c }))); fires('PALETTE', x, 'warns'); }
{ const x = clean(); x.tl.shots[1].f0 = 34; x.tl.shots[0].intent.subjects = []; fires('NOUNS', x); }
{ const x = clean(); x.bible.nouns = [{ noun: 'lamp', id: 'bench' }]; fires('NOUNS', x); assert.ok(run(x).errors[0].msg.startsWith('noun_unspoken'), 'absent noun is noun_unspoken'); }
{ const r = c9({ fps: 30, characters: { m: { height_m: 1.1, look: { outfit: '2m4pqtf8fr' } } }, worlds: [{ id: 'i', mood: 'interior' }] }, { props: { crown: { size_m: 0.55 } } }, { worlds: { i: {} }, beats: [{ do: [{ act: 'stance', pose: 'sit' }] }] }, {}, {});
  assert.ok(r.ok && r.metrics.skipped.length >= 3, 'an old bible with none of the new fields is skipped with notes: ' + JSON.stringify(r)); assert.ok(!r.metrics.skipped.some(s => s.startsWith('C9 stopped')), 'no internal error'); console.log('PASS tolerant:', JSON.stringify(r.metrics)); }
{ const r = c9(); assert.ok(r.ok); console.log('PASS empty: no throw'); }
// SET_COMPLETE / SET_LAYOUT: a clean cafe set gives nothing; each change below breaks one check. The place comes from the set name token "cafe".
const cafe = () => ({ mood: 'interior', pieces: [{ kind: 'room', size: [10, 8, 3.4] }, { kind: 'counter', id: 'counter', at: [0, -3], size: [4, 1] }, { kind: 'shelf', at: [-3.5, -3.7], size: [2] },
  ...[-3, 0, 3].map(x => ({ kind: 'table', at: [x, 1] })), ...[-3, 0, 3].map(x => ({ kind: 'hanglamp', at: [x, 1], y: 2.3 })), { kind: 'window', at: [-4.9, 0], rotY: 1.5708 }, { kind: 'bush', at: [4, -3], r: 0.4 }], marks: { door: [3, 3.6, 3.14] } });
const runSet = (def, o = {}) => c9({}, {}, { worlds: { w: { set: 'cafe_x' } } }, {}, { defs: { cafe_x: def }, ...o });
const setFires = (rule, re, def, o) => { const r = runSet(def, o), where = o?.strict ? 'errors' : 'warns', hit = r[where].filter(e => e.rule === rule && re.test(e.msg)); assert.ok(hit.length, `${rule} ${re} did not fire: ${JSON.stringify(r)}`); console.log(`PASS ${rule} ${re}: fires in ${where}: ${hit[0].msg}`); };
{ const r = runSet(cafe()); assert.deepStrictEqual([r.errors, r.warns], [[], []], 'clean cafe set: ' + JSON.stringify(r)); assert.deepStrictEqual(r.metrics.sets.cafe_x.engine_gaps, ['chair|stool', 'espresso_machine', 'door'], 'gap-only groups go to metrics'); console.log('PASS clean cafe set:', JSON.stringify(r.metrics.sets)); }
{ const d = cafe(); d.pieces.splice(1, 1); setFires('SET_COMPLETE', /has no counter/, d); }
{ const d = cafe(); d.pieces = d.pieces.slice(0, 5); setFires('SET_COMPLETE', /needs at least 10/, d); }
{ const d = cafe(); d.pieces.push({ kind: 'crate', at: [-3, 1], s: 0.45 }); setFires('SET_LAYOUT', /overlap/, d); setFires('SET_LAYOUT', /overlap/, d, { strict: true }); }
{ const d = cafe(); d.pieces[3].at = [-1.6, 1]; setFires('SET_LAYOUT', /two tables 0\.40 m apart/, d); }
{ const d = cafe(); d.marks.door = [3, 1.9, 3.14]; setFires('SET_LAYOUT', /blocks door/, d); }
{ const d = cafe(); d.pieces.push({ kind: 'crate', at: [7, 0] }); setFires('SET_LAYOUT', /outside the 10 x 8 m room/, d); }
{ const fs = await import('node:fs'), defs = {}; for (const f of fs.readdirSync(new URL('../sets', import.meta.url))) defs[f.replace('.json', '')] = JSON.parse(fs.readFileSync(new URL('../sets/' + f, import.meta.url)));
  const r = c9({}, {}, { worlds: Object.fromEntries(Object.keys(defs).map(k => [k, { set: k }])) }, {}, { defs }); assert.ok(r.ok && !r.metrics.skipped.some(s => s.startsWith('C9 stopped')), 'engine sets: warnings only: ' + JSON.stringify(r));
  console.log(`PASS engine sets: ${r.warns.length} set warnings, no errors`); }
console.log('c9 ok');
