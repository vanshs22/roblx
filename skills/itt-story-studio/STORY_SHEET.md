# How to make a video: one story file

You write ONE file, `stories/<name>.json`. `tools/tell.py` makes the voice, the timing, the cuts, the cameras and the project from it.
Copy `stories/lies.json` (a father who lies) or `stories/balloon.json` (a baker without a balloon) and change it. Never write shot files by hand.

**A video is told, not played.** One narrator tells it. Every sentence gets its own picture, and the picture shows what the sentence NAMES. People standing in a room and talking is not a story.

## 1. The story (do this before any JSON)

Fill these. If one is weak, the video is weak. `node ideas.mjs` in the engine folder deals idea cards.

| Field | Question | Example |
|---|---|---|
| `rule` | What strange rule does this town have? You must SEE it, and it must come in small and big. | a lie lifts you off the ground |
| `odd` | Which harmless detail does the hero's person have? | Dad wears iron boots |
| `twist` | What did that detail really mean? No new magic. | not for work: they hide that he is not fine |
| `feeling` | What does the viewer feel at the end? | a lump in the throat, then a smile |

Then write the sentences in this order. 65 to 92 words, 12 words at most in a sentence, words a ten-year-old says.

| `step` | Job | Example |
|---|---|---|
| `rule` | start with "In this town" and the rule | In this town, every lie lifts you off the ground. |
| `how` | the small one, then the big one, as a joke | Small lie? One inch. / Big lie? We tie the mayor to his statue. |
| `law` | what may never happen (may be left out) | One law: never lie outside. |
| `person` | somebody we like | My dad never floats. |
| `odd` | the detail, waved away | Just iron boots. "For work," he says. |
| `wrong` | it breaks, step by step, one action a sentence | Then the boots broke. / "Dad, are you okay?" / "I'm fine," he said. / And up he went. |
| `try` | the first try fails | I grabbed the rope. It snapped. |
| `truth` | somebody says or does the hard thing, and that solves it | I shouted, "I miss Mom too!" / He stopped. "I'm not fine." / And he came down. |
| `last` | the odd detail again, now changed. Never explain a lesson | Today he walked me to school. Barefoot. |

Test it: read only the sentences to somebody. Can they say the rule, the problem and the twist? Does each sentence follow with BUT or SO, never AND THEN? Would you tell it to a friend? If not, write it again.
Show the user the sentences and the picture list first.

## 2. The pictures

Ask of each sentence: which thing, person or place does it name? Show that.

| The sentence | `see` |
|---|---|
| a new place, "everyone" | `view long` (a view of the place) or `wide` |
| names a thing | `close boots push_in`: the thing fills the picture. Nobody needs to be in it |
| names a person for the first time | `full dad push_in` |
| a feeling, a question, a secret | `close mia push_in` |
| makes somebody strong / small | add `low` / `high` |
| something breaks or changes | two `pictures`: before, and after from the word on |
| the last one | something left behind, `pull_out` |

`see` = size + whom or what + move + angle. Sizes: `wide full mid close extreme view`. Moves: `push_in pull_out orbit slide static`. Angle: `low high`. `side:20` goes round the person.
Your own camera: `"camera": {"keys": [{"at": 0, "from": [x,height,z], "look": [x,height,z], "fov": 34}, {"at": "end", ...}]}`. Use it for feet, for somebody who leaves the picture, and to look down from the sky.
**Show the difference.** Somebody who lacks what all others have stands in front of others who have it.
**The odd thing is a hero too.** Show it alone and large, as the same model, when it is named, when it breaks and in the last picture.
A picture ABOUT a detail of a person (boots, hands) also gets `"of": "boots"`.

**Settings.** `"in": "<place> <time>"`. At least 5 different ones. The same place at another time is a new one and costs nothing. Let the light follow the story: noon for the wonder, golden for the person we like, sunset when it breaks, night for the worst, morning for the end.

| Place | Views | Good for |
|---|---|---|
| `lane` | `long low above sky` | the town street with the clock tower; crowds, night, walking |
| `square` | `tied` | a statue, a sign, a speech |
| `porch` | `front` | home. People stand at z 0.5 to 2 |
| `classroom schoolyard room bedroom shop_inside park beach forest` | none: use a person, a thing or your own camera | engine places |

## 3. People and things

```json
"who": {"mia": {"at": [0, 0.6], "turn": 10, "do": ["look dad", "recoil @snapped"], "feel": ["worried", "shock@snapped"]}}
```
`at` is [right, toward us] in metres. `turn` 0 faces us, 180 shows the back. The hero wears one strong colour nobody else has.

- `do`: `verb what @word for seconds`. `float 3 @up for 1.2`, `walk 0,2`, `look up`, `look dad`, `wave @never`, `hold_up`, `point sign`, `cheer`, `cower`, `recoil`, `shout`, `jump`, `kneel`, `lie_down`.
- `feel`: `smile happy laugh worried sad crying scared terrified shock surprised angry smug embarrassed determined`. `talk@word for 0.9` moves the mouth and keeps the feeling. Put it on a line somebody says.
- `@word` is a word said in this picture; `@word+0.2`, `@word#2` (second time), `@end-0.5`.
- `"quote": "dad"`: words in quotation marks are spoken by dad's own voice.
- Small things need a place at eye height: `{"thing": "table", "at": [0, 1.2]}` and `{"thing": "bread", "name": "bread", "at": [0, 0.8, 1.2]}` ([right, height, toward us]). Balloons and lanterns hang in the air the same way.
- Keep the space in front of a face free. Put many things round and behind the person.
- `things`, `builds`, `crowds`, `ropes`, `fx`: the engine's own fields. `fx`: `sparks shake glow rain snow fire smoke puff confetti lightning`, and `words` for letters that rise from a head.
- Name a thing and let somebody `look` at it, `point` at it or `give` it: in `mid`, `full` and `wide` pictures the camera then keeps it in.
- `sound`: `["a thick rope snapping @snapped -7db"]`, what the picture sounds like in plain words. Give nearly every picture one. Main event -7 to -10db, small ones -11 to -15db, air and crowds -19db.
- Captions come by themselves: up to three words, the spoken one yellow.
- `key`: one coloured caption word where it matters. `pause`: silence before the line. `"hush": true`: the music stops for the twist.

## 4. Steps

1. `python3 tools/tell.py stories/<n>.json <engine> --check`: fix every BLOCK. They are what good videos have and weak ones lack.
2. `python3 tools/tell.py stories/<n>.json <engine> --voices <dir>`: 20 to 27 s, no picture over 3.4 s.
3. `node tools/motion.mjs <engine> <engine>/<n>`: fix SLIDE, THROUGH, WHIRL, INSIDE. FRAME and AWAY are fine where you did it on purpose.
4. `python3 tools/look.py <engine> <n>`: LOOK at every picture and ask:
   - With the sound off, do I know what this sentence says?
   - Is the thing it names whole, and larger than anything else?
   - Is the face the right feeling at the START and at the END? Is an arm, hair or a hat in front of it?
   - Is a quarter of it empty ceiling, floor or grass? Come nearer or turn the camera.
   - Is it a different picture from the one before?
   Fix, then draw only those: `--only 05,06`.
5. `python3 tools/gate.py <engine>/render <engine>/<n> v1 --draft`, `tools/soundtrack.py`, `tools/finish.py`, `tools/video_qa.py`.
6. Watch two pictures of every second. Fix the largest fault first. Show the user the draft, then make it HD.

**Voices.** `pip install kokoro-onnx`; put `kokoro-v1.0.onnx` and `voices-v1.0.bin` (github.com/thewh1teagle/kokoro-onnx, release model-files-v1.0, free, Apache-2.0) in `<dir>/kokoro`. `af_heart` is the best narrator.

## New places and things

Streets are wet (`"wet": 0.75` on the paving): puddles that mirror lamps and houses give more depth than anything else. A place is a file in `library/places` with `builds` and `views` (`from`, `look`, `fov`). It needs a landmark at the end of the street, houses on both sides, lamps, clutter, and something near the lens. A thing is a file in `library/builds`: a flat list of parts. Give it one or two features that name it at a glance, in the same colours as when somebody wears it.
