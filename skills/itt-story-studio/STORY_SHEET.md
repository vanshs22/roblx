# How to make a video: one story file

You write ONE file, `stories/<name>.json`. `tools/tell.py` makes the voice, the timing, the cuts, the cameras and the project from it. Never write shot files by hand.

## The crew: nine people make this film, and you are all of them, one at a time

`python3 tools/crew.py stories/<n>.json` says who is next, what they own, what they must answer, and the numbers they need. Be only that person, change the story file wherever an answer comes out weak, write the answers in `stories/crew/<n>.json`, then `--sign <role>`.

| When | Role | Guards |
|---|---|---|
| on paper, before the pictures | `writer` | want, obstacle, turn. Every line follows with "but" or "so", never "and then". What pays off late is planted early |
| | `producer` | one promise, one picture nobody has seen, every place earns its scene |
| | `director` | the film works with the sound off; every camera has a reason |
| | `light` | warm against cold, thick or clear air, a change of light at the turn; faces are lit in every picture |
| | `animator` | wind-up, contact, follow-through; in every line somebody reacts |
| | `sound` | where it goes silent; three moments with layers |
| with the drawn pictures | `editor` | takes away; the end leads into the start |
| | `analyst` | the three places where strangers leave, and what was changed there |
| | `critic` | the three weakest pictures, what was there before and what is there now. A mark below 7 goes back to its owner |

`make.py --stills` waits for the first six, `make.py --video` for all nine. A signature falls when somebody changes what that role owns, so a new sentence sends the script through the writer again. That is wanted. Answers are checked against the story file: quoted words must stand in it, thrown-out ones must be gone. Do not write to please the check: an honest weak answer shows you what to repair. What this found in our own stories: nobody knew why there was a lunch for the bully (now grandpa "always packs two" in line 2), and the strongest girl in school was cowering (now she is only annoyed). Examples: `stories/crew/two_lunches.json`, `on_purpose.json`. A fresh helper as `analyst` or `critic` is better than you, because it did not write the story; one is enough.

## Every line must be seen, not only heard

Write `"must"` on every line first: one deed with its cause, as a stranger would say it with the sound off ("the girl shuts the door because something tall stands outside"). Then write the sentence for it. A rule, a reason or a feeling that nothing can draw does not survive: change the line. `make.py` stops without it, and states such as late, scared, strong or "every night" need a visible sign (`library/said.json`). Keep one time of day; a jump needs `"later": "why"` and something on screen that shows it.

- `"tone"`: `whisper`, `shout`, `cold`, `scared`, `soft` (speed, pitch and loudness of that line). `"pause"` is silence before it.
- Real recordings beat made sounds: `python3 tools/openverse.py "<the words in library/audio.json>" fx_<those_words_with_underscores>`. Free licences only, credited by itself; the service allows only a few requests a day.

**Then a stranger watches.** After `--stills`:

```
python3 tools/watch.py $ITT_ENGINE/<n> stills $ITT_OUT/watch      # hand brief.txt to a FRESH helper that saw nothing; save its answer as answer.txt
python3 tools/watch.py $ITT_ENGINE/<n> --judge answer.txt         # hand judge.txt to another fresh helper; save as verdict.txt
python3 tools/watch.py $ITT_ENGINE/<n> --score verdict.txt        # direct the failed lines again. Never weaken a "must" to pass
```

`--video` stops on a figure that stands still while told to move, walks through somebody, faces away or leaves the picture. `--hd` waits for the watcher.

## 0. What kind of story is it?

Set `"form"`. `library/forms.json` says for each form which steps, how many words, how fast the cuts.

| The user wants | `form` | Copy | Read |
|---|---|---|---|
| a strange rule, a creature, a town, a secret | `mystery` (the default) | `stories/moon.json` | parts 1 to 4 |
| a fight, a hidden strength, a duel | `power` | `stories/on_purpose.json` | part 0A, then 3 and 4 |
| a pet, a joke that wins, a school ranking | `underdog` | `stories/slow.json` | part 0B, then 3 and 4 |
| an insult, an argument, comedy between people | `comeback` | `stories/two_lunches.json` | part 0C, then 3 and 4 |
| zombies, a bunker, the end of the world | `survival` | `stories/the_door.json` | part 0D, then 2 to 4 |

**Any other topic** (fantasy, sport, crime, history, science fiction): ask what carries it. A blow = `power`. A laughed-at person or thing = `underdog`. Words = `comeback`. A danger outside = `survival`. A rule or a secret = `mystery`. Then take the promise, the tempo and the `"genre"` from `library/genres.json`. **The user brings a finished script:** keep their words. Only split them into lines, give each line a step and its pictures, and say which BLOCKs their text causes.

**Before the hook, answer eight questions in one line each:** Who is it for? Whose side are we on? What do they want in this minute? Who or what is in the way? What do we see that nobody has seen before? What does the viewer believe that is wrong? What is the biggest picture? What is the last picture?

**The hook comes first, for every form.** Write 8 openings (first words + first picture), each working in a different way: in the middle of the action, an impossible fact, an unfair insult, a countdown, an odd object, a broken rule, a secret, a wrong reaction. Put them in `hooks.json` with the opening of one good reference among them, then `python3 tools/panel.py --hooks hooks.json > brief.txt`, a FRESH helper answers, `python3 tools/panel.py --hooks hooks.json --score answer.txt`. Show the user the best four and let them choose. The votes are a hint: a real video the user likes got 31%.

## 0A. Fights and power (`form: power`)

**Story.** The hero can do something huge and hides it. Say it in the first ten words, show the loss and the secret smile. Steps:

| `step` | Job | Example |
|---|---|---|
| `claim` | the impossible claim, in the middle of a blow (12 words at most) | I have lost every fight at this school. On purpose. |
| `proof` | what happened the one time they did it. Show the damage, not the deed | The last time I hit back, the school needed a new gym. |
| `cost` | what hiding it costs, every time | So every Friday, Bruno gets one free punch. |
| `wrong` | today it hits somebody they love | But today I was late, so he picked my little sister. |
| `clash` | the first proof in front of everybody. Short | He swings. And his fist just stops. |
| `still` | the enemy understands. Music stops | He whispered, "What are you?" |
| `turn` | a tiny answer, a tiny movement | "Late," I said. And I flicked him. |
| `blow` | the damage, counted | One finger. Three walls. |
| `after`, `last` | somebody makes it small, then one line that turns it all round, with the biggest picture | She's the strong one. |

**One action, many cameras.** Do not invent a fight. Take a phrase from `library/action.json` and say on which word it lands:

```json
{"in": "school_hall noon", "action": {"play": "free_punch", "a": "bruno", "b": "kai", "hit": "fight", "at": [-0.6, 0.9]},
 "angles": [{"see": "pov kai"}, {"on": "fight-0.12", "see": "fist kai"}, {"on": "this", "see": "side bruno low"}, {"on": "purpose", "see": "down kai"}]}
```
Fight phrases: `free_punch stop_fist flick_launch lean_punch flurry leg_sweep stare_down`. With a thing (`"thing": "lunchbox"`): `snatch hand_over kick_away throw_in slam_down`; `throw_in` brings its own bin, `slam_down` its table. They bring moves, faces, flash, shake, slow motion and sound. `a` does it and stands left; `"turn": 180` swaps the sides. The voice never slows down. `who` adds bystanders, and extra `do`/`feel` for the two. A line without `"in"` goes on with the same moment: give it only a `see`.

| `see` angle | Shows | Use it for |
|---|---|---|
| `pov kai` | what kai sees | a fist or a creature comes at YOU; once in a video, it is very close |
| `fist kai` | the contact, kai's side | the moment itself; cut to it 0.1 s before |
| `side bruno` | who stands where; add `low` | right after the contact |
| `over kai` | past kai's shoulder | the threat |
| `face kai` | what it does to them | after the blow, at a quiet line |
| `hero bruno` | from the floor, tilted | power |
| `down kai` | the face of somebody on their back | a defeat, a secret smile |
| `back bruno near:1.8 low static` | from behind, so a flying body comes over the lens | a launch |
| `feet`, `low`, `top` | a detail, along the floor, from above | |

Creatures get the same cameras: `face snail`, `hero brute`, `over kai to=brute` (the build needs a `name`). Something that `float`s takes the camera with it.
A named thing that stands somewhere is a target too: `face lunchbox`.
Add `to=mia` (they face each other, no phrase), `with` (the lens runs along), `tilt:8`, `near:1.2` (further away), `out`, `static`, `flip`, `up:0.2`, `look:0.3`.
The hit: music and air stop for half a second before a big contact, by themselves. Captions follow the form: 2 big words for `power`, 3 for `mystery`.
Rules: never the same angle twice in a row; 5 kinds or more in a video; the middle shot 1.3 s or less. Let a sentence end, then give the blow room: `"rest": 0.5` to `1.0`.
**Not too near.** The angles already stand far enough to show people whole with the place round them. `tell.py` blocks a story when fewer than 7 of 10 pictures show somebody from head to feet. Come closer (`near:0.75`) for one or two pictures at most.
**A fight is an exchange, not one blow.** Attack, miss, attack, miss, then the turn: `flurry` (three misses, about 3 seconds of text), then `stop_fist`, then a quiet line, then `flick_launch`. After the launch show where they land, in a second picture. Light it: `"in": "school_hall night"` with `"lamps": 0` switches the lamps off, and the `aura` and the flash then light the scene. `fx`: `aura` (light round a body: `"on"`, `"from"`), `speed_lines`, `impact`.
**People.** One shape and one colour each: small and yellow against huge and wine red.
**Places.** Rooms are bright: walls and ceilings of a build get `"shadow": false` on every part. The side camera needs 4 m of free space in front of the fighters.

## 0B. The laughed-at one wins (`form: underdog`)
`rank` everybody got something great > `mine` I got a joke > `laugh` they laugh, a face that hurts > `sign` one small thing is not normal > `wrong` it gets dangerous > `show` the impossible happens, and stays on the screen > `reveal` what the joke really is, in one sentence > `after`, `last` a small quiet line, then the funniest consequence. The joke is a creature with a face (`library/builds`: `snail`, `brute`, `watcher`, `dog`, `moon`), tiny next to something huge. A monster must look dangerous: dark, bent forward, claws, teeth, burning eyes, taller than two people (`brute`; its jaw opens on `roar`, its eyes go round on `surprised`). Never explain the power before it is seen.

## 0C. The calm answer (`form: comeback`)
`insult` the unfair sentence, in the first two seconds, said to the camera's side > `calm` five words, no anger > `again` the bully goes further > `trap` they say or do the one thing that will be used against them > `snap` it closes, seen, not told > `still` a face with the music off > `after`, `last` the last word. Half of it is speech: `"quote": "bruno"`. Camera: `over` one, `over` the other, `face` on the word that hurts, `side` when it turns. No lesson. Nobody is insulted for a body, a country or an illness.

## 0D. The last safe place (`form: survival`)
`loss` what one touch or one bite does, seen in the first sentence > `shelter` where we live now > `law` the one thing nobody may do > `quiet` a joke, a warm moment > `tempt` somebody known knocks > `open` they do it > `truth` what was really outside > `last` the place again, changed. Dark, but faces are bright: a lamp or a window beside every face.

**Said, so seen.** A thing the sentence names must be in its picture, and a deed it names must be done in it: "he threw it in" needs the thing, the bin and `throw_in`. `tell.py` blocks the rest. When it is meant to stay hidden (somebody knocks outside), put the word in `"unseen": ["knocked"]`. In `comeback`, the words in `trap` must be said by the bully first, and a word of them must come back at the end.

**A video is told, not played.** One narrator tells it. Every sentence gets its own picture, and the picture shows what the sentence NAMES. People standing in a room and talking is not a story.

## 1. A mystery (`form: mystery`): the story, before any JSON

Fill these. If one is weak, the video is weak. `node ideas.mjs` in the engine folder deals idea cards.

| Field | Question | Example |
|---|---|---|
| creature | WHO will they remember? One creature or giant thing with a face, a shape a child could draw, that is in most pictures and WANTS something | a giant moon that counts the kids |
| `rule` | What does it do, when, and what happens if you get it wrong? You must SEE it. | at nine it counts; a wrong number, and it opens your house |
| `odd` | Which harmless detail does the hero's person have? | Pip hides his dinner |
| `twist` | What did that detail really mean? No new magic. The scary one had a good reason. | its own kid was under the bed, eating it |
| `feeling` | What does the viewer feel, in order? | dread, a laugh, then warmth |

Then write the sentences in this order. 65 to 92 words, 12 words at most in a sentence, words a ten-year-old says.

| `step` | Job | Example |
|---|---|---|
| `rule` | when, who, what it does. The creature is already on screen, doing it, with somebody running from it. Never "In this town ...": viewers leave on it | Every night at nine, the moon counts the kids. |
| `hook` | what went WRONG last night. Told within 24 words (7 seconds). It raises one question the end answers | Last night, it counted one too many. |
| `how` | the price, seen on somebody else | If the number's wrong, it opens your house to check. |
| `odd` | our person and their detail, as a small joke | And my little brother Pip was hiding his dinner. |
| `wrong` | it comes for us, step by step, one action a sentence | One. That's me. Two. That's Pip. / Three. / We don't have a three. |
| `try` | the first try fails, and the biggest picture of the video happens | I pulled Pip down. Off came the roof. |
| `truth` | a joke breaks the fear, then the reveal, then the creature's reason | And under Pip's bed, something burped. / Number three: a baby moon, full of Pip's dinner. / It was looking for its kid. |
| `last` | the first line again, now friendly, with the thing that was counted or feared turned into a joke. The first picture comes back too, with the mood reversed | Now it counts at six. One, two, three, four for dinner. |

(`law` and `person` may be added.) Rules that blind viewers taught us:
- Name nobody who does not come back. Every person is the narrator, their family or the creature.
- A number, a name or a rule that is said is also SEEN in the same picture.
- Say who somebody is in the same breath: "my little brother Pip".
- Whatever is hidden is hinted at early, so the reveal pays off.
- Fear, joke, fear, joke. Two pictures of the same mood in a row lose people.

Test it: read only the sentences to somebody. Can they say the rule, the problem and the twist? Does each sentence follow with BUT or SO, never AND THEN? Would you tell it to a friend? If not, write it again.

**The scroll test. Do this before you build anything.** Write what each picture shows in its `why`, then `python3 tools/panel.py stories/<n>.json > brief.txt`. Give the file to a FRESH helper that has seen nothing else and may read only that file. Save its answer and run `python3 tools/panel.py --score answer.txt`. While it says BLOCK: fix the moment most viewers name, and ask a new fresh helper. The bar is what the opening of a real viral reference got from the same panel. It is a rehearsal by ten imagined viewers, not a promise of views. It is noisy: the moon story got 3 or 4 of 10 in every one of six runs, whatever changed. So fix what two runs both name, then stop and show the user.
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
| `kids_room` | `room window down under_bed` | a bedroom with a huge window, two high beds and a roof that comes off |
| `porch` | `front` | home. People stand at z 0.5 to 2 |
| `school_hall school_front gym broken_hall` | none: use named angles | corridor with lockers, the front with the clock and a road, a gym with a hole, a corridor with three broken walls |
| `classroom schoolyard room bedroom shop_inside park beach forest` | none: use a person, a thing or your own camera | engine places |

**Distance.** Show people with the room round them. Most pictures are `mid`, `full` or your own camera with everybody in it; `close` is for one feeling, `extreme` at most once. Two people who act together are both whole in the picture. A 9:16 picture is narrow: to get 4 metres of width at `fov` 40, stand 10 metres back.
**The words take the band from 58 to 70% of the height.** Aim the camera lower than the people, so faces and the thing of the sentence stand above the words.
**A bed, a table or a wall may not fill half the picture.** In front of somebody in bed, stand to the side and higher, and let the creature look in behind.
**A face hidden behind a wall is a wasted creature.** Lift it above the wall, or put it whole in the window.
**The second picture decides.** People in front with their faces to us, the creature huge and bright right behind them. A small face in a dark room lost viewers in two tests.
**One movement a picture.** A giant that goes up and comes down again in two seconds looks like a mistake; let it start half hidden and rise.
**Somebody always does something.** `tell.py` blocks a picture in which nobody moves.

**Shot names a director knows** also work as the first word of `see`: `cold_open_macro` (close), `hero_bokeh_mcu` (mid), `ots_combat_clear` (over), `macro_verb_insert` (close), `scale_tilt_reveal` (low), `dutch_tension_push`, `rapid_reaction_cut` (face), `front_orbit_arc` (full, orbit), `crowd_frozen_wide` (wide), `cliffhanger_push_to_black` (eye, push in).

**A punch needs no placing.** Give the attacker `"do": ["punch @swung"]` and the other person in the picture: the attacker is stood an arm's length away, the fist stops 5 cm from the face, and `fist a to=b` films both faces and the gap. If time stops on it, the one about to be hit stays in every later frozen picture.

## 3. People and things

The head of the file: `title form genre narrator cast lines` and the fields your form asks for (`fields` in `library/forms.json`). Copy the head of an example. `"cast": {"kai": {"look": "hidden_hero", "voice": {"kokoro": "am_onyx", "pitch": 0.95}}}`: a voice only for somebody who speaks.
Looks (`library/looks.json`): `hidden_hero` (yellow hoodie boy), `little_sister` (pink, pigtails), `school_giant` (huge, wine red, gold chain), `hero_boy hero_girl small_kid rival best_friend teacher grandpa grandma king knight inventor shopkeeper`. Narrator voices: `af_heart` (woman, warm), `am_puck` (boy, cheeky), `am_onyx` (deep).

```json
"who": {"mia": {"at": [0, 0.6], "turn": 10, "do": ["look dad", "recoil @snapped"], "feel": ["worried", "shock@snapped"]}}
```
`at` is [right, toward us] in metres. `turn` 0 faces us, 180 shows the back. **Leave both out** unless the place matters: whoever has no `at` gets one, apart from the others, turned to them, and the same spot the next time you are in that place.

Faces may also be named as a director would: `stoic curious humiliated bracing smirk glint`. The hero wears one strong colour nobody else has.

- `do`: `verb what @word for seconds`. `float 3 @up for 1.2`, `walk 0,2`, `look up`, `look dad`, `wave @never`, `hold_up`, `point sign`, `cheer`, `cower`, `recoil`, `shout`, `jump`, `kneel`, `lie_down`.
- `feel`: `smile happy laugh worried sad crying scared terrified shock surprised angry smug embarrassed determined`. `talk@word for 0.9` moves the mouth and keeps the feeling. Put it on a line somebody says.
- `@word` is a word said in this picture; `@word+0.2`, `@word#2` (second time), `@end-0.5`.
- `"quote": "dad"`: words in quotation marks are spoken by dad's own voice.
- Small things need a place at eye height: `{"thing": "table", "at": [0, 1.2]}` and `{"thing": "bread", "name": "bread", "at": [0, 0.8, 1.2]}` ([right, height, toward us]). Balloons and lanterns hang in the air the same way.
- Keep the space in front of a face free. Put many things round and behind the person.
- A creature or a prop from `library/builds` acts like a person: `{"build": "moon", "name": "moon", "at": [0, 0.4, -5.4], "height": 3.4, "do": ["float 0.6 @many for 0.4", "look pip @Two"], "feel": ["sideeye", "shock@many"]}`. The same build with another `height` is its child. Faces: `sideeye crying angry laugh surprised blink` too. A build with the `name` of one in the place takes its position (a roof that does `fly 6 @Off for 0.8`); `"without": ["roof"]` leaves it out from then on.
- `things`, `builds`, `crowds`, `ropes`, `fx`: the engine's own fields. `fx`: `sparks shake glow rain snow fire smoke puff confetti lightning`, and `words` for letters that rise from a head.
- Name a thing and let somebody `look` at it, `point` at it or `give` it: in `mid`, `full` and `wide` pictures the camera then keeps it in.
- A number that is said pops up as big letters: `{"effect": "words", "on": "girl", "text": "1", "from": "One", "colour": "#ffd84a"}`. The picture needs room above the head.
- `sound`: `["a thick rope snapping @snapped -7db"]`, what the picture sounds like in plain words. Give nearly every picture one. Main event -7 to -10db, small ones -11 to -15db, air and crowds -19db.
- Captions come by themselves: up to three words, the spoken one yellow.
- `key`: one coloured caption word where it matters. `pause`: silence before the line. `"hush": true`: the music stops for the twist.

## 4. Steps

**One command does the chain.** `python3 tools/make.py --doctor` first: it names what this machine lacks and how to get it. `python3 tools/make.py stories/<n>.json --stills` runs steps 1 to 4. Use the single tools to repeat one step (`<engine>` is `$ITT_ENGINE`, `<dir>` is `$ITT_VOICES`).

1. `python3 tools/tell.py stories/<n>.json <engine> --check`: fix every BLOCK. They are what good videos have and weak ones lack.
2. `python3 tools/tell.py stories/<n>.json <engine> --voices <dir>`: 20 to 27 s, no picture over 3.4 s.
3. `node tools/motion.mjs <engine> <engine>/<n>`: fix SLIDE, THROUGH, WHIRL, INSIDE. FRAME and AWAY are fine where you did it on purpose.
4. `python3 tools/look.py <engine> <n>`: LOOK at every picture and ask:
   - With the sound off, do I know what this sentence says?
   - Is the thing it names whole, and larger than anything else?
   - Is the face the right feeling at the START and at the END? Is an arm, hair or a hat in front of it?
   - Is a quarter of it empty ceiling, floor or grass? Come nearer or turn the camera.
   - Is it a different picture from the one before?
   Fix, then draw only those: `--only 05,06`. Then `look.py <engine> <n> sheet.jpg --words` and show the user that sheet. Render only after their yes.
5. The video, after their yes: `python3 tools/make.py stories/<n>.json --video`. It does render, sound, edit, `video_qa.py` and `compare.py` (your film beside real ones of the same form). 25 s take about 8 minutes: start it detached (`setsid nohup ... &`).
6. Watch two pictures of every second. Fix the largest fault first. Then the scroll test again with the finished pictures: `python3 tools/panel.py stories/<n>.json <engine> --sheet sheet.jpg`. Show the user the draft, then make it HD.

**Voices.** `pip install kokoro-onnx`; put `kokoro-v1.0.onnx` and `voices-v1.0.bin` (github.com/thewh1teagle/kokoro-onnx, release model-files-v1.0, free, Apache-2.0) in `<dir>/kokoro`. `af_heart` is the best narrator. `pip install onnx` too: then every word's time is exact, and captions, cuts and sounds land on it.

## New places and things

**Real surfaces come by themselves.** `tools/polyhaven.py` fetches 16 photographed surfaces, 4 real skies for the light and 11 scanned things from polyhaven.com (CC0) once; `make.py` runs it. Ground and walls take the photo in the colour you ask for. In a build, `"look"` may be `brick tiles boards roof rock paving stone wood cloth`. Scanned things for any scene: `hydrant trash_can utility_box drum wood_box carton tyre boulder pot_plant fern floor_sign`.
**Light, shade and air come with the time of day** (`"in": "schoolyard golden"`), from `AIR` and `TIMES` in the engine's `light.ts`: sunbeams cut by real shadows, low mist that thickens with distance, dust in the light, leaf shade at the edges, cool shade against warm light, a darker upper edge. You choose the time and how thick the air is: `"air": 0` clear, `1` normal, `2` to `3` thick (a horror street, a morning field, after an explosion).

| Light | Says | Use it for |
|---|---|---|
| `noon` | clear, hard, ordinary | insults, jokes, school |
| `morning` | fresh, long beams | a new start, the last picture |
| `golden` | warm, home | love, memory, a reward |
| `sunset` | cool violet ground, burning windows | the turn, waiting, revenge |
| `overcast` | flat, thick | loss, dread, zombies |
| `night` | blue air, warm lamps | secrets, creatures; with `"lamps": 0` inside: a fight, fear |

Use at least two lights in a story and change at the turn. **Every picture needs a front, a middle and a back.** `library/dressing.json` puts low walls, plants and street things into every scene of a place. A picture is about 3 m wide at the people and 5 m wide 6 m behind them: what stands farther out is never seen. Add a line there for a new place, and keep the acting space free.

`generators/moon_room.py` makes a creature with a face, a room and its furniture; copy it.

Streets are wet (`"wet": 0.75` on the paving): puddles that mirror lamps and houses give more depth than anything else. A place is a file in `library/places` with `builds` and `views` (`from`, `look`, `fov`). It needs a landmark at the end of the street, houses on both sides, lamps, clutter, and something near the lens. A thing is a file in `library/builds`: a flat list of parts. Give it one or two features that name it at a glance, in the same colours as when somebody wears it.

## Characters (the character designer's job)

Every figure is the human build: shaped shoulders and waist, a neck, round limbs, fingers. Give a cast entry `"build": "blocky"` only for a deliberate toy or statue.

Start from `library/cast10.json` (ten designed characters) and change it; do not invent a figure from nothing. Draw a sheet and look at it before any story shot: `python3 tools/cast_sheet.py <engine> sheet.jpg <roster.json>`.

A character the viewer can tell apart in half a second has:
- one hair silhouette nobody else in the story has (`curtain long spiky swept ponytail pigtails bun curls afro mop buzz bald`);
- one main colour of its own; two people never share it;
- one thing on the body that says who they are (`drape cloak brooch sash chain satchel apron rope scarf glasses beard`);
- eyes and a resting face that match the temper (`calm stern smug happy smile surprised`);
- a `height` when age or size matters (child 0.78, big 1.18).

The lead gets the richest outfit (`drape` with gold), the others get less, so the eye goes to the lead. Story-only words for captions: `"caption_style": "cinematic"` in the words file gives the cream-to-gold serif.
