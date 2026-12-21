# Character design planning (do this BEFORE building any character)

A character is designed from the story, the place and the shot, not from a wardrobe list.
Write a one-page design sheet per character first; build and render only after it exists.

## 1. Story read
- Who is this person in the story (role, status, mood arc)? Where do they stand (place, time of day, weather)?
- What must the viewer know at a glance, from 5 m away, in under a second? (knight = armour + sword; kid = hoodie + dog)

## 2. Costume checklist by role (every item is a decision: wear / skip / why)
| Role | Head | Torso | Arms/hands | Legs/feet | Carried | Back | Accents |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Knight | open helm: dome, brow band, nose guard, cheek guards, aventail, plume; hair hidden or short | breastplate + belt + buckle, tabard with badge | pauldrons, gauntlets/vambraces | greaves, knee plates, heavy boots | sword GRIPPED in the hand (grip in the fist, blade up, never floating); shield on the arm | cape with collar | gold trim, one colour for the kingdom |
| Pet owner | hair/cap that matches the colour story | everyday top in the colour that the pet is NOT | leash hand + wave | sneakers | leash (rope) attached to a collar on the pet | none | pet and owner share one accent colour (red collar / red detail) |
Add a row for each new role; keep the same columns.

## 3. Rules learned the hard way
- Held items are built so the grip is on the hand origin; test with a still, never guess.
- Armour pieces are sized to the figure (figure ~2 m in kit units; head ~0.5 m wide, torso ~0.6 m wide), not to real life.
- A helmet replaces the hair (use `buzz` or `bald`) so no hair pokes through.
- Capes/tabards/plumes use `kind: loose` so they sway; keep them narrow so they do not hide the armour.
- The pet is a build with `fur` look, `ear`/`tail`/`leg` kinds, a collar and a rope leash to the owner's hand.
- Silhouette test: render the character flat black; if the role is not readable, add a prop or change the outline.
- Palette: one hero colour per character that nobody else wears; keep hair a step off black.

## 4. Place plan (same discipline for backgrounds)
Layers, front to back: ground with a real surface and a path; small ground detail (tufts, flowers, gravel, pebbles, leaves); props that say where we are (fence, lamp, barrels, crates, sign); mid trees and walls; the landmark (castle) with flags and bunting; hills and far ground; sky and time of day (golden hour, haze).
Plan the camera route through the place before dressing it: nothing empty at the edges, nothing that blocks the face.

## 5. Camera plan
Shot sizes vary (wide, medium, close). Camera moves in almost every shot. Face is the subject (`focus`). Figures fill at least half the picture height in dialogue shots. Run stills (`--stills`) and fix framing before any video.

## 6. Acceptance
Front / 3-4 / back / face sheet for each character; a still per shot; checks file has no faults; the user picks.
