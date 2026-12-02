# Lessons

Read this file before every stage of every video; it overrides the defaults in SKILL.md where they differ.
After each finished video add at most 5 lessons at the top of "Open", newest first. A lesson names the thing to change
(a file, a field, a number) and the evidence (a still, a number a script printed). When a lesson is built into the
engine, a profile or a check, move it to "Built in". Delete a lesson that turned out wrong and say so in the report.

## Open

- **The stock engine moves and tilts the camera in every shot** (random 3-24% zoom, slide, lift, and a 4-8 degree Dutch tilt on 40% of shots): the video felt fast and hard to follow. `tools/patch_engine.py` (run by setup) removes the tilt and makes every move a planned `dolly`. Measured: median picture roll 3.7 degrees -> 0.1 degrees. (2026-12-01)
- **Numeric pace gates produced a rushed film.** The first gates (about one cut a second, camera motion at least 4) came from the references and pushed every story toward constant motion. Now they are information: only a frozen film, a snapping or wobbling camera, tilt or low fps fail. Emotional beats get 2-4 s holds (`holds`, `dolly: push_slow`).
- **Over-the-shoulder shots hide the face when the foreground hair is large** (`READ: me blocks juno's face`). Use `profile-left` / `profile-right` two-shots for the siblings.
- **Use catalogue outfits, not hand-built looks.** Textured outfits plus pinned hair (`hair` id from `hair/index.json`) read as designed characters; flat hand-built tops read as placeholders. Pin the hero's outfit so his colour is the same in every shot.
- **Golden hour blows out white clothes** (the chef coat). Keep `time` noon and get depth from `ambient` 1.6 and `blur` 1.6.
- **A 1 s timeout on one tool call kills a long render.** Start renders with run_in_background and poll the log in a separate call; a killed render resumes from its last finished 10 s chunk.
- **The shared draft looked "not smooth" mostly because it was 15 fps.** `--draft` halves the frame rate. Audit and share only full 30 fps renders (`--res 720`); `motion_audit.py` fails anything under 24 fps. (story 4, 2026-12-01)
- **Words in the plan become poses unless the plan names the pose.** In guessing mode "hides his face" collapsed the hero to the floor and "walks" walked on the spot. Directed mode (`"directed": true`) with a named gesture per shot removed every one of those (motion drift p90 0.41 -> 0.31, character jitter 1.97 -> 2.56 only from the real rocket jump).
- **A prop re-listed in a later shot returns to its last owner.** The crown came back "HELD by mayor"; `owner: "me"` hands it over. Read `ledger.txt` after every `plan-scene` run: it says who holds what after each line.
- **Mouths move only on `talk`.** Narration over a face keeps the lips still; only Juno and the hero's own quoted lines have `talk`.
- **1.4x characters fill medium shots with cloth.** Scale the giant to 1.2 and put both characters in a `two` shot at a fixed distance (blocking `[-1.5, 2]` and `[1.3, 0]`, both `facing: camera`) so both fit the 9:16 frame.
- **The `shock` face has a big red round mouth that reads as a clown nose at phone size.** Use `oh` or `stare` for surprise unless it is the single punchline shot.
- **A held crown floats above the head rather than sitting in the hand** at the end of the rocket (climax strip). Unfixed: a custom `thing` that parents to the hand would fix it.
- **A `face` close-up of a big character (the 1.4x baker) fills the frame with a blank block** and a one-line mouth; it reads as a glitch, not as shock (final7.jpg, "THE BAKER"). Use `face` only on characters at scale 1 or less, or on `medium`/`low` for the baker. (taller story 3)
- **Unfixed after 3 rounds:** `studio_check.py script` still warns that early words (compliment, shortest, customer) do not return late; the flaw check passes. Decide per story whether the words matter.
- **Not verified by me:** audio. I measured loudness (-14 LUFS), loud-onset rate (2.3/s, references 0.6-2.3) and the SFX plan (32 events, 25 are quiet click-on-cut), but I cannot hear the voice, score or mix. The voice is the free Edge voice, not the viral kid voice.
- **Lines over about 4 s get engine-made cutaways, and the engine picks the wrong subject.** Story 2's climax line ("I told the baker... And I meant it. Then I shot up like a rocket and grabbed the crown", 5.7 s) was shown as the baker's chest because plan-scene added its own shots and dropped mine ("too close to the cut"). Split every line over 4 s into two beats at a sentence break; the narration is unchanged. `studio_check.py timing story.json` now fails shots closer than 0.75 s to a neighbour or 0.6 s to the line end, using the real voice timings. (taller, 2026-12-01)
- **Cast looks must pin `wear: []`.** The engine gave the tall boy a green hat his small version did not have; the hero must be identical in both cast entries (`me`, `me2`). Set `look.wear` explicitly on both.
- **Do not tag an `ots` or `two` shot with a talking person unless both faces fit**: `FRAME: juno is talking but their face is out of the shot`. Use `medium` or `low` on the talker.
- **Call lines by index carefully.** Beat index = line number minus 1; I put shots on the wrong line twice. `studio_check.py timing` prints line numbers one-based, same as the engine.
- **Never put a size-changed character in a `wide` or `two` shot.** Line 9 tried `two` (tall boy + Juno) and `wide` (whole crowd): at 1080x1920 the boy became a speck in the lower third under a huge sky (strip-l9b.jpg). The close `low` shot with the crown and a `+9 FT` badge reads at once. Show the size contrast in the shot BEFORE the poof (small boy next to Juno), then cut close. (taller, 2026-12-01)
- **"holds up" / "carries" puts a prop overhead.** `the giant baker holds up a cake` floated the cake above his head; `carries a cake on a tray at his chest` plus `has: [{thing: cake, hold: true}]` put it in his hands (strip-l3.jpg). Write where the prop is, not just the verb.
- **A 1080x1920 render at 0.5 fps takes about 28 minutes here.** Draft first (`--res 540 --draft`, about 5 minutes), fix with `node render.mjs line <n> --res 540` (about 100 s a line), render full only when the draft passes. Never re-render the full video for a one-line change.
- **A killed render leaves `$HOME/.faceless-kit/render.lock`, and every later render prints `WAIT: another render is running (pid 5...)` forever.** Cost one hour on 2026-12-01: three restarts produced nothing. Before any render run `sh studio/tools/render.sh` (below), never `pgrep -f "render.mjs video"` (it matches its own shell). Fix applied: `tools/render.sh` clears the lock when no node process is running.
- **Rule must be visible on a person in shot 1, not in a wide of tiny people.** First storyboard opened on a wide street with a lamp post across the baker; the 720p strip showed the rule unreadable for 1.5 s. Open on a `medium` of the one person the rule acts on, with a `stat badge` (`+1 INCH`). (taller, 2026-12-01)
- **Size change needs scale contrast built into the cast, not the words.** `scale` is clamped 0.4..1.4. A hero at 0.8 and 1.4 barely read as different in a low shot. Use 0.62 for the small version and keep the big one at 1.4, and show both in one wide shot. (taller)
- **A `does` that says "grows" shows nothing.** Use two cast entries (`me`, `me2`) swapped with `vanishes` / `appears`, plus a `stat badge` on the effect (`HEIGHT +9 FT`). (taller, strip-line9.jpg)
- **Insert shots on a person's prop need `has`, not `thing` alone.** `thing: "crown"` with `who: ["thing"]` gave "nobody is in this shot"; a `medium` shot of the owner with `has: [{ "thing": "crown", "hold": true }]` passed. (taller)
- **A walk verb in a shot that never moves triggers `CLIP: walks on the spot`.** Say where the person ends up, or use a verb that stays (`stands at the door`, `looks up`). (taller line 10, line 9)
- **Engine `STAB` lines in the render log**: 28 `POP: scenery Mesh vanished mid-shot`, 10 crowd `JUMP`/`POP` in a 32 s story. They did not show in the sheets or strips. Unverified whether visible at full size; re-check when a shot has extras near the camera.
- **Classroom seats:** `building:school:classroom` gave `SEAT: npc sits beside the seat`. Not fixed; prefer outdoor places for town stories until verified. (test story 1)

## Built in

- **The `"look": {...}` key in story.json is ignored by plan-scene.** The knobs live under `"taste": { "theme", "look": {...} }`. Evidence: chroma stayed 17.9 with `look` and rose to 24.1 with `taste`. Studio docs now say `taste`.
- **Grey ground kills colour.** `world:plaza`, `world:city`, `world:suburb` rendered mean chroma 12-20 whatever the theme; `world:park` and `world:meadow` rendered 40-56, `world:market` 30+. Pick the place from `data/profiles.json` `look_targets`; check with `frame_metrics.py` (GREY flag).
- **Story first, landmark second.** `world:park` seeds one landmark (statue, gazebo, clock tower). Do not plan a clock tower in a park; look at the stills and write what the place has (a statue). Re-voice after changing a line.
- **Cast schema:** per-person looks go in `cast[].look` (Classic options: `skin`, `scale`, `top`, `pants`, `hair`, `wear`, `body`), not at the top level of the cast entry (silently ignored). Only `faces` from `node lists.mjs faces` are valid (`cheer` is not).
- **Free voice speed:** `voice.mjs make --speed 1.1` made the free voice slower (146 wpm); the free voice already starts at 1.5. Use `--speed 1.6` for about 207 wpm.
- Caption key colour follows meaning, one coloured word per caption (reference-videos.md, point 3).
- The first frame shows the rule on a person (reference-videos.md, point 1).
- Headless browser in containers: HOME must be writable and the browser needs `--no-sandbox` (setup_workspace.sh does both).
- `taste.mjs learn` returned `pace.shot 0.5` for every reference (it read 0 seconds with the bundled ffmpeg build); ignore the learned pace, use `data/profiles.json`. The measured `look` values are correct and stored in `data/profiles.json` `taste_look`.
