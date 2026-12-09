// Prop gallery: one kid holds each prop kind in turn. Usage: node tests/fixtures/props_gallery.mjs <outDir>; then build_story with the skip flags and tools/stills.mjs.
import { Story, face, prop, shot } from '../../tools/dsl.mjs';
import { PROP_KINDS } from '../../src/props.js';
const kinds = PROP_KINDS.filter(k => !['crown', 'hat', 'lantern', 'loaf', 'bus'].includes(k)).concat('loaf');
const props = Object.fromEntries(kinds.map(k => [k, { kind: k, size_m: k === 'cookie' || k === 'key' || k === 'cup' ? 0.28 : 0.4, start: { world: [0, -9, 0] } }]));
const st = new Story(process.argv[2], { title: 'Props', profile: 'comedy', props, cast: { maya: { name: 'Maya', role: 'kid with a prop', height_m: 1.3, look: { body: 'girl', top: { kind: 'jacket', color: '#1f9d8a' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'ponytail', color: '#2a1a12' } } } } });
st.world('p', 'park_day', 'day');
kinds.forEach((k, i) => st.beat({ job: i ? 'try' : 'hook', line: `Maya holds the ${k} up high.`, world: 'p', ...(i ? {} : { place: { maya: { at: 'mid', rotY: 0 } } }), ir: { loc: 'park' }, do: [face('maya', 'happy'), ...(i ? [prop(kinds[i - 1], [0, -9, 0], 'start')] : []), prop(k, { char: 'maya', socket: 'handR' }, 'start')], shots: [shot.medium('maya', `Maya shows the ${k}`, 'start')] }));
st.write(); console.log('wrote', st.dir, kinds.join(','));
