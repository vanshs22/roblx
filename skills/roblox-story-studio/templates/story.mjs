// Starter for a new story. Copy it, fill the story card first, then replace the example beats. Run:  node story.mjs   (writes bible/beats/scene next to it)
// Reference: references/authoring.md (every call), references/direction-bible.md (what to choose), references/writing-masterclass.md (what to say).
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, face, em, arm, body, stance, walk, turn, look, speak, fx, sfx, flash, shake, vig, badge, S, shot } from '../../engine/tools/dsl.mjs';   // fix this path to engine/tools/dsl.mjs
const dir = path.dirname(fileURLToPath(import.meta.url));

const st = new Story(dir, {
  title: 'WORKING TITLE', profile: 'comedy',            // comedy | warm | horror (pacing gate, see data/profiles.json plan_gate)
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    hero: { name: 'Maya', role: 'new kid who checks her watch', height_m: 1.3, look: { body: 'girl', top: { kind: 'jacket', color: '#1f9d8a' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'ponytail', color: '#2a1a12' }, wear: ['glasses'] } },
    // add 1 to 3 more people, each with a different top colour and silhouette
  },
});
const yard = st.world('yard', 'schoolyard', 'day');     // id, set, mood; see direction-bible.md for the sets

// beat 0: the hook. First frame = the strange thing on a person; an event inside 1.5 s.
st.beat({ job: 'hook', line: 'In this town, the clock tower is eight minutes fast.', world: yard,
  place: { hero: { at: 'yard', face: 'toward:hero' } },                     // mark name or [x,z]; face:'toward:<id>' or rotY
  ir: { loc: 'school yard under the clock tower', purpose: 'hook: the odd clock, Maya noticing' },
  do: [face('hero', 'confused'), em('think', 'hero', 'w:fast'), sfx('pop', 'start', 0.5)],
  shots: [shot.establish('clocktower', 'the odd clock on the first frame'), shot.medium('hero', 'Maya checks her watch against it', 'w:fast'), shot.reaction('hero', 'she frowns: it is wrong', 'w:eight')] });
// ... one st.beat(...) per narrated line, jobs in order: hook rule want crisis try try try turn payoff button. Flag turn and payoff { peak: true } and give them flash/shake/snap.
st.write(); console.log('wrote', dir, '-> next: node engine/tools/build_story.mjs', dir);
