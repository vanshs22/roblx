# Reference videos (6 viral "In this town" Shorts, measured)

Measured with `tools/analyze_video.py` (cut detection at threshold 0.22, one frame per shot, contact sheets) plus the auto-captions.
Shots under 0.2 s are detector artefacts (glow flashes, whip transitions): ignore them.
These are other creators' videos, studied privately. Use the structure, never their lines, characters or jokes.

| id | Channel | Views | Length | Shots | Cuts / 10 s | Mean / median / max shot | Words / min | Look |
|---|---|---|---|---|---|---|---|---|
| TXag4Wr_0W4 | Ryex | 631k | 7 s | 7 | 8.6 | 1.0 / 1.0 / 1.4 | 174 | Bright day, real animal model, title card |
| lMlI6zCaMnU | Gneef | 4.3M | 37.5 s | 31 | 8.0 | 1.2 / 1.3 / 2.7 | 234 | Dramatic sunset sky, night torchlight, huge faces |
| jSGP4Py4srA | grunklyxd | 2.0M | 85 s | 59 | 6.8 | 1.4 / 1.3 / 5.7 | 215 | Clean cartoon city, money particles, neon night party |
| Ffb-0oqPUA | Rule Town | 149k | 75 s | 44 | 5.7 | 1.7 / 1.7 / 3.3 | 250 | Muted, soft overcast, horror silhouette |
| VTJLSVSIfkQ | Gelo Stories | 17.5M | 118 s | 66 | 5.5 | 1.8 / 1.4 / 6.7 | 215 | Toy-bright low-poly world, one red hero, moonlit finale |
| G3Xsw7HOrxc | cannonanimates | 1.4M | 125 s | 122 | 9.7 | 1.0 / 0.9 / 3.9 | 217 | Gold light VFX, detailed layered avatars, pets |

Files on disk: `reference-skills/videos/<id>.mp4`, `<id>.en-orig.srt`, `<id>.meta.json`, `analysis/<id>/sheet-N.jpg`.

## What every one of them does

1. **The first frame already shows the rule.** TXag opens on a title card ("Don't Breathe") over the cast. G3Xs opens on the giant rule book. VTJL opens on a person on stilts with a dog. Never open on an empty street.
2. **Captions sit at about 65% of the frame height**, bold sans, heavy black outline, one word (G3Xs, jSGP, Ffb) or two to three words (TXag, lMlI, VTJL) at a time. One word per caption is the fastest. No caption box or background.
3. **One coloured key word per caption**, colour chosen by meaning: red for danger, pain or anger (SACRIFICE, STOP, SOBBED, STUPID), green for nature or money (FOREST, ground, grass), yellow for the subject (PERSON, stilts), blue for objects (ball, net), purple for the odd or magical (BEAST, alive). All other words stay white. Ffb uses all caps; VTJL, jSGP and G3Xs use lowercase.
4. **One subject per shot, a verb you can see.** Teacher, mailman, dog, "even I'm gone" each get their own shot in TXag (one per noun, about 1 s each). VTJL gives each town habit its own shot in the first 17 s (stilts, zipline, mailman with a fishing rod at the mailbox, soccer on stilts).
5. **Inserts prove the line:** a "no stepping" sign (VTJL), a clock and a digital timer 0:44 and 10:00 (Ffb), a nameplate on a desk, an empty rocking chair that returns as a motif, "+$1" notes floating up (jSGP), the golden book and quill (G3Xs).
6. **A hero with one signature silhouette.** VTJL: red suit, red fedora, grey face, yellow shades. Ffb: a tall faceless figure in a long black coat and hat, one arm raised. jSGP: cyan goggles, yellow shirt with a "HUSS" tag. lMlI: orange hair, huge expressive face. Colour is never shared with another character.
7. **Close-ups are huge and for shock only.** lMlI fills the frame with a head (white wide eyes, open mouth) on "Mason's shock", the same shot size is used for the smug grin of the villain. All other beats are medium.
8. **Wide establishing shot when the place changes**, then medium. Top-down for games and crowds (VTJL soccer on stilts). The last shot of the story often goes wide and night (VTJL moon and streetlights).
9. **The sky and light carry the mood.** lMlI: orange-purple sunset for the ceremony, then night with torches and fog for the forest. G3Xs: pure gold light pillars and halos on the magic. Ffb: pale low-contrast overcast, then dusk. jSGP: neon string lights and a pink-purple club look for the party.
10. **Real models for animals and special props** (a shiba inu dog, dragons, a golden hot tub, a wheelchair-style golden cart), not blocks.
11. **Pace by length.** Under 40 s: 8 to 10 cuts per 10 s, mean shot about 1.0 to 1.2 s, max 2.7 s. Over 60 s: 5.5 to 7 cuts per 10 s (G3Xs is the exception at 9.7), mean 1.4 to 1.8 s, with reveal shots held 3 to 6.7 s. The long viral ones (VTJL) breathe more than the fast ones.
12. **Words per minute 215 to 250** for these town stories (comedy family stories run faster, see `story-craft.md`).

## Story logic, per video

- **TXag (7 s, loop bait).** Rule in 5 words ("if you breathe, you disappear"), then a list of three "X? Gone." and the narrator, then cut off mid-sentence ("So, my whole town is"). The unfinished end makes people replay and comment. Each "gone" shot is the person fading out.
- **lMlI (37 s).** Rule plus mystery in one sentence. Narrator establishes the moral position: for 17 years the hero watched bad people get voted away. Then the inversion: his name is chosen. Dread (chained at midnight, everyone runs, trees crack, storm, roar). Reversal in the last line: the beast bows, it recognised him. Structure = ironic reversal; nobody is shown hurt.
- **jSGP (85 s).** A game rule with a number ("every time someone says your name, you get $1") and a catch ("someone else has to say it"). A funny name for the mayor ("Okay") makes the rule fire constantly. The narrator chooses a name (Huss) that turns into a chant, the whole town chants, a money counter climbs, narrator buys the mall. The last line is the chant again.
- **Ffb (75 s, horror).** A ritual with a time (6:00, a tall man waves from the hill, everyone must wave back). Rules stated as a list, a breaking of the rule by a character with a name (Remy, Tyler), crying crowd, a countdown insert. Ending: everyone survives the night, but 38 people keep their arms up and walk toward the houses: "Only now, they aren't saying hello." A dark twist line, no gore.
- **VTJL (118 s, biggest).** Rule (nobody steps on the ground for 100 years), world-building list with one shot each, the towns' sports and habits, an outsider in a red suit who steps on the grass (the forbidden act), a girl faints, the ground rises (giant). The resolution is a joke (the giant was just itchy, stilts now used for scratching), then "99 years to go" as the last callback and a "like and subscribe" button joke.
- **G3Xs (125 s).** Wish-fulfilment rule (on your 12th birthday you write one permanent rule). Cascade of rules from different kids (pet dragon, cookies), a counter-rule (broccoli tastes good) as comic friction, the world is changed at once (puppies on doorsteps, school at noon), then a villain-ish figure (Victor Crane) gets the last laugh: "has to clean every bathroom in the world. Approved."

## Endings used (pick one, never a moral)

callback joke (VTJL, G3Xs), chant repeated (jSGP), dark one-line twist (Ffb), reversal (lMlI), cut-off mid-sentence loop (TXag).

## Caption and VFX specifics worth building into the engine

- Per-word colour from a `keys` list in `story.json` (v3.8 already supports `keys`), plus a colour map by meaning (see `look-and-light.md`).
- Floating number/label particles ("+$1", counters, `stat badge`, `comment counter` ship in v3.8 `custom/`).
- Light pillars, halo rings, sparkles on "magic" words (v3.8 `d.burst('sparkle')`).
- Face close-up uses an enlarged face decal so the expression reads at phone size.

## Ref 7: @itsshauryablox "Bro Was Finally Ready to Confess His Feelings" (reel DgpMA9LI8mf, 2026-12-07)
Only the cover frame was readable (Instagram blocks the video without login), so this is a look reference, not a pacing one.
- Boy: tall spiky green hair, green and black horizontal-striped sweater (chunky stripes, 4-5 bands), plain black pants, downturned frown face with a flat mouth. Holds a red-rose bouquet in wrapping.
- Girl: long black hair with bangs over one eye, black crop top, short black ruffle skirt, grey-white striped leg warmers, warm tan skin, small closed smile.
- Set: school hallway, beige walls and ceiling, white pillar, red lockers on the right, soft grey floor, upper-floor balcony window. Warm daylight, low contrast.
- Frame: 9:16, two-shot at medium, boy front-left, girl right, both facing the camera at 3/4. Heads in the upper-middle.
- Caption: huge white sans, two lines, ONE key word in colour (FAT in green, matching the boy's sweater) plus a single emoji (broken heart) under it. Caption sits above the heads, centre.
- Lessons: pick one hero colour for the outfit and reuse it for the caption key word; stripes and a spiky hair silhouette make a face-less rig readable; props (bouquet) carry the story.
