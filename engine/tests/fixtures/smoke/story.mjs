// Smoke story for the DSL, C5/C6 and the storyboard tool. Usage: node tests/fixtures/smoke/story.mjs <outDir>
import { Story, face, em, arm, stance, walk, turn, look, sfx, S, shot } from '../../../tools/dsl.mjs';
const st = new Story(process.argv[2], { title: 'Smoke', profile: 'comedy', cast: {
  maya: { name: 'Maya', role: 'new kid, checks her watch', height_m: 1.3, look: { body: 'girl', top: { kind: 'jacket', color: '#1f9d8a' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'ponytail', color: '#2a1a12' }, wear: ['glasses'] } },
  ortiz: { name: 'Mr. Ortiz', role: 'caretaker with the tower key', height_m: 1.85, look: { body: 'man', top: { kind: 'sweater', color: '#8a5a3a' }, pants: { kind: 'plain', color: '#3b3526' }, hair: { style: 'buzz', color: '#8d8f96' } } } } });
st.world('yard', 'schoolyard', 'day');
st.beat({ job: 'hook', line: 'In this town, the clock tower is eight minutes fast. Fixing it is against the rules.', world: 'yard', place: { maya: { at: 'yard', face: 'toward:ortiz' }, ortiz: { at: [14, 2], rotY: -1.57 } }, ir: { loc: 'school yard under the clock tower', purpose: 'hook' },
  do: [face('maya', 'confused'), em('think', 'maya', 'w:fast'), face('ortiz', 'smug', 'w:rules')],
  shots: [shot.establish('clocktower', 'the odd clock, first frame'), shot.medium('maya', 'Maya squints at her watch', 'w:minutes'), shot.reaction('ortiz', 'he knows something', 'w:Fixing')] });
st.write(); console.log('wrote', st.dir);
