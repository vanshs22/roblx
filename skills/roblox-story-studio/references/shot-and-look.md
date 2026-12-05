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
