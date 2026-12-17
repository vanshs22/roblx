# Character comparison: reference videos vs our characters

Reference frames: 17 character frames pulled from the 4 reference videos (sheet: `poc/blender/out/charref_sheet.jpg`).
Ours before: `poc/blender/out/style_contact_sheet_v2.png` (commit ea082c9). Ours after: `poc/blender/out/char_showcase_sheet.png`, side-by-side `poc/blender/out/char_compare.jpg`.

## What the references do

| Aspect | Reference | v1 (ea082c9) | v2 (this rebuild) |
|---|---|---|---|
| Proportions | R6/R15 blocky: torso 2u×2u×1u, limbs 1u square, short legs, head ~1.2u | mannequin-length legs, thin limbs | rig re-proportioned (legs ×0.55, shoulders moved to torso edge), 2:2:1 torso, 1u limbs, u = 0.25 m |
| Head | rounded box, slightly wider than tall | beveled cube with face decal | rounded block (8-segment bevel), modelled face |
| Eyes | crisp small black ovals + white highlight; some detailed irises | texture decal, blurry in close-up | modelled ink ovals + highlight; "anime" style iris + pupil + highlight |
| Brows / mouth | thin angled brows, small mouth line, open mouth/teeth for shouts | decal | modelled brows rotated per expression; mouth set: line, smile, frown, flat frown, smirk, wavy, O, open, talk, grin+teeth; tears for cry |
| Expressions | happy, angry, shocked, worried, crying, laughing, talking | decal swap | 15 expressions + talk cycle + blink + gaze (`rbx_char.EXPR`) |
| Hair | large layered meshes, fringe strands, volume above head, sheen | sphere cap / cones | cap + back slab + tapered clump tubes; 10 styles; sheen material |
| Clothing | printed jackets: collars, zippers, stripes, cuffs, varsity trims; hoodies with drawstrings; armour | flat colour blocks | collars, zip, hood + drawstrings, lapels, cuffs, belt, soles, skirt; still solid colours |
| Shading | semi-gloss plastic, bloom, sun flare | same | plastic coat + AgX, same city lighting |
| Acting | punches read, reactions | punch not readable (frame override bug) | punch at measured full extension; per-actor clip frames (NLA pin) |

## Remaining gaps vs reference (honest)

1. **Printed clothing textures**: references have stripes, trims, logos, fabric print; ours are solid colours with modelled trims only.
2. **Hair detail**: reference hair has many thin strands with strong specular; ours are fewer, thicker clumps.
3. **Faces**: reference faces are larger in frame with eyelashes / anger marks / more detailed irises; ours are simpler.
4. **Skin**: several reference characters use near-white "Roblox" skin; we use natural tones (data-driven, can be changed per character).
5. **Lighting**: references use strong rim/bloom and sun flare; ours is daylight street only, no character rim light.
6. Render is CPU Cycles at 540×960; references are 1080×1920.

## Reference match pass (ref_match_v1)

Side-by-side: `poc/blender/out/ref_match_v1.jpg` (top: reference frames 11015330@55, @166, @77, 74a293da@6; bottom: ours, same framing).
Scene: `scenes/ref_match.json` (generator `scenes/gen_refmatch.py`).

Changes made to match:
- **R6 rigid limbs**: each arm and leg is ONE solid block (`rbx_char.zoned_box`): sleeve, stripes, cuff and hand (or trousers, stripes, shoe) are colour zones on the same block, no separate hand/forearm/shoe boxes. Arms pivot at the shoulder only; `arms_down` hangs arms/legs straight in idles like the references.
- **Background**: `renderers/blender/rbx_env.py` preset school courtyard (registry `env.rbx_school`): flat-colour peach 3-storey blocks with balconies + railings, blue sports court with white lines, low-poly trees — the references' set style, instead of the photoreal brick city kit.
- **Light / depth**: Nishita sky sun disc disabled (it doubled the sun lamp and washed every scene out), `sunny` time of day with soft-edged shadows, camera-side soft fill so faces read evenly, AgX Punchy.
- **Colour**: look colours are sRGB picks from reference frames, now converted to linear (were rendering pastel).

Still different: printed clothing detail (logos, piping lines, ribbed hems), hair is chunkier than the references' smooth swoops, duck hood/prop not modelled, our faces are whiter. Showcase sheet `char_showcase_sheet.jpg` predates this pass (jointed limbs).
