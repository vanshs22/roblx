# The director's method (how to plan a film, not a list of cuts)

The reference videos teach what works, they are not a rulebook. Pace, shot length, how much the camera moves: all of it follows
the story. A shot is held as long as the viewer needs to understand it and feel it, then it ends. The numbers in
`data/profiles.json` are what six viral videos happened to do; the audits report them as information, and only flag extremes.

## 1. Story first (write before you plan a single shot)

1. **Premise in one sentence** that can be SEEN: a rule, a want, a problem. Test: can a viewer with the sound off understand it
   from the first 3 seconds of picture? If the key event happens off screen, change the premise.
2. **The hook** (first 2-4 seconds): the rule or the question happening on a person, not a place being introduced. Write three
   hook lines and pick the one a stranger could repeat.
3. **The want and the flaw.** Who is the narrator, what do they want, what flaw keeps them from it? The ending turns the flaw into
   the tool. If the flaw is never used to win, rewrite.
4. **Beats**, each with a job (the town-rule shape from `story-craft.md`): rule -> how it works -> the town copes -> the hero and his flaw ->
   the person he loves (one specific fact) -> the crisis -> failed tries that escalate (3) -> the turn -> the true line -> the payoff -> the
   answer -> the callback gag -> the follow-up hook (an unanswered question that makes people want part 2).
5. **Length follows the beats**, not a target. A 12-beat town story needs about 55-80 seconds (about 190-290 words at 200-230 wpm). Under
   40 seconds there is room for 6 beats only; do not squeeze 12 beats into 35 seconds.
6. **Read it aloud**, cut every line that does not move the story or give a laugh, check the plant and pay-off (`studio_check.py script`).

## 2. Direct every line (the shot's reason comes before the shot)

For each line write, in this order:
- `intent`: what the viewer must understand or feel in this line (one sentence).
- `see`: what a person with the sound off would see.
- the shots, each with a `why`.

### How long to hold, and when to cut
| The beat | Hold | Why |
|---|---|---|
| Hook, rule, a gag, a reveal of something big | short (0.8-1.5 s) | the picture is read at a glance |
| A new place | 1.5-2.5 s wide | the viewer must learn where everyone is |
| A feeling that matters (love, shame, courage) | long (2-4 s), one shot, a slow push | the viewer needs time to feel it; cutting kills it |
| The turn and the true line | the longest holds in the film, on faces | the emotional peak |
| A failed try | quick, but the failure is shown whole | the joke needs the whole fall |
| The payoff (the rocket) | a clear build (anticipation), the move, the held result | three beats: before, action, after |
| The callback gag | hard cut, no camera move | comedy hates a drifting camera |

Use `"holds": N` on a line to say how many shots it should have. Fewer, longer shots are right when the story says so. A viewer
who cannot say what just happened is the failure; a shot that is longer than needed is not.

### What the camera does (every move has a reason)
- **Hold / still**: calm, comedy, a callback gag, anything the viewer must read.
- **Push-in (slow)**: closer to a feeling; the person is deciding, hiding, realising.
- **Push-in (fast) or a cut closer**: a shock, a sudden idea.
- **Pull-out**: a reveal, a scale (the town looks up), an ending.
- **Slide**: following a walk; never as decoration.
- **Rise**: for a person who rises (the rocket).
- **Low angle**: power, size, triumph. **Eye level**: honesty. **Wide**: place, groups, size comparison. **Two-shot**: a relationship.
- **Never tilt (roll).** Never change camera side inside a line unless the line is cut there. (Superseded for the blockcine engine: the references move on nearly every shot, so every shot gets at least a 3.5 % push and still holds are the exception; see producer-playbook.md.) Older advice: never move the camera in every shot:
  a film where everything moves has no emphasis. The plan's `dolly` field sets each shot's move (`still`, `hold`, `push_slow`, `push`,
  `push_fast`, `pull_slow`, `pull`, `slide_left`, `slide_right`, `rise`); the studio patch removes the engine's random drift and roll.

### Characters
- **Silhouette and colour**: the hero is readable at phone size from outline and one colour nobody else wears.
- **Pick outfits from `outfits/catalog.json`** (102 textured Roblox-style outfits) and pin hair (`hair`) so no two people look alike
  and nobody is bald by accident. Hand-built `look` is for a custom mascot only.
- **Scale tells the story**: small hero 0.7, giant 1.25. Never frame a giant in a close-up (a wall of cloth).
- **Faces**: one per person per shot, the feeling of the line, relaxed after about 1.8 s. `shock` reads as a clown nose at phone size:
  use `oh` or `stare`. **Lips move only on `talk`.**
- **Hands and body**: one named gesture per line, matching the face (`emotion-and-gesture.md`). A still, relaxed body is correct when
  nothing is happening. A prop is removed (`gone`) when its beat ends.

### Background and light (depth)
- Choose the place from the story and its colour (`world:park`, `world:market`, `city:store`); avoid grey plazas.
- `taste.look` for depth: `ambient` 1.6 (soft contact shadow), `blur` 1.6 (background softens behind the subject), `sun` 1.2,
  `bounce` 1.3, `bloom` 1.2, saturation 1.35. Noon, not golden hour (golden blows out white clothes).
- Frame so foreground, subject and background are all present: a bench or lamp in front, the person, trees and a mountain behind.

## 3. Check the plan before drawing (the cheap place to fix things)

1. `plan_timing.py` places cuts on spoken words; `studio_check.py timing` checks gaps from the real voice.
2. `plan-scene` notes: read every one, fix what matters (a note can be right even if a number is not).
3. Stills + `frame_check.py --sheet`: look at the sheet as a viewer. Does each frame show its line? Is the first frame the rule on a person?
4. Only then render. Watch strips of every effect and the climax, not just the audit numbers.
