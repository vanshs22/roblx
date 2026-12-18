# Set realism: build places the way the real world builds them, in blocky style

A viewer knows a cafe, a car or a classroom from a few parts in the right places, at the right size. Miss one (a cafe without a
counter, a car with two wheels) and the place stops reading. This file lists, per place type, the parts a viewer expects, real sizes
in metres, layout rules, and what looks wrong. Machine-readable copy: `data/set_checklists.json`. Read with `3d-craft.md` (scale,
bevels, contact) and `shot-and-look.md` (light).

## The check (C9 SET_COMPLETE, SET_LAYOUT)

`engine/tools/build_story.mjs` passes every `engine/sets/*.json` to C9. For each set a story uses:

- **Place type**: `scene.worlds.<id>.place`, else a `place` field in the set JSON, else a token of the set name
  (`bakery_in` is a bakery, `town_night` a street; the token map is `infer` in the checklist). No match: the set is skipped with a note.
  The bible has no place field today, so tag `place` on the scene world when the name does not say it.
- **SET_COMPLETE**: a required group (any one of its kinds) is missing, or there are fewer than `min_props` pieces (ground, floor,
  curb, road marks, grass, paths and the room shell do not count). A group only an engine gap could fill is listed in
  `metrics.sets.<set>.engine_gaps`, never warned: you cannot fix it in a set.
- **SET_LAYOUT**: two props pass through each other (over 0.1 m in both directions, at the same height; stacked crates are fine);
  two tables closer than `layout.min_gap` edge to edge; a prop within half a walking lane of a door (envkit door points and any
  mark named `*door*`); a prop outside the `room` piece.
- Both are warnings. `--strict-world` makes them errors (fails the build like any C9 error).
- Not checked yet (data only): the `dims` table, `against_wall`, identical props in a row.

Run on the shipped sets (2026-12-08): bakery_in 0, park 1 (no bin), park_day 0, street 1 and street_night 1 (bench and stall
overlap 0.40 x 0.60 m), town_night 0.

## Engine kinds (what a set can draw today)

ground/floor, curb, dashes, grass, house, shop, tree, lamp, bench, bush, flowers, fence, fountain, stall, crate, mailbox, sign,
statue, room, counter, shelf, oven, hanglamp, table, window; envkit: home, bakery, alley, wall, parkpath, pond, picnic, bin,
parksign, hedge. Story props (not set pieces): crown, hat, loaf, lantern.

## Engine gaps (cheapest primitive build)

Every gap is a group of rounded boxes (`RoundedBox`, radius 0.02-0.05 m) and cylinders, 2-3 flat colours, one collider.

| Kind | Build |
|---|---|
| chair | seat box 0.45x0.05x0.45 at 0.45 m, back 0.45x0.45x0.05, 4 legs 0.04 square |
| stool | cylinder seat r 0.18 at 0.75 m, one post, foot ring |
| door (interior) | frame 3 boxes, slab 0.9x2.0x0.05, knob cylinder; reuse envkit `door()` on the room wall |
| register | box 0.4x0.15x0.35 + tilted screen box, on the counter |
| espresso_machine | box 0.6x0.45x0.5, two cylinder group heads, steel colour, roughness 0.3 |
| pastry_case | glass box 1.2x0.5x0.6 (opacity 0.3) on the counter, 6-8 small coloured boxes inside |
| menu_board | dark box 1.2x0.8x0.05 on the back wall at 2.0 m, text texture |
| cup | cylinder r 0.04 h 0.09 + torus handle |
| plant_pot | tapered cylinder pot + icosahedron leaves |
| desk | table with 0.6 m depth, one side panel and drawer box |
| whiteboard / locker / wardrobe / cabinet / fridge | one box with a door line and handle box; fridge 0.7x0.7x1.8 |
| bed / hospital_bed / nightstand / rug | frame box at 0.3, mattress box to 0.5-0.6, pillow box, headboard; rug = 0.02 box |
| sink / stove | counter box with a recessed grey box, or 4 dark cylinder burners |
| car / bus / wheel / steering_wheel / car_seat | see Car and Bus below |
| pole / bus_seat | pole cylinder r 0.02; seat = chair with a padded back |
| monitor / office_chair / iv_stand / curtain_rail | monitor box 0.55x0.35x0.05 on a stand; chair on a 5-leg star; stand pole 1.8 m with hook; rail torus segment at 2.2 m |
| treadmill / rack / dumbbell / mat | deck box 1.9x0.8x0.2 + uprights + console; rack 2 uprights + bar; dumbbell 2 cylinders + bar; mat 0.01 box |
| traffic_light / crosswalk | pole 3 m + box with 3 emissive discs; crosswalk = white boxes 0.5 wide, 0.5 apart; `states: [{t, state:'red'|'amber'|'green'}]` (story seconds) on the piece or landmark changes the lit disc over time (pure function of t); a car has a driver door point `car_door` (`<id>_door` if the car has an id) for `opendoor`/`door` (toggles)/`closedoor` |
| booth / basket / cart | booth = bench with a tall back; basket = open box; cart = wire box on 4 small wheels |

## Blocky style (every place)

- Chunky rounded boxes, bevel 0.02-0.05 m; no hard CG edges. Silhouette must read from 15 m: one big shape per object.
- 3-4 colour palette per place plus one accent; flat colour materials, variation through roughness (wood 0.5-0.6, paint 0.9,
  glass 0.1-0.2, metal 0.3 with metalness 0.4-0.9). Off-white and deep colour, never pure white or black.
- Real size first, then simplify detail, never scale (C9 SCALE). Characters are about 1.1-1.4 m; furniture stays real size.
- Light comes from the windows and practicals you can see (pendant lamps, street lamps, screens).
- **Prop density**: in any shot-visible area at least 3 props within the frame and no wall wider than 2 m left empty. Set level:
  `min_props` per place below.

## Common wrong looks (every place)

Floating props (no contact with floor or surface); wrong scale (a door shorter than a person, a 1 m chair); a table without chairs;
the defining part missing (cafe without counter, car without four wheels); identical props in a perfect row (vary rotation,
colour or spacing); props through each other or through a wall; a blocked door; one flat light with no source; empty walls.

## Cafe
- **Parts**: counter with register, espresso machine, pastry case, menu board on the back wall, stools at the counter, 2-top and
  4-top tables with chairs, pendant lamps over tables, front window with a sign, plants, cups, door with a bell.
- **Dimensions**: table 0.75 h, 2-top 0.6-0.7 square, 4-top 0.8-0.9 square or 1.2x0.8; chair seat 0.45, back 0.9; stool seat 0.75;
  counter 1.05 h x 0.6-0.8 d; door 2.0x0.9; pendant 2.1-2.4 m above floor; ceiling 2.7-3.4.
- **Layout**: counter against the back wall, menu board above it; door and window on the street side; walking lane 0.9 m from
  door to counter; tables 1.2 m apart; light from the front window.
- **Min props**: 10. **Wrong**: no counter or register, tables in a grid with no chairs, no window light, one cup size everywhere.

## Restaurant
- **Parts**: dining tables with chairs (or booths), bar or host stand, kitchen pass or swing door, menu boards, pendant lamps,
  windows, table settings (plates, glasses), plants, wall art.
- **Dimensions**: table 0.75 h, 4-top 0.9x0.9 or 1.2x0.8; chair seat 0.45; booth seat 0.45 with 1.0-1.1 back; bar 1.05-1.1 h.
- **Layout**: tables 1.2 m apart, 0.9 m service lane, bar or host stand by the door, kitchen at the back, booths along walls.
- **Min props**: 12. **Wrong**: bare tables, no kitchen side, every table identical and in one line.

## Bakery
- **Parts**: glass pastry case as the counter front, bread shelves behind, oven, register, menu board, front display window with
  loaves, pendant lamps, door with bell, flour sacks or crates.
- **Dimensions**: counter 1.05 h x 0.8 d; shelf 1.8-2.2 h x 0.4 d; deck oven 1.2-2.0 h; window sill 0.9.
- **Layout**: shelves and oven against the back wall, case between customer and baker, door on the street side, lane 0.9 m.
- **Min props**: 8. **Wrong**: no bread visible, oven in the middle of the floor, no case between customer and baker.

## Classroom and school hallway
- **Parts**: classroom: desks with chairs in rows, teacher desk, whiteboard, windows on one long wall, shelves, clock, door with
  window, posters. Hallway: lockers on both walls, doors every 7-9 m, notice board, floor stripe, ceiling lights.
- **Dimensions**: student desk 0.7x0.5 x 0.7 h (kids) to 0.75; chair seat 0.4-0.45; whiteboard 2.4x1.2, bottom at 0.9;
  locker 0.3-0.4 w x 1.8 h; hallway 2.4-3.0 wide; door 2.0x0.9.
- **Layout**: desks face the whiteboard, 0.6 m between desk rows, 0.9 m aisle; windows to the students' left; lockers against walls.
- **Min props**: 12. **Wrong**: desks without chairs, no board, an empty hallway with no lockers or doors.

## Street and town block
- **Parts**: building fronts with doors, windows and signs, sidewalk with curb, road with lane marks, crosswalk, street lamps,
  trees, benches, bins, mailbox, traffic light, parked car, shop awnings.
- **Dimensions**: lane 3.0-3.5 wide; sidewalk 1.5-3.0; curb 0.15 h; storey 3.0; shop door 2.1x0.9-1.0; lamp 4-6 h; bench seat 0.45;
  car 4.5x1.8x1.45.
- **Layout**: buildings on the sidewalk line, doors face the street; lamps every 15-25 m on the curb side; furniture keeps a 1.5 m
  walking lane; signs above doors.
- **Min props**: 12. **Wrong**: road with no marks, buildings with no doors, lamps in the middle of the walk, a street with no cars or
  people ever (a parked car fills it).

## Park
- **Parts**: paths, grass, trees, benches facing the path, bins by benches, lamps along paths, flower beds and hedges, a focal
  point (fountain, pond, statue, playground), park sign at the gate.
- **Dimensions**: path 2-3 wide; bench 1.5-1.8 long, seat 0.45; bin 0.85 h; lamp 3.5-4.5 h; tree 5-10 h.
- **Layout**: benches back to a hedge or tree and facing the path; bin within 2 m of a bench; lane 1.5 m on paths.
- **Min props**: 12. **Wrong**: benches facing nowhere, trees all the same size in a line, no path.

## Bedroom
- **Parts**: bed with pillow and blanket, nightstand with lamp, wardrobe or shelf, desk and chair, rug, window with curtains, door,
  posters, toys or books.
- **Dimensions**: single bed 0.9x2.0, double 1.4-1.6x2.0, top at 0.5; nightstand 0.5x0.4x0.55; wardrobe 1.0x0.6x2.0; ceiling 2.5-2.7.
- **Layout**: bed head against a wall, nightstand beside it, lane 0.6 m around the bed, wardrobe against a wall, window light.
- **Min props**: 7. **Wrong**: bed in the middle of the room, no pillow, an empty wall above the bed.

## Kitchen
- **Parts**: counters with cabinets above, sink under a window, stove and oven, fridge, table with chairs, hanging lamp,
  utensils, pots, fruit bowl.
- **Dimensions**: counter 0.9 h x 0.6 d; upper cabinets from 1.4 to 2.1 m; fridge 0.7x0.7x1.8; table 0.75; lane between counters 1.0-1.2.
- **Layout**: work triangle (sink, stove, fridge) on counters against walls; table in the open part; light from the window over the sink.
- **Min props**: 8. **Wrong**: appliances floating in the room, no sink, a counter at table height.

## Shop and market
- **Parts**: shelves or stalls with stacked goods, checkout counter with register, baskets or carts, price signs, window display,
  shop sign above the door, crates; market: rows of stalls with awnings.
- **Dimensions**: shelf 1.8-2.2 h x 0.4 d; checkout 0.9-1.05 h; stall 2.5-3 wide, awning at 2.2-2.5; aisle 1.2.
- **Layout**: shelves against walls and in parallel aisles 1.2 m apart; counter by the door; stalls face the walking lane.
- **Min props**: 10. **Wrong**: empty shelves, no checkout, stalls with no goods, one stripe colour on every awning.

## Car (exterior and interior)
- **Exterior parts**: 4 wheels in wheel arches, body split into a lower body and a smaller cabin on top, glass (windshield,
  side windows, rear), doors with handle lines, headlights and tail lights, front and rear bumper, number plate, side mirrors.
- **Interior parts** (for inside shots): front seats and back bench, steering wheel on a column, dashboard, rear-view mirror,
  door panels, seat belts, roof lining; through the windows: street.
- **Dimensions**: 4.5 x 1.8 x 1.45; wheel diameter 0.65, track 1.55, wheelbase 2.7; ground clearance 0.15; lower body top at 0.9;
  seat cushion 0.3 above floor; steering wheel diameter 0.38.
- **Blocky build**: lower body RoundedBox 4.5x0.6x1.8 at 0.3-0.9; cabin RoundedBox 2.4x0.55x1.6 set back; glass = dark blue boxes
  inset 0.02; wheels = cylinders r 0.325 w 0.22 with a lighter hub, half inside the arch boxes; lights = emissive boxes; plate =
  white box 0.52x0.11.
- **Min props**: 4 (car, its wheels, road, curb). **Wrong**: 2 wheels, wheels floating or sunk, no glass, cabin as wide as the
  body, wrong scale next to a person (the roof is about at a 1.4 m person's head), no driver seat in an interior shot.

## Bus
- **Parts**: long box body with many windows, front windshield and route sign, doors at front and middle, 4-6 wheels, seats in
  pairs, standing poles and grab rails, driver seat and wheel, stop button.
- **Dimensions**: 12 x 2.55 x 3.1; wheel diameter 1.0; floor 0.35 (low floor); seat 0.45; aisle 0.6; pole 0.04 diameter.
- **Layout**: seats face forward in pairs, aisle down the middle, poles at every second row.
- **Min props**: 6. **Wrong**: car-sized bus, no poles, seats facing sideways in a row of identical blocks.

## Office
- **Parts**: desks with monitors, keyboards and office chairs, shelves or filing cabinets, window wall, plants, meeting table,
  whiteboard, ceiling lights, door, water cooler, mugs and papers.
- **Dimensions**: desk 1.2-1.6 x 0.7-0.8 x 0.74; monitor 0.55x0.35 at eye height 1.1-1.2 seated; office chair seat 0.45-0.5.
- **Layout**: desks in pods with 1.0 m between backs; shelves against walls; window light from the side, not behind the monitor.
- **Min props**: 10. **Wrong**: desks with nothing on them, no chairs, every desk the same in a straight line.

## Hospital room
- **Parts**: hospital bed with rails, IV stand, heart monitor on an arm or stand, privacy curtain on a ceiling rail, visitor
  chair, bedside table, window, door, sink, call button.
- **Dimensions**: bed 0.95x2.1, top 0.5-0.9 adjustable; IV stand 1.8-2.1 h; curtain rail at 2.2; door 1.1-1.2 wide.
- **Layout**: bed head against the wall, monitor and IV at the head, chair at the side by the window, 1.2 m clear around the bed.
- **Min props**: 7. **Wrong**: a bedroom bed in a hospital, no monitor or IV, a crowded floor with no lane.

## Gym
- **Parts**: treadmills or bikes in a row facing a window or screen, weight racks with dumbbells, benches, mats, mirrors on a wall,
  lockers, water fountain, bright ceiling lights.
- **Dimensions**: treadmill 1.9x0.8x1.4; rack 1.2-2.0 w x 1.0 h; bench 1.2x0.3 seat 0.45; mat 1.8x0.6x0.01.
- **Layout**: cardio in a row 1.0 m apart, weights against the mirror wall, 0.9 m lanes, mats in an open area.
- **Min props**: 10. **Wrong**: one of each machine in the middle of an empty floor, no mirrors, dumbbells floating off the rack.
