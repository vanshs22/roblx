# Shots, captions, light and sound

Sources: v3.8 `playbook.md`, `look.md`, `DIRECTING.md`; blocky-shorts `style.md`; blocky-3d `lessons.md`; STANDARDS from the Lumenstick plugins; the 6 reference videos.

## Shot plan schema (v3.8)

```json
{ "line": "Grandma hit mute. Dad kept yelling.", "place": "the garden",
  "shots": [ { "on": 0, "frame": "medium", "who": ["grandma","dad"], "face": {"grandma":"determined","dad":"shout"},
               "does": "Grandma aims the remote at Dad and presses it" },
             { "on": "yelling", "frame": "insert", "who": ["thing"], "thing": "remote", "does": "the red MUTE light blinks" } ] }
```
`frame`: medium (default), face (shock, fear, defeat only), low (anger, power, cool), wide (arriving, crowds), top, insert (the thing alone, a real prop), ots (every conversation), two. `on` is the spoken word the shot starts on. `does` is a verb you can see: walks, knocks, lifts, peeks, recoils, jumps, points, hides. "Stands and talks" is not a shot.

## Pace profiles (`data/profiles.json`)

| Profile | Shots per 10 s | Mean shot | Longest | Source |
|---|---|---|---|---|
| comedy | 9-13 | 0.8-1.1 s | 2.7 s | v3.8 playbook |
| town_short (to 45 s) | 8-10 | 1.0-1.3 s | 2.8 s | TXag, lMlI |
| town_long (46-130 s) | 5.5-10 | 1.0-1.9 s | 6.7 s on a reveal | jSGP, Ffb, VTJL, G3Xs |

First 3 seconds: 2-3 changes and the rule on a person. The ending slows on purpose: the last 15-20 s of a long story have fewer, longer shots; hold the reveal 3-7 s. A new place about every 10-12 s in long stories, every 2-4 lines in comedy. First shot in a new place is wide. Never two wides in a row. Insert on every punch word and about every 20 s. Never hold one framing over the longest for the profile, except the last shot.

## Camera

Almost every shot creeps in 4-10% and eases out; about 1 in 10 punches in hard on the payoff, 1 in 10 pulls out; (the v3.8 reference notes a 2-9 degree roll on a third of shots, but v3.8 itself caps roll at 5 and we never roll: see producer-playbook.md section 3); pans are small and flip direction. A push on a close-up is 8% at most: check the last frame still holds the whole head. Close-up: head about half the frame width, camera 7.2 studs away, 38-40 degree lens, aimed a little below the face. Low angle for power or fear, top-down for games, crowds and small lost things. While someone falls, hold wide and still.

## Framing checklist

What each size should solve to (head height is measured on the solved camera, as a share of frame height; the solver aims at `SIZE_TARGET` in `engine/src/camera.js`):

- **face** (needs `crop: true`): head about 26 % of frame height. Under 18 % the face cannot be read (C8 FACE_READ).
- **medium** (needs `crop: true`): chest up, upper body about 62 % of frame height, head 12-18 %. Under 12 % is a FACE_READ finding. A Roblox body is wide: arms out (proud, hug, hold_out) or a tight room can make a medium impossible; use a face shot then.
- **full**: the whole body about 70 % of frame height, head about 10-14 %.
- A face or medium written without `crop: true` compiles to **full** (compile.js). That silent swap is why "medium" shots can come out full-body.

Facing:

- The story subject (the first subject) and anyone speaking in the shot face the lens. The solver allows 60 degrees for the first subject and 95 degrees for others. C8 FACING warns when the median angle over the shot is above 100 degrees (back or back three-quarter).
- A profile or back view is allowed only on purpose: give the shot a `why` and `profile: true`. A planned back view (`back: true`) also needs both to pass FACING. Never set `profile` on every shot: it moves the camera to the side, 60-110 degrees off the face.
- When a character looks at someone behind them, turn their body (`turn` act) before their shot. Turn them back during someone else's shot, never inside their own.

Walks and lanes:

- A static, push or snap shot fits the head over every frame, so a walk inside a face shot is framed whole and the camera backs off. Stop the walk before the face shot, start it in a wide or someone else's shot, or shorten it.
- Street sets limit the camera to lanes (`town_night`: road, opposite walk, `anywhere` z >= -9.6). A side view of a walker spans the portrait frame's narrow width and goes far. Shoot walkers from near the front, or stage the beat nearer the lane.
- Interior lanes are short (`bakery_in`: front z 3-4, back z -3.5 to -2.5). Turn the character toward a lane for a close shot.

Rules (C8, warnings, errors with `--strict-direct`): **FACING** (above) and **FACE_READ** (face >= 18 %, medium >= 12 % head height, median over the shot). Fix the staging, not the check.

## Captions

- At about 65% of the height (v3.8 66%, blocky-shorts 68%). Keep faces out of the 60-72% band; chin above 62% in close-ups.
- One word at a time for pace (G3Xs, jSGP, Ffb), or two to three words (TXag, lMlI, VTJL). Bold sans, heavy black outline, no box.
- **One coloured key word per caption, colour by meaning:** red = danger, pain, anger (STOP, SACRIFICE); green = nature, money, ground; yellow = the subject; blue = objects; purple = magic or the odd thing; everything else white. List the words in `story.json` `keys`. Counted numbers go big at the top for the moment they are said.
- All caps for horror, lowercase elsewhere. One style for the whole video.

## Light and look presets

| Preset | When | Recipe |
|---|---|---|
| Bright game (default) | comedy, chant, family | noon sun, saturation 1.1-1.2, bloom 1.4, bounce 1.2, blue sky with cumulus, haze (fog about 0.004), mean L* 46-50, chroma 26-30 |
| Natural / muted | town mystery, horror | `"look": "natural"`: photo sky, soft real light, muted colour, overcast, vignette 0.3-0.5 |
| Dusk drama | ceremony, turning point | `time: golden`, warmer key, orange-purple sky, long shadows |
| Night torch | forest, ritual | torches as the key (small flames, size 3 or less), fog, characters tinted with firelight, never a flat dark picture |
| Neon party | win, celebration | string lights, pink-purple fill, bloom up, confetti bursts |
| Gold magic | rule appears | light pillar, halo ring, sparkles on the rule's word |

Every shot: key light front-left, soft fill, **a strong rim from behind** (about 32 degrees up, intensity 4.5-5.5 in a Remotion/three setup) to separate characters, contact shadows under feet, foreground / middle / background layers. Never a grey world: if the scene must be grey, keep one saturated colour on every character. Moods per shot: night, danger (red), memory (black and white), warm, cold. Day needs haze or it reads flat. The look knobs in `story.json` `look`: time, saturation 0.6-1.5, contrast 0.85-1.35, warmth -1..1, brightness 0.8-1.2, bloom 0-2.5, ambient 0-2, bounce 0-2, sun 0.5-1.6, blur 0-2.5.

## Night and practical light

- **Night interior.** Put a `night` world on an interior set (set `mood: "interior"`, such as `bakery_in`). The engine then uses `MOODS.night.inside` (`engine/src/world.js`): no sun through the open front, low cool ambient, a cool point light at each `window` piece, and a blue rim behind the subject so skin and outlines stay readable. Dim the set lamps at the start of the beat with `{act:'lamp', i:'all', to:0.15, dur:0.01, sfx:false}`. Mood `dim` also lowers the ambient while the lamps are down.
- **Practical light (`lit`).** A prop with a light (the `lantern`) takes `lit`: in the bible (`props.lantern.lit: true`, lit from frame 0), or with a scene act `{act:'prop', id:'lantern', lit: true|false|0..1, at, dur}` (default ramp 0.3 s). The light, glowing glass and flame follow the prop through every owner change, so a carried lantern lights the hand and face holding it. If a story never sets `lit`, the lantern keeps the old always-on look.
- **The "lights come on" beat.** Keep the room dark before the turn: lamps at 0.15 and a carried lantern at about 0.12. On the turn word, ramp both together: `{act:'lamp', i:'all', to:1, at:'w:lit', dur:0.4}`, `{act:'prop', id:'lantern', lit:1, at:'w:lit', dur:0.4}`, and a warm `flash`. See `examples/proof-lantern/gen_lantern.mjs`.
- **Exposure band (C4).** `tools/review.mjs` measures the mean L* and p95 of each shot's 3 preview frames. It compares them with `look_targets.mood_bands[mood]` in `data/profiles.json` (night: mean 25-35, p95 at most 80; day, golden and interior: 45-65). A shot outside its band gets an `exposure_band` warning, or an error with `--strict-look`. A night scene is expected to be brighter after its lights come on, so a warning on those shots is expected.

## Hook, title card, end card

First frame shows the rule happening. For loop bait add a title card in the first 2 s (`d.title('DON'T BREATHE', ...)`). Series: `title`, `part`, `next` in `story.json` add the title card and an end card in the last 1.5 s ("PART 2 / FOLLOW SO YOU DON'T MISS IT").

## Sound

- Voice first. Music about 0.12 volume under it, drops out before the reveal, ducked while talking. Master -14 LUFS, -1 dBFS limiter.
- SFX come from what is on screen, not hand placement: new place = whoosh, character pop-in = soft click, big number = slam, `does` verbs map to hit/pop/ting. Two sounds closer than 0.18 s keep the stronger. Never typing clicks, never louder than the voice. Read `out/sfx-plan.json` after the render and delete what feels like too much.
- Layers: rain, fire, crowd, thunder, drip, splash exist as recorded wavs in the reference pack (`blocky-3d-story-video/extra-sounds`); add them under the matching effect. A story with 17 sounds felt empty; 120 felt right (blocky-3d lesson).
- You cannot hear the mix. Tell the person which sounds are where and ask them to listen.

## Checks before each stop

| Before | Run |
|---|---|
| Voice | `studio_check.py script` |
| Stills | `node render.mjs check` (no `PLAN:` lines) and `studio_check.py plan` |
| Render | stills sheet looked at, no `ISSUE` / `CLIP` lines |
| Delivery | `analyze_video.py` on the output; shots per 10 s and mean shot inside the profile |
