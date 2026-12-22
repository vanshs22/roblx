# Story sheet: the only file you write
Copy `stories/king_presents.json` (talk) or `stories/street_thief.json` (action). Then run the steps at the bottom. Do not hand-edit generated shots.

**Story rules.** One sentence logline. `want` (hero), `obstacle` (a person or thing in the way), `stakes`, `twist` (what we believed was wrong), `payoff` (an early picture returns, changed).
Parts in order: hook (strangest picture first), setup, problem, try, turn, climax, payoff. 10-16 beats for 30-60 s. At most 12 words a line, one picture per line.
**Genre and cause.** `genre`: one or two of `library/genres.json` joined by `+` (`crime+family`); it sets the feelings the story must have and the music. `hero`: a cast name.
Each person in `cast` has a `want` and a `trait`. Each beat after the first has `because`: the number or `id` of the earlier beat that made it happen. A beat nothing follows from is cut.
**Craft book.** `library/craft.json`: 72 film words, each with when to use it and what to write here. Search it by need: `python3 tools/story.py --craft lonely`. A thing used in the climax must be seen once before.
**Sound-off test.** Read only `do`, `feel`, `prop`. If the story is not clear, fix those, not the words. Use an object that changes hands: viewers follow objects.

| Field in a beat | Write |
|---|---|
| `shot` | leave it OUT: the director follows who acts, who answers and which thing matters. Set it only when you need one, by WHY, see `library/grammar.json`: establish, intro, talk, reverse, react, tension, two, action, impact, power, lonely, reveal, triumph, finale |
| `on`, `with` | who the picture is about; who else is in it |
| `say` | `[speaker, line]` or a list of them; speaker is `narrator` or a cast name (then the mouth moves) |
| `do` | an object = everyone at once: `{"ben": ["walk in"]}`; a list = one after another: `["ben give granny", "& guard nod"]` (`&` = with the one before). Acts: `walk/run in|left|right|away_left|away_right|<name>`, `give <name>`, `throw`, `duck`, `fall`, `get_up`, `look/point <name|left|right>`, `punch`, `block`, `push`, `catch`, `bow`, `jump`, `cheer`, `dance`, `wave`, `nod`, `shake_head`, `shrug`, `laugh`, `cower`, `shout`, `hold_up`, `recoil`, `double_take`, `kick`, `hit`, `sit`, `kneel`, `sneak`, `pick_up/put_down/place/drop <prop>`, `drag/push <prop>`, `equip/unequip <prop> back|waist` |
| `feel`, `from` | happy joy fear terror anger annoyed sad cry surprise shock proud confused brave calm cold worried mock; `from` = the face before it changes |
| `prop` | `{"box": "mia"}` puts it in her hand; `null` takes it away. It stays with its holder until given or thrown |
| `fx` | `"confetti king"`, `"glow king"`, `"puff mia"`, `"shake"` |
| `action_first` | `true`: the action comes before the line. Use it on the hook |
| `cut`, `hold`, `time`, `turn`, `pose` | override the transition, shortest length, light, facing, start pose |
| `hush` | `true`: the music stops for a breath before this beat. The first `turn` does it by itself |
| `why` | the reason this picture exists. No reason: delete the beat |

**When to use what.** Slow motion: once or twice, only on `impact`. Snap zoom (`react`): a feeling lands. Slow push (`tension`): before a secret. Pull out (`reveal`, `finale`): the secret, the end. Low lens (`power`): a threat. High lens (`lonely`): a loss. Whip: a chase. Flash: a hit or a burst of joy. Dip to black: time passes. Everything else: a plain cut.

**Props.** Size, weight, grip and sound come from `library/props.json`. A light thing is held in one hand, a box in two, a sack on the shoulder, a heavy crate is dragged by a rope. A prop stays with its owner, also over cuts and scenes.
**Staging.** What the pictures of real films taught: (1) a tall picture holds two abreast. Three or more: under 2.4 m wide, children in front, tall ones behind. (2) Who watches in secret stands on the lens side (`z` 1.5 or more) and to the edge, never behind the two who act. (3) Guests who come for the last beat are listed only there with `"run in"`: the picture opens as they arrive. (4) Whoever is not needed in a beat is not in the scene. (5) `feel` is the face: a tender man is `calm`, `brave` looks angry. (6) `direct.py` prints `NOTE` when somebody is hidden or a group is too wide; move that person, then run it again.
**Test sheets.** `"test": true` skips the story lint. See `tests/`.

## Steps
1. `python3 tools/direct.py <sheet> <engine> --voices <piper dir>`: fix every BLOCK.
2. `node tools/scout.mjs <engine>/render <engine>/<name>`
3. `node tools/motion.mjs <engine> <engine>/<name>`: 0 faults before you render (feet sliding, pops, props out of hands, faces without a cause, people out of frame, jumps over a cut). `--only <shots>` for a few.
4. `python3 -I tools/gate.py <engine>/render <engine>/<name> s1 --stills <times printed by step 1>`, then `python3 -I tools/sheet.py <engine>/<name> s1`: LOOK. Fix the story sheet, repeat.
5. `python3 -I tools/gate.py <engine>/render <engine>/<name> v1 --draft` (`--full --final` for 1080x1920)
6. `python3 tools/soundtrack.py <engine> <engine>/<name> mix.wav --earshot <earshot>`: voices, foley from the real contacts, ambience, music. Optional licensed music first: `python3 tools/openverse.py "<words>" music_<kind>`.
7. `python3 -I tools/finish.py <engine>/<name> v1 out.mp4 --sound mix.wav`
8. `python3 -I tools/video_qa.py out.mp4 <engine>/<name>` and `earshot critique out.mp4 --fast`.
9. Watch the film: faces lit? back to camera? prop in the right hand? same side of the screen? story clear with sound off?
