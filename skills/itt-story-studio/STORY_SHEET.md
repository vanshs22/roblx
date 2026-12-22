# Story sheet: the only file you write
Examples to copy: `stories/lunch_thief.json` and `stories/smallest_knight.json` (short, with shot lists). Do not hand-edit generated shots.

**Do it in this order. Do not write the sheet before 1-4 are answered.**
1. **Shape.** `python3 tools/story.py --shape` lists skeletons, `--shape bring_it_back` prints one: what each part shows, which question it leaves open, how the story gets to the next place.
2. **World and places.** `python3 tools/story.py --places`: who belongs where, where people can stand. All people and places of one world (`castle` or `today`). A king is in his throne room, a guard at the gate, a teacher in class. Somebody who does not belong there needs `"guests": {"mia": "brings the box"}` in the scene.
3. **The thing.** One object that everybody can see travels through the story. Write its whole way: who has it, who gets it, how. A thing hidden in another: `"inside": "box"`. A thing that arrives from outside the story: `"from": "..."`.
4. **Why each move.** Every change of place has `"how"` on its first beat: who goes there and why. We see them leave (`walk away_right`) or arrive (`walk in`), or time passes (`"cut": "dip"`).
5. Write the sheet. Then `python3 tools/story.py --tell stories/<name>.json` and read it aloud as a story. At any "but why?" fix the sheet.

## A 20-25 second story (the default)
One question, one danger, one choice. Six or seven beats, 40-78 words, two or three places.
| Part | It must | Example |
|---|---|---|
| hook | say what is wrong in 9 words or fewer | "Every day, somebody steals Max's lunch." |
| problem | have somebody SAY what will happen if it goes wrong: `"danger": true` | "The thief leaves this school today!" |
| try (may be left out) | make it worse, or lead to the secret | the thief runs, Max follows |
| turn | show the secret, do not tell it | he gives the food to a hungry girl: "I am never hungry." |
| climax | the hero can win or be kind, not both: `"costs": "what it costs"` | "Did he steal it?" "No. I gave it to him." |
| payoff | the first picture again, changed, with a last line people remember | "Lunch for three. Every day." |
Also fill `"question"`: what the viewer wants to know after two seconds. Test: tell it in one breath with BUT and SO, never AND THEN.

## Shots: `"shots"` in a beat
A list such as `["wide max push_in", "insert lunch", "close tim zoom_in low"]`: size, whom or what, move, angle. A shot of somebody who speaks starts with that line; an insert starts when the thing moves. Without the list the director chooses by the same rules. `direct.py` prints the whole list and a NOTE when it is flat.
| Size | Shows | Use it when |
|---|---|---|
| `wide` | the place and everybody | a new place; somebody alone or lost; the end |
| `two` | two whole people | they face each other, give, argue |
| `full` | one whole person | walking, running, picking up, falling |
| `mid` | head to hips | a normal line |
| `close` | head and shoulders | a feeling changes, a secret, a lie |
| `extreme` | the face only | the choice of the story; twice at most |
| `insert` | a thing | the thing that matters is taken, given, found |
| `ots`, `pov` | past a shoulder; through somebody's eyes | a quiet talk; what somebody sees |

| Move | Says | | Angle | Says |
|---|---|---|---|---|
| `push_in` (slow) | this matters more and more | | `low` | strong, proud, frightening |
| `zoom_in` (fast) | shock, sudden understanding | | `high` | small, afraid, losing |
| `pull_out` | alone, or the story lets go | | none | equal, normal |
| `orbit` | joy, a decision | | | |
| `static` | calm, or a joke | | | |

**Rhythm.** New place: wide, then two or mid, then close when it hurts. Never three shots of one size in a row. A quarter to a half of the shots are close. After an extreme close shot, go wide or show who it hit.

**People talk to each other.** At most 4 lines in 10 (a short one: 45 in 100) are the narrator's. A line answers the line before it. Nobody explains what the picture shows. A child must understand every word.
**The hero acts.** In the turn or the climax the hero does the thing that changes everything.
**Story rules.** One sentence logline. `want` (hero), `obstacle` (a person or thing in the way), `stakes`, `twist` (what we believed was wrong), `payoff` (the first picture returns, changed).
Parts in order: hook (strangest picture first, two people in it), setup, problem, try, turn, climax, payoff. 8-13 beats for 30-50 s. At most 12 words a line, one picture per line.
**Genre and cause.** `genre`: one or two of `library/genres.json` joined by `+` (`crime+family`); it sets the feelings the story must have and the music. `hero`: a cast name.
Each person in `cast` has a `want` and a `trait`. Each beat after the first has `because`: the number or `id` of the earlier beat that made it happen. A beat nothing follows from is cut.
**Craft book.** `library/craft.json`: 72 film words, each with when to use it and what to write here. Search it by need: `python3 tools/story.py --craft lonely`. A thing used in the climax must be seen once before.
**Sound-off test.** Read only `do`, `feel`, `prop`. If the story is not clear, fix those, not the words. Use an object that changes hands: viewers follow objects.

| Field in a beat | Write |
|---|---|
| `shots` | the shot list of this beat, see above. Write it for the hook, the turn and the climax |
| `danger`, `costs` | see "A 20-25 second story" |
| `shot` | leave it OUT: the director follows who acts, who answers and which thing matters. Set it only when you need one, by WHY, see `library/grammar.json`: establish, intro, talk, reverse, react, tension, two, action, impact, power, lonely, reveal, triumph, finale |
| `on`, `with` | who the picture is about; who else is in it |
| `say` | `[speaker, line]` or a list of them; speaker is `narrator` or a cast name (then the mouth moves) |
| `do` | an object = everyone at once: `{"ben": ["walk in"]}`; a list = one after another: `["ben give granny", "& guard nod"]` (`&` = with the one before). Acts: `walk/run in|left|right|away_left|away_right|<name>`, `give <name>`, `throw`, `duck`, `fall`, `get_up`, `look/point <name|left|right>`, `punch`, `block`, `push`, `catch`, `bow`, `jump`, `cheer`, `dance`, `wave`, `nod`, `shake_head`, `shrug`, `laugh`, `cower`, `shout`, `hold_up`, `recoil`, `double_take`, `kick`, `hit`, `sit`, `kneel`, `sneak`, `pick_up/put_down/place/drop <prop>`, `drag/push <prop>`, `equip/unequip <prop> back|waist` |
| `feel`, `from` | happy joy fear terror anger annoyed sad cry surprise shock proud confused brave calm cold worried mock embarrassed excited suspicion disappointed confident; `from` = the face before it changes |
| `prop` | `{"box": "mia"}` puts it in her hand; `null` takes it away. It stays with its holder until given or thrown |
| `fx` | `"confetti king"`, `"glow king"`, `"puff mia"`, `"shake"` |
| `action_first` | `true`: the action comes before the line. Use it on the hook |
| `cut`, `hold`, `time`, `turn`, `pose` | override the transition, shortest length, light, facing, start pose |
| `hush` | `true`: the music stops for a breath before this beat. The first `turn` does it by itself |
| `why` | the reason this picture exists. No reason: delete the beat |

**When to use what.** Slow motion: once or twice, only on `impact`. Snap zoom (`react`): a feeling lands. Slow push (`tension`): before a secret. Pull out (`reveal`, `finale`): the secret, the end. Low lens (`power`): a threat. High lens (`lonely`): a loss. Whip: a chase. Flash: a hit or a burst of joy. Dip to black: time passes. Everything else: a plain cut.

**Props.** Size, weight, grip and sound come from `library/props.json`. A light thing is held in one hand, a box in two, a sack on the shoulder, a heavy crate is dragged by a rope. A prop stays with its owner, also over cuts and scenes.
**Staging.** What the pictures of real films taught: (1) a tall picture holds two abreast. Three or more: under 2.4 m wide, children in front, tall ones behind. (2) Who watches in secret stands on the lens side (`z` 1.5 or more) and to the edge, never behind the two who act. (3) Guests who come for the last beat are listed only there with `"run in"`: the picture opens as they arrive. (4) Whoever is not needed in a beat is not in the scene. (5) `feel` is the face: a tender man is `calm`, `brave` looks angry. (6) `direct.py` prints `NOTE` when somebody is hidden or a group is too wide; move that person, then run it again.
**What the director does by itself, leave it alone.** A new place is first shown whole. It goes from wide to close as the feeling grows. Two people are never filmed one behind the other. Whoever speaks shows a face. People who give stand opposite. In the last picture everybody is set out for the lens. A sword stays in its scabbard until somebody fights.
**Spots.** `spots` = where each one stands [x, z] inside the range from `--places`; 1.5 m between two people. Leave `at` out of the last beat.
**Length.** First make 20-25 seconds: 6-7 beats. The last picture of three or more people is for cheering, bowing or holding something up; a gift there turns two faces away. Watch it, fix it. Only when the short one is approved write the longer one and put `"long": true` in the sheet.

**Test sheets.** `"test": true` skips the story lint. See `tests/`.

**Voices.** `pip install kokoro-onnx`, then put `kokoro-v1.0.onnx` and `voices-v1.0.bin` (github.com/thewh1teagle/kokoro-onnx, release model-files-v1.0; free, Apache-2.0) in `<dir>/kokoro`. `library/voices.json` gives each look its own voice. Without them the old Piper voices speak.

## Steps
1. `python3 tools/direct.py <sheet> <engine> --voices <dir>`: fix every BLOCK.
2. `node tools/scout.mjs <engine>/render <engine>/<name>`
3. `node tools/motion.mjs <engine> <engine>/<name>`: 0 faults before you render (feet sliding, pops, props out of hands, faces without a cause, people out of frame, arms that spin or shake, arms inside a body, too many heads, jumps over a cut). `--only <shots>` for a few.
4. `python3 -I tools/gate.py <engine>/render <engine>/<name> s1 --stills <times printed by step 1>`, then `python3 -I tools/sheet.py <engine>/<name> s1`: LOOK. Fix the story sheet, repeat.
5. `python3 -I tools/gate.py <engine>/render <engine>/<name> v1 --draft` (`--full --final` for 1080x1920)
6. `python3 tools/soundtrack.py <engine> <engine>/<name> mix.wav --earshot <earshot>`: voices, foley from the real contacts, ambience, music. Optional licensed music first: `python3 tools/openverse.py "<words>" music_<kind>`.
7. `python3 -I tools/finish.py <engine>/<name> v1 out.mp4 --sound mix.wav`
8. `python3 -I tools/video_qa.py out.mp4 <engine>/<name>` and `earshot critique out.mp4 --fast`.
9. Watch the film: faces lit? back to camera? prop in the right hand? same side of the screen? story clear with sound off?
