// Face gallery: one kid, every face value in a close-up. Usage: node tests/fixtures/faces_gallery.mjs <outDir>; build_story with the skip flags; tools/stills.mjs.
import { Story, face, shot } from '../../tools/dsl.mjs';
const faces = ['neutral', 'happy', 'smile', 'grin', 'laugh', 'sad', 'cry', 'worried', 'scared', 'shock', 'surprise', 'angry', 'annoyed', 'smug', 'proud', 'embarrassed', 'confused', 'thinking', 'sleepy', 'bored', 'disgust', 'sly', 'determined', 'love'];
const st = new Story(process.argv[2], { title: 'Faces', profile: 'comedy', cast: { maya: { name: 'Maya', role: 'kid', height_m: 1.3, look: { body: 'girl', top: { kind: 'jacket', color: '#1f9d8a' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'ponytail', color: '#2a1a12' } } } } });
st.world('p', 'park_day', 'day');
faces.forEach((f, i) => st.beat({ job: i ? 'try' : 'hook', line: `Maya looks ${f} now.`, world: 'p', ...(i ? {} : { place: { maya: { at: 'mid', rotY: 0 } } }), ir: { loc: 'park' }, do: [face('maya', f, 'start')], shots: [shot.closeup('maya', `face ${f}`, 'start')] }));
st.write(); console.log('wrote', st.dir, faces.join(','));
