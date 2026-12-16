# e9f31388 analysis (59.5 s, 720x1280, 30 fps, 29 cuts). Audio NOT heard. Evidence: one 6x5 contact sheet @1 frame/2 s (270px wide) — no full-res frames, so fine detail (finger poses, exact fonts) is inferred. [S]=seen, [I]=inferred.

## A Cinematography
Shot list [S unless marked]:
- 0-2 s: extreme wide high aerial over Roblox-style terrain, fence+road leading line, golden-hour; establishes huge scale.
- 2-6 s: high-angle/dutch aerial on character clinging to a bridge/roof (white hair), falling; subject in lower-left, huge world behind. Purpose: vertigo, "world rejects me".
- 6-8 s: wave wall fills frame, small char at bottom (scale gag). 8-10 s: wide landscape w/ tiny figures, "bunch of nutjobs".
- 10-12 s: macro CU, giant hair + goldfish nose (comic scale break).
- 12-17 s: top-down falling shot, rotating (camera above, char tumbling toward ground); then low-angle MCU of character, eyes/hair detail, heroic.
- ~17.7-19 s: "REW" glitch burst with radial light-rays on cloud stairs → rewind transition; 19-22 s: street/clock tower town, char seated at café (wide, eye-level, shallow layering), then storm/lightning night shot, low-angle, char arms out.
- 22-26 s: tunnel through rock, rear-follow wide (centred vanishing point); black void ECU on eyes (one eye fire, one water) — two rapid push-in ECUs.
- 26-35 s: underwater/ice-water CU of face + goldfish (macro, 3 shots same framing, different beats), wide knee-deep water pan, underwater wide w/ fish school, "FF" glitch.
- 35-49 s: system-UI sequence: red "GLOBAL PURGE" fire figure, grey frozen figure with chain (frontal, symmetric, centred), blue bubble scan, golden code-skin figure, golden ring/rune circles, then ultra-wide ocean: fire pillar/beam descending, splash.
- 49-59.5 s: end card (logo, "REINCARNATION FAILED", CTA to YouTube), held ~3.5 s.
Cut stats (from cuts file): 30 shots, mean 1.98 s, **median 1.58 s**, max 7.37 s (49.7-... wait 42.3→49.67 ending beam shot), min 0.07 s (glitch frames). Cuts/10 s: 5, 8, 6, 2, 3, 5 (0-10…50-59.5). Fast opener, burst 17-19 s (6 cuts in 2 s = rewind glitch), slow in the climax (3.2/5.5/7.4 s holds for VFX payoff).
Grammar: mostly single-subject, centred or lower-third framing; no OTS/dialogue coverage [S]. Wide→macro contrast (scale jumps), high/low angle extremes, rotating top-down, push-ins on eyes [I: push-ins from motion blur/size steps], symmetric frontal for UI/boss shots, rear-follow for travel. Continuity: loose — montage logic; shot pairs repeat framing (goldfish CU ×3) so beats read as one scene. Screen direction not strictly kept [I].

## B Characters
Roblox R15 blocky body: big head, short limbs, tan/orange hands, black tee, loose coat; anime hair mesh is the hero asset — oversized layered strands, white/black two-tone, huge in CUs. Faces: custom decals with detailed anime eyes (iris rings, highlights, eyebrow, heavy lids); expressions = deadpan/tired, wide-eyed shock; changes with eye decals not rig [I]. Hair cloth/strand motion present in wind. Body animation: mostly stock R15 poses (falling, sitting, running) with rotation/tilt; stiff but reads; the character is often posed T-pose/arms-out in VFX shots. Fights/magic: no melee shown, only power-up/beam/lightning; actions loosely match the caption narration (caption "goldfish tried to eat me" = goldfish CU; "punch through mountains" = tunnel). Mermaid/fish-body transformation gag in underwater shot [S].

## C Environments
Locations: sunny farmland/valley with fences+road, hanging bridge/roof village, giant ocean wave wall, European clock-tower town square with cafés and signage, rain/lightning night storm, rocky tunnel with torch-like rings and stone path leading to a villa, black void, icy shallows with dead trees, underwater with fish school + light shafts, ocean horizon with clouds, abstract "system" rooms (dark blue with HUD). Richness: 3+ depth layers (foreground fence/rock, midground subject, hazy far terrain), tilt-shift-like far miniatures (houses, trees, solar panels) giving enormous scale; props (signs, tables, chains); big skybox with clouds. Scale: mountain/ocean-sized backdrops relative to a tiny character is the main device.

## D Lighting/Materials/Post
Golden-hour key (warm, low sun, long shadows) with cool sky fill (daytime sequences); storm: cold blue key + white lightning rim; void shots: pure black with emissive eye lights as only source; underwater: blue caustics, god rays, particle dust. Strong bloom on emissives (fire, gold, lightning); atmospheric haze on far terrain (aerial perspective); shallow DOF in macro CUs [S: blurred background in goldfish shots]. Grade: saturated, high contrast, teal-orange, vignette; film-grain/watermark overlay (semi-transparent studio watermark mid-frame, constant). Materials: plastic Roblox look, but emissive cracks (lava, gold "lightning skin") and glossy water with refraction.

## E VFX
Fire/water eye flames (particle emitters parented to eye bone), lightning bolts (beams, white-blue, flash), wave mesh, rain, splashes with ring ripples, fish schools (instanced), fire-pillar beam with spiral noise texture, ocean impact splash, golden runic circles (rotating billboards) around the figure, shield sphere (fresnel bubble), chain, emissive crack textures on body. All parented to character or world at the action point; glitch overlays (REW/FF text, horizontal tear/RGB split, scan bars) are 2D post.

## F Editing/captions
Captions: white bold sans-serif (Arial-like) with heavy dark outline/shadow, 2 lines, ~28-32 px at 720 w, centred, placed lower third (~y 70-75% of height; ~58% in some shots, moves up to avoid subject [S: y differs in sheet]). Phrase-chunked 2-4 words per cap (word groups ~1.5-2 s), no per-word highlight seen [S: no colour highlight]. UI captions for system text: boxed brackets, monospace, red/gold highlights at bottom ("SYSTEM ERROR", "GLOBAL PURGE" large bold caps). Transitions: hard cuts, glitch REW/FF bars, white flash; none dissolves [S]. End card: brand logo, big white/red condensed type, CTA. Pacing: hook in first 2 s (huge-scale shot + line), narration-driven, music/SFX not heard.

## G Rules for our engine
1. Median shot 1.6 s (range 0.3-3.5 s); allow one hold of 5-7 s for the payoff.
2. Cuts/10 s: 5-8 in set-up/montage, drop to 2-3 for climax.
3. Open with ≤2 s extreme-wide (scale ≥ 1:50 char:world), then drop to subject.
4. Alternate wide ↔ macro CU every 2-3 shots (scale contrast).
5. Mandatory 3 depth layers + aerial haze in every wide; use golden-hour key + cool fill, rim from lightning/emissive.
6. Hero character: oversized layered hair + custom eye decals; CU eyes ~30% of frame width for emotional beats; sinister power-up = pure black bg with emissive only.
7. Bloom threshold on emissives; DOF only in CUs; vignette + grain + constant watermark.
8. Every VFX emitter parented to a bone/world anchor at action point (eye flame, hand, impact); budget 1 hero VFX per beat.
9. Captions: 2 lines max, 2-4 words, ~1.5-2 s, white w/ black outline, lower third (y≈70%), shift up if subject occupies it; system text in monospace boxed brackets, colour-coded (red threat, gold power).
10. Glitch transition (REW/FF label, 6-10 frames, RGB split + bars) to mark time jumps; end card ≥3 s with logo+CTA; keep same framing across 3 consecutive beats of same scene for continuity.
