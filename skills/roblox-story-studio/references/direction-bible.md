# Direction bible: people, places, camera, light

The narration says WHAT happens. This file is how you decide WHAT WE SEE: who looks and moves how, where they stand in which place and why, where the
camera is and why, and how the light feels. Everything here maps to a real engine parameter. If the engine cannot do it, it says so.

Rule zero: **the picture says what the words say.** "In the park" means a park set. "Walked" means a walk. "Scared" means a scared face and a scared body.
"Eight o'clock" means an 8:00 clock in shot. Critic C5 checks this against `data/places.json`; a mismatch stops the build.

## 1. Characters

### 1.1 Cast sheet (write it before any beat; it goes into `bible.json` `cast`)
Every person gets: `name`, `role` (who they are and what they want, one line), `height_m`, `look`. Height tells age and power:
child 1.0 to 1.45, teen 1.5 to 1.7, adult 1.65 to 1.9, giant or looming figure 2.2 and up. A viewer reads height before face: use it.

| Choice | Engine field | Options |
|---|---|---|
| Build | `look.body` | normal, boy, girl, man, woman, r15, r15woman, muscle, chubby, skinny, baby, old (hunched) |
| Top | `look.top.kind` + `color` (+ `inner`, `print`) | tee, hoodie, jacket, zip, denim, suit, school, vest, uniform, letter, stripes, sweater, polo, tracksuit, graphic, argyle, fairisle, overalls, labcoat, chef, scrubs, pilot, blouse, tank, muscle. `print`: none, badge, logo, stars, medals |
| Pants | `look.pants.kind` + `color` (+ `shoes`, `sole`) | jeans, plain, stripe, shorts, skirt, ripped |
| Hair | `look.hair.style` + `color` | swept, messy, long, bun, buzz, slick, afro, bob, spiky, mohawk, ponytail, pigtails, wolf, fluffy, manbun, curlymop, curly, emo, none |
| Skin | `look.skin` | hex; human skins are normalised to the soft peach set unless `skinKeep:true` |
| Wear | `look.wear` (array) | hats: cap, beanie, hardhat, fedora, cowboy, strawhat, tophat, chefhat, pilotcap, crown, hood, bucket. head: headphones, bow, headband, flower, ears, bunny, horns. face: glasses, nerd, shades, goggles, moustache, beard. body: scarf, bag, backpack, badge, bowtie, necklace, bracelet. hand: held items |
| Scale | `look.scale` | 0.4 to 1.4, rarely needed: use `height_m` |

Costume rules (the script critic cannot see these; the frame critic scores them):
1. **One silhouette per person** at phone size: a hat, hair shape or backpack nobody else has. The hero's top colour is worn by nobody else.
2. **Colour tells role.** Hero: the most saturated colour in the frame. Authority: dark, plain, formal (suit, cardigan, labcoat). Mischief: bright and clashing.
   Mystery: one dark long layer. Warmth: warm earth tones. Sidekick: a pastel that sits next to the hero without competing.
3. **Costume says why.** The caretaker wears a worn sweater and a key on a lanyard (wear: badge); the new kid wears a jacket too clean for this town;
   the baker wears a chef hat. A reader should guess the job without the line.
4. **Contrast against the set.** A green jacket on a grass set vanishes. Check the set's dominant colour in `engine/sets/<set>.json` and pick the opposite.
5. **No brands, logos, real-person lookalikes.**

### 1.2 Acting: feeling to face, gesture, posture, camera
The engine has 24 faces: neutral happy smile grin laugh sad cry worried scared shock surprise angry annoyed smug proud embarrassed confused thinking
sleepy bored disgust sly determined love. A face holds at most about 1.8 s; change it on a word.

| Feeling | Face | Gesture (`arm` / `em`) | Body (`body` / `stance`) | Shot |
|---|---|---|---|---|
| Curious, puzzled | thinking, confused | `em think` (R on chin), `arm hand_on_head`, `arm scratch_head` | `body tilt` | medium, push in |
| Worried | worried | `arm clutch`, `em gulp` | `body lean_back` | face (crop) |
| Scared | scared | `em recoil`, `em cower`, `em tremble`, `em freeze` | `stance crouch`, `body flinch` | low-ish face, snap |
| Shocked | shock, surprise | `em shock` (arms up, hop), `arm hand_on_head` | `body stagger` | punch to face |
| Happy, relieved | happy, smile, grin | `em cheer` (jump), `em wave`, `arm cheer` | `body proud` | wide, then medium |
| Proud, smug | proud, smug | `em proud`, `arm hand_on_hip`, `arm behind_back` | `body proud`, chest out | low angle |
| Sad, defeated | sad, cry | `em sob`, `arm cover_face`, `arm hold_belly` | `body slouch`, `body look_down` | high angle, hold |
| Angry | angry, annoyed | `em point`, `arm fist_up`, `arm hand_on_hip` | `body lean_fwd` | low angle, push |
| Embarrassed | embarrassed | `arm hand_on_head`, `arm behind_back`, `em facepalm` | `body look_down` | medium |
| Sly, plotting | sly, smug | `arm hand_on_chest`, `arm on_mouth` | `body tilt` | face crop, slow push |
| Bored, tired | bored, sleepy | `arm shrug`, `arm hold_belly` | `body slouch` | medium, hold |
| Loving, grateful | love, smile | `arm hand_on_chest`, `arm hold_out` | `body bow` | medium two-shot |
| Determined | determined | `arm fist_up`, `arm point`, `em nod` | `body lean_fwd`, walk fast | low, follow |
| Listening | neutral, thinking | `body listen`, `em nod` | `body tilt` | over-the-shoulder |

Acting rules:
1. **Every beat has acting.** A face change, a gesture, a posture or a move. C5 warns `beat_static` otherwise; C1 errors `static_subject` for a shot over 1 s.
2. **Gesture lands on the stressed word.** Anchor with `'w:word'`. Hold a face one idea long, then relax on the next word.
3. **Narration words that name an action must be shown** (`ran` -> `walk {run:true}`, `hid` -> `hide`/`stance crouch`, `knocked` -> `em knock`,
   `waved` -> `em wave`, `pointed` -> `em point`, `looked` -> `look`). Figures of speech go in `ir.not_literal`.
4. **Lips move only when a person speaks on screen** (`speak`). Narration over a face keeps the mouth still.
5. **Walk like the word.** "Tiptoed" = `walk` with `speed 0.7` and `face worried`. "Marched" = `speed 2.0`, `face determined`, arms `fist_up`.
   "Ran" = `run:true`. "Shuffled" = `speed 0.8`, `body slouch`. Posture persists; stand up before you walk (`stance stand`).
6. **React to the reveal one beat before the narrator explains it** (the "last to know" trick): the crowd's faces change, then the line.
7. Not available (do not promise): sprinting flight phase, knee-bent crouch walking, sitting down animation, hugging, handshakes, picking up objects (use
   props on sockets), lip-sync to narration. Crowds of extras exist: `extras()` and `crowdAt()` (authoring.md, Crowds).

### 1.3 Blocking (where people stand)
- Place with `place: { who: { at: 'mark' | [x,z], rotY | face:'toward:other' } }`. 0 rad faces +z (toward the usual camera side); `face:'toward:id'` is easiest.
- Two people talking stand 1.0 to 1.6 m apart, angled 20 to 30 degrees toward each other, never flat side by side. A small and a tall person stand
  further apart so both fit a portrait frame. Three or more is a crowd: flag `crowd:true` or use two shots.
- A person never stands inside a prop (C0 `through_geometry`) or within 0.5 m of a collider the camera needs to see past.
- Keep who is where consistent across beats in the same world: a character cannot teleport (C0). Walk them, or change world.

## 2. Places (where it happens, what is where, and why)

### 2.1 Pick the set from the story, not the other way round
| Set | Mood used with it | Shows | Marks | Good for |
|---|---|---|---|---|
| `schoolyard` | day, golden, dusk, night | school front, basketball court with hoops, chain fence, clock tower, benches, hedge, lamps, trees | court_mid, hoop_w, hoop_e, school_steps, tower_foot, yard, bench_a, gate | school, sport, clock, rule at the gate |
| `playground` | day, golden, dusk | swings, slide, sandbox, picket fence, benches, path, picnic table | swings, slide_foot, sandbox, bench_a, path, gate | small kids, games, a secret |
| `park_day` / `park` | day, golden, dusk | pond, fountain, benches, trees, statue (park) | mid, bench_a, pond_edge, gate / plaza, statue_foot | quiet talks, a chase, a statue |
| `street`, `street_night` | day, golden, dusk, night | shops, houses, lamps, stall, mailbox, crates, road | bakery_door, sidewalk_a, road_mid, stall | town life, a parade, the rule on the street |
| `town_night` | horror, night | homes with real doors, bakery, alley with crates, lamps | per door ids | dread, hiding, knocking |
| `bakery_in` | interior | counter, shelves, oven, tables, lamps | counter_front, counter_back, door | cosy talks, a secret ingredient |
| `home_in` | interior | living room: sofa, TV, rug, table, window, bookshelf, floor lamp, plant | sofa_front, rug, tv_front, window, door | family, a call, a reveal at home |
| `classroom` | interior | blackboard, 12 desks, wall clock, windows, bookshelf, teacher desk | board, aisle, teacher, door, back_row | school rule, a lesson, a test |
If the story needs a place that is not listed (hospital, beach), build it: add pieces to `engine/src/propskit.js`, a set in `engine/tools/gen_sets.mjs`,
tags and words in `data/places.json`, then check it with `sh engine/tools/lookdev.sh`. Do not fake it with the wrong set.

### 2.2 Dress the shot in three layers (what is where, and why)
Every frame has a **foreground** (a thing near the lens that frames the subject: a hedge, a fence post, a desk edge), a **middle** (the people and the one prop the
line is about), and a **background** (something that explains the place: the school, the tower, the street, the skyline). Ask for each shot:
1. What does the line name? That object must be in the frame (C5 and the `landmark` shot type). "The clock" = `shot.insert('clocktower', ...)` or a wide with it behind.
2. What tells the viewer WHERE we are without a word? The school sign, the hoops, the swing set. Frame it behind the subject, not instead of the subject.
3. What tells WHEN? Sun angle and mood (golden = afternoon, dusk = after school, night = after nine), lit windows, lamps on, a clock reading.
4. What is a useful lie? Move the camera lower to hide an empty ground; frame a hedge or fence in front to give depth.
5. The bottom third of a portrait frame is the caption band. Do not put the subject's face or the important object under y = 62 % of the frame.

### 2.3 Depth and light in the world (already built in; you steer it with `mood` and camera)
The engine renders a procedural sky with sun or moon and clouds, three hill layers, a tree line and a far skyline with lit windows at night, horizon haze,
bloom on lamps and windows, a filmic grade with a cool shadow and warm highlight tint, vignette and grain, contact shadows under people, and a key light on faces.
Choose the mood to say what the scene feels like:
| Mood | Feel | Use for |
|---|---|---|
| `day` | clean, bright, honest | the rule being explained, normal life |
| `golden` | warm late afternoon, long light, orange sky | nostalgia, kindness, the warm twist |
| `dusk` | purple clouds, lamps turning on, last light | a decision, a countdown, school's out |
| `night` | stars, moon, lit windows and lamps | secrets, the town without rules, magic |
| `horror` | cold, dark, lamps as islands of light | dread, rule-breaking, a figure in the dark |
| `interior` | warm room light | any indoor set |
Change mood on a story turn (a rule breaks, the truth comes out), not on every beat. Do not use `horror` for a warm twist story.
Facing the sun puts a bloom flare in the frame; if it washes out a face, shoot from the other side with `side:-1` or `back:true`.

## 3. Camera grammar (a cinematographer's choices, in engine terms)

A shot is `S(subjects, size, at, purpose, opts)`. **purpose is the story reason for this shot. A shot without a reason is cut.** Use the named shots in `tools/dsl.mjs`.

| Size (`size`) | Frames | Use when |
|---|---|---|
| `wide` | all subjects and the place | a new place, a crowd, a chase, a payoff that needs the geography |
| `full` | one whole body | an action, a gesture, a walk, a reveal of a costume |
| `medium` | waist up (turned into full unless `crop`) | a conversation, a gesture with the face visible |
| `face` + `crop:true` | head | a feeling lands, a lie, a shock; at most 40 % of shots |
| `landmark` | a named thing (`lamp0`, `clocktower`, a door id) | an insert that proves the line; keep it short |

| Angle | Says | Rule |
|---|---|---|
| `eye` | normal, equal | default |
| `low` | power, threat, awe, a hero's moment | on the tall figure, the reveal, the proud beat |
| `high` | small, lost, watched, defeated | on the child in trouble, the crowd from above |
There is no camera roll and no tilt. Do not ask for dutch angles.

| Movement (`move.kind`) | Says | When |
|---|---|---|
| `push` (3 to 8 %) | attention grows | on the face of a decision, the build to a turn; the default idle move |
| `snap` (0.2 over 0.3 s) | shock, emphasis | the reveal, the hit, the scare; the profile needs at least one per 12 s (authoring.md section 6) |
| `slide` (about 5 %) | we drift sideways with them, background parallax | a walk with a purpose (`shot.track`) |
| `pull` | we back away | isolation, aftermath |
| `arc` | the world turns | a decision, a circling look, the reveal of a group |
| `rise` | lift, hope, realisation | the turn, the warm ending |
| none (`move:false`) | stillness, dread | a held shot before a scare |

Cutting grammar:
1. **Establish, then come in.** The first shot of every new place is `wide` (`shot.establish`). C1 warns `no_establish` otherwise.
2. **Change size on every cut** (wide to medium to close). Three same-size shots in a row warn `size_run`. Never cut between two almost-identical frames.
3. **One subject per shot when the line is about one person** (C1 `solo_share` 55 %). Two people only for the first meeting and a two-shot payoff.
4. **Conversation:** over-the-shoulder (`shot.ots(speaker, listener)`) or alternate two singles; keep each person on the same side of the frame (the 180 degree rule).
   Do not flip the camera to the other side of a pair mid-scene.
5. **Eyelines and screen direction.** A person walking right leaves left in the next shot... the solver keeps people facing the lens within 60 to 100 degrees;
   use `profile:true` for travel across the frame, `back:true` only when the viewer should see over a shoulder toward a goal.
6. **Cut on the action and on the word.** Anchor each shot `at: 'w:<word>'` so the picture changes as the word lands. Shots are at least 0.45 s.
7. **Insert for proof.** A sign, a clock, a door, a key: one `landmark` shot of 0.6 to 1.5 s the first time it matters, never repeated.
8. **Reaction after reveal.** Show the reveal, then the face of the person it hurts or delights (0.8 to 1.5 s).
9. **Hold the payoff** (`hold:true`) 2 to 4 s with a slow push; this is the only long shot. Everything else is 0.8 to 2.6 s (3.6 s in `warm`).
10. **Pace**: one table in `authoring.md` section 6 (cuts per 10 s, mean shot, longest shot, snaps, effects). Shots over the longest-shot number need `hold:true`.
11. **Effects on peaks only.** `flash`, `shake`, `speedlines`, `vig` on the turn and the payoff. At least 3 in a comedy; more than 0.5 per second is noise.
12. **Safe frame.** Subjects whole or fully out of frame (never cut by an edge). Face above the caption band. Leave headroom.

### Shot recipes by story job
| Job | Shots |
|---|---|
| hook | `establish` the odd thing on a person (0.8 to 1.5 s) -> `closeup` of the person noticing -> `insert` of the proof; an event or sound inside 1.5 s |
| rule | `medium` on the example in action -> `insert` of the sign/clock -> `wide` of the town obeying |
| want | `medium` on the outsider with a visible flaw -> `reaction` face |
| crisis | `snap` onto the cost -> `small` (high angle) on the victim -> `punch` face |
| try (x3) | each try a different place or size; the fail is a `reaction` on the face, not a wide |
| turn | `hero` or `reveal` low angle with `hold`, `flash`/`shake` on the word |
| payoff | `wide` of the new truth (geography) -> `closeup` on the changed face -> `insert` of the hand-made proof |
| button | `medium` or `wide` callback to the first frame with one detail changed; end on a still |

## 4. The story card (fill it before writing the DSL)
One row per beat in `templates/storycard.md`: the line, the place and why, who is there and how they feel, the gesture and face, the shot list with a reason each.
If you cannot write the "why" for a cell, the cell is wrong.

## Rules found by the round-4 critics (every story broke at least one)
1. **The thing the line names must be in the frame.** If the line says "the statue answers", "the lamp glows" or "the cookies on the step", the shot at that word shows that thing and the person together (`shot.medium(['milo','statue'], ...)` or an `insert` of it). A portrait of the person while the line talks about the object is a defect.
2. **Never two shots in a row with the same subject, size and angle.** Change size, angle or subject each cut. Three near-identical portraits of one character in a payoff beat reads as a slideshow. Use the reaction, the object, and the crowd.
3. **The payoff beat needs the many, not the one.** If the reveal is "the whole town does X", show at least five people doing it in one wide held for 1.5 s or more, not a single face.
4. **Lights that change are a picture.** A lamp lighting up, a window going dark: hold a shot that starts after the change, plus a wide where the pool of light on the street is visible. The storyboard draws only the first frame of each shot.
5. **Faces:** `smile`, `smug`, `sly`, `thinking`, `grin`, `angry`, `worried`, `scared`, `embarrassed` all read at phone size now (closed-arc eyes and cheeks, half-lids and a lopsided grin, a raised brow and sideways glance). `confused` is the same face as `worried`, and `disgust` is close to `frown`. For subtle feelings add a body cue as well (chin up, folded arms, head tilt).
6. **Old age needs signs.** White or grey hair, glasses, a stooped `slouch`, a cane when available. Without them an "old crossing guard" is a young man in a vest.
