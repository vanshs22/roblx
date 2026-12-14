# Camera solver and the sets (read before you write shots)

The camera is not hand-placed. For each shot the solver tries lens, yaw and distance inside the set's camera **lanes** (boxes the camera may stand in), then
rejects views where a subject is hidden, too small, off-frame or facing away. If every try fails, C3 prints the reasons. This page tells you what it wants,
so you can write shots that pass the first time.

## What the solver demands
| Rule | Number | What to do when it fails |
|---|---|---|
| The camera sits in front of the first subject's facing | subject[0] decides the side | `turn` the person toward where the lens will be, or list the person you want seen first, or `back:true` (camera 180 degrees behind) |
| Face to lens angle | within about 60 degrees for face/medium crops, 95 for wides, 100 for `profile:true` | the person is turned away: `turn` them earlier, or use a wide / `back:true` |
| A landmark as subject[0] | sets the base direction from the landmark's front | list a person first when the shot is about the person |
| Facing is the average over the shot window | a shot that spans a walk or a turn fails | split it in two shots at the turn, or shorten the shot |
| Minimum person height | 25 % of frame height, 10 % for `wide` | use a closer size, or a wide with the person near the lens |
| 3 or more people in one shot | needs `crowd:true` | add it, or split the shot |
| A walker's whole path in the shot window is framed | long walks force a far camera | cut the shot at the walk's start and end |
| Occlusion | a subject more than about 30 % hidden fails (`cover:true` means hiding is the point) | move the person off the collider (counter, desk, fence) |
| `arc` move | needs room inside a lane | if the solver notes "arc dropped", the shot holds still; use `push` |

Moves: `push | pull | snap | slide | arc | rise | follow`. `follow` keeps a walker at the same size and is the right move for a walk (`move:{kind:'follow'}`). There is no `dolly`; `push` is a dolly in.

## Lanes: where the camera can stand (per set)
Positions are x, z in metres. Outdoor sets also have an `anywhere` lane (far and high, for wides). A person outside every lane's reach cannot be framed close.

| Set | Lanes (camera can stand here) | Notes |
|---|---|---|
| `park` | front x-14..14, z6..24; low_front; side_left, side_right; anywhere | statue is landmark `statue` |
| `park_day` | anywhere only | pond, picnic, hedge |
| `playground` | front z12..30; anywhere z-8..50 | the fence is at z-10, outside the lanes: keep people inside z > -8 |
| `schoolyard` | court_side, yard z6..26; anywhere z-9..50 | the gate (a real piece) is at x 22, z 12; people walk through it to z > 12 |
| `street`, `street_night` | road z-3..3, opposite_walk z5..8; anywhere | `busstop` mark (10, 4.7) |
| `town_night` | road, opposite_walk, alley_mouth, yard; anywhere | the alley is at x7..12, z-13..-9 |
| `bakery_in` | room z-4..9.5 (the floor and side walls reach z 9; the front wall is one-sided and invisible from outside), back z-3.5..-2.2 | customers stand at `counter_front` (z 1) facing -z; the baker stands at `counter_back` (z -2.6). To see a customer's face, put them at z 2..3.5 facing +z, or shoot over the baker from the `back` lane |
| `home_in` | room z-3.9..9.5 | sofa, tv, rug, window marks. The door is at z 8.5 |
| `library` | room z-3.9..8.8, back z-3.75..-2.6 | 8 bookshelves on three walls (`stack_0`..`stack_7`), circulation desk `desk` (z -1.8), `table_a`, `table_b`. Marks: `desk_front` (z -0.7, faces the desk), `desk_back` (z -3.0, the librarian), `stacks`, `aisle`, `door` (z 8.5) |
| `classroom` | room z-4.1..10.5 (door at z 9.8) | 12 desks fill the room; a shot of one pupil can hide behind the next desk (C3 says "hidden behind desk_N"): put the pupil in the aisle (`aisle`, `back_row`) or at the `board` |

## Landmarks you may name as shot subjects
A landmark is a framable object. Name it in `shot.establish('<id>', ...)` or `S(['<id>'], 'landmark', ...)`.
| Landmark id | Where |
|---|---|
| `statue` | `park` |
| `lamp0`, `lamp1`, ... | every set with `lamp` pieces, in the order of the pieces |
| `clocktower`, `school`, `gate` | `schoolyard` |
| `bakery` and other shop ids | `street`, `street_night`, `town_night`. The shop door is a mark (`bakery_door`), not a landmark: use it in `place`/`walk`, not as a shot subject |
| `busstop` | `street`, `street_night` |
| `swings`, `slide` | `playground` |
| `counter` | `bakery_in` |
| `desk`, `stack_0`..`stack_7`, `table_a`, `table_b` | `library` |
| `sofa`, `tv` | `home_in` |
| `teacher_desk`, `desk_0`..`desk_11` | `classroom` |
Every piece with an `id:` in `engine/sets/<set>.json` is framable by that id. Marks (`bakery_door`, `counter_front`) are places to stand, never shot subjects. If the name is neither, the build says "shot subject does not exist".

## Marks (where a person may stand)
`place: { who: 'markName' }`. The marks are in `engine/sets/<set>.json` under `marks`; the important ones are in the table above and in `direction-bible.md`.
A mark has `[x, z, rotY]`; `face: 'toward:<id>'` overrides the rotation.

## Moods
`day golden dusk night horror` outdoors. Indoors use `interior` (lamp-lit, neutral), `interior_day` (morning, window light) and `interior_night` (dark, cool, warm lamp pools).
Time words in a line must agree with the mood (`places.json` `time`): "morning" needs `day`, `golden`, or `interior_day`; "night" needs `night`, `horror` or `interior_night`.
A mood cannot change silently inside one world (the build refuses it). Two correct ways to change the light:
- nobody moves: same world, `st.beat({ ..., newWorld: true, mood: 'interior_night' })` (a hard cut to the new light, same places);
- people also move or the place changes: a second world id, `st.world('bakery_2', 'bakery_in', 'interior_night')`, and `place:` the people again in that beat. A second world needs the line to say where or when (C5 `place_change_unsaid`).

## Wide shots
A `wide` shows at least 5.5 m of ground across the frame, even for one subject (so people are about 12 to 18 % of the frame height). If the set is too tight, the solver falls back to 4.5 m, then to the natural width, and notes it in the build output. Wides of 3 or more people need `crowd:true`.
