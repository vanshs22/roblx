# Story sheet: the only file you write
Copy `stories/king_presents.json`. Then run the steps at the bottom. Do not hand-edit generated shots.

**Story rules.** One sentence logline. `want` (hero), `obstacle` (a person or thing in the way), `stakes`, `twist` (what we believed was wrong), `payoff` (an early picture returns, changed).
Parts in order: hook (strangest picture first), setup, problem, try, turn, climax, payoff. 10-16 beats for 30-60 s. At most 12 words a line, one picture per line.
**Sound-off test.** Read only `do`, `feel`, `prop`. If the story is not clear, fix those, not the words. Use an object that changes hands: viewers follow objects.

| Field in a beat | Write |
|---|---|
| `shot` | by WHY, see `library/grammar.json`: establish, intro, talk, reverse, react, tension, two, action, impact, power, lonely, reveal, triumph, finale |
| `on`, `with` | who the picture is about; who else is in it |
| `say` | `[speaker, line]` or a list of them; speaker is `narrator` or a cast name (then the mouth moves) |
| `do` | per person: `walk/run in|left|right|away_left|away_right|<name>`, `give <name>`, `throw`, `duck`, `fall`, `get_up`, `look/point <name|left|right>`, `punch`, `block`, `push`, `catch`, `bow`, `jump`, `cheer`, `dance`, `wave`, `nod`, `shake_head`, `shrug`, `laugh`, `cower`, `shout`, `hold_up`, `recoil` |
| `feel`, `from` | happy joy fear terror anger annoyed sad cry surprise shock proud confused brave calm cold worried mock; `from` = the face before it changes |
| `prop` | `{"box": "mia"}` puts it in her hand; `null` takes it away. It stays with its holder until given or thrown |
| `fx` | `"confetti king"`, `"glow king"`, `"puff mia"`, `"shake"` |
| `action_first` | `true`: the action comes before the line. Use it on the hook |
| `cut`, `hold`, `time`, `turn`, `pose` | override the transition, shortest length, light, facing, start pose |
| `why` | the reason this picture exists. No reason: delete the beat |

**When to use what.** Slow motion: once or twice, only on `impact`. Snap zoom (`react`): a feeling lands. Slow push (`tension`): before a secret. Pull out (`reveal`, `finale`): the secret, the end. Low lens (`power`): a threat. High lens (`lonely`): a loss. Whip: a chase. Flash: a hit or a burst of joy. Dip to black: time passes. Everything else: a plain cut.

## Steps
1. `python3 tools/direct.py <sheet> <engine> --voices <piper dir>`: fix every BLOCK.
2. `node tools/scout.mjs <engine>/render <engine>/<name>`
3. `python3 -I tools/gate.py <engine>/render <engine>/<name> s1 --stills <times printed by step 1>`
4. `python3 -I tools/sheet.py <engine>/<name> s1`: LOOK at the sheet. Show it. Fix the story sheet, repeat.
5. `python3 -I tools/gate.py <engine>/render <engine>/<name> v1 --draft` (`--full` for 1080x1920)
6. `python3 -I tools/finish.py <engine>/<name> v1 out.mp4`
7. Watch the strip: faces lit? back to camera? prop in the right hand? same side of the screen? story clear with sound off?
