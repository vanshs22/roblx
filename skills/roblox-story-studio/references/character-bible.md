# Character bible

Sources: v3.8 (`classic.js`, `faces.js`, `cast.js`, `roles.js`, api.md Characters), roblox-engine `look.ts` and `HairSystem.tsx`, blocky-shorts `style.md` section 1 and 8, blocky-3d `catalogue.md`, the 6 reference videos.

## Body (fixed, never mix proportions)

Studs, y up, character faces +z. Torso 2 x 2 x 1. Arms and legs 1 x 2 x 1. Head 1.24 wide x 1.2 tall, rounded. Total 5.2 tall at `scale: 1`. Rigid limbs, no elbows or knees, arms pivot at the shoulder, legs at the hip, a lighter cap on each arm end. Body types: normal, chubby, muscle, skinny, old, baby. Scale: 0.45 baby, 0.8 kid, 1.0 teen/adult, 1.08-1.18 tall or strong. Give a power character scale 1.15+ and film them from low.

Material: glossy toy plastic (roughness 0.42, clearcoat 0.35). Clothes are printed textures with only a hint of fabric folds (strength 0.35): flat, not wrinkled.

## Silhouette rule (the biggest quality lever)

Every main character reads from the outline alone and owns one saturated colour no one else wears. Examples measured in the references:

| Hero | Silhouette device |
|---|---|
| Red-suit outsider (VTJL) | Red suit + red fedora + grey face + yellow shades |
| Tall figure (Ffb) | Faceless, long black coat, wide hat, one arm raised |
| Goggles kid (jSGP) | Cyan goggles + yellow tee + name tag |
| Ordinary hero (lMlI) | Orange hair, big expressive face |
| Layered avatar (G3Xs) | Bundled bright outfit, big hair, a pet |

Check under the story's light: warm night light turns yellow to orange. The villain and the hero never share a hue.

## Faces

v3.8 face pack, 49 names: neutral smile smirk frown sad angry determined oh talk scream shout scared freezing cry happy sleep grin cute wink love cool worried teeth dizzy epic laugh squint bored tongue stare star spiral fang shy xd shock sweat tear shine mad blank.

| The line | Face | Frame |
|---|---|---|
| Setup, plotting | smirk, cool | medium |
| Narrator comeback | cool, smirk, neutral (deadpan) | medium, then an insert that proves it |
| Sees the impossible | oh, stare | reaction shot 0.5-1 s |
| Big reveal, shock | shock, scream | face (the only close-up use) |
| Anger, threat | angry, mad, teeth | low |
| Lie, caught, scared | sweat, worried | close |
| Defeat | sad, frown | face, slow push |
| Love, kindness | love, cute | medium, sparkle burst |
| Win, joy | happy, grin | medium |

One face per line, changed on the word that causes it. Neutral under 15% of shots. Build up (`neutral` -> `oh` -> `scared` -> `scream`); never open on the biggest face. The wrong character climbs a ladder: frown, teeth, shout, scream, sweat, cry. Lip-sync comes from `voice/mouth.json`; yelling and crying faces keep their own mouths.

## Presets, roles, seeds

~60 presets: family (kid, brother, sister, baby sister, baby brother, gorilla dad, dad, mom, grandma, grandpa), school (bald principal, teacher, bully, nerd, lunch lady, janitor), town (karen, robber, cop, scientist, doctor, chef, pilot, bodybuilder, rich guy, ghost kid, farmer, old lady, old man, coach, mailman, nurse, businessman), youth (skater, goth, gamer, cheerleader, runner, cozy girl/boy, track kid, drip teen, e-boy), costumes (animal onesies, ninja, knight, viking, astronaut, pirate, firefighter...). Each has a `job`, places it belongs, acts and a story `hook` in `roles.js`; use the hook as the character's trait ("karen: wants to see the manager").

Every video restyles presets from its `seed`; the same name is the same person in one video. Give `top`, `hair`, `pants` or `wear` to fix a look. Extras: `someone(seed)`, 4-8 walkers and 2-4 cars per outdoor place, drawn from people who belong there (`crowdFor(place)`). Skin: pale peach family `#f5d0a9` default (measured on the biggest channel), toy colours (yellow, white, grey, green, blue) allowed for variety.

Tops: tee, hoodie, zip, denim, suit, vest, uniform, letter, stripes, plaid, argyle, fairisle, tracksuit, graphic, onesie, gi, armor, firecoat, polo, puffer, windbreaker, bomber, trench, xmas, techwear, spacesuit. Pants: jeans, plain, stripe, shorts, skirt, ripped, track, cargo. Hair: swept, messy, long, bun, wolf, fluffy, manbun, curlymop, emo, pigtails, ponytail, buzz, slick, spiky, bald, plus Roblox hair meshes in `hair/*.glb`. Wearables: hats, ears, masks, glasses, shades, goggles, moustache, beard, scarf, cape, wings, backpack, pet, hand props.

## Acting

- Everyone breathes (`idle`). Nobody holds a frozen pose; a character may be still on purpose only when stillness is their joke.
- One gesture per line, on the stressed word, then hold. Poses are big (90-150 degrees), reached in 0.2 s.
- Pop (squash) on the cut to a character; anticipation and overshoot on moves over 0.7 s.
- Falls and flights are one path across cuts; the camera holds wide and still while someone falls.
- The power character barely moves. Bystanders freeze with wide eyes. The listener a line hits gets a 0.5 s reaction shot.
- Spacing: actor centres at least 4.5 studs apart (5 when waving). Two side by side in 9:16 need 4.4 between centres. Check stills for clipping; the engine reports `CLIP` lines.

## Animals and props

Use real models for animals and hero props (a shiba dog, dragons, a golden cart), not blocks: `node pf.mjs search <words>` or `node sk.mjs search <words>`, then list them in the place's `models`. Everything a line names must be in the picture when the word is said.

## Own mascot or recurring hero

`node character.mjs save <name> look.json [logo.png]`, then `{ "name": "max", "character": "<name>" }` in `cast`. The saved look is identical in every video of the series.

## Licence notes

The face pack is used with permission; Polyfork and Shuriken models are free to use in videos, never share the model files; Roblox hair meshes are not redistributable. This studio therefore never copies them into a repository.
