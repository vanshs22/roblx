# The 10-point plan, edited for the Town (ITT) engine
No Blender. "Engine" = already in the Town engine, reuse it. "Skill" = what this skill adds.

| # | Point | Engine gives | Skill adds | Known limit |
|---|---|---|---|---|
| 1 | Story | `story.md` beats | `STORY_SHEET.md` + story lint in `direct.py`: want, obstacle, stakes, twist, payoff, 7 parts in order, every beat has an action, a feeling and a reason | the AI still has to write the idea well |
| 2 | Storyboard, directing | camera moves, framings | `library/grammar.json` (26 shots) and `attention.py`, which picks them from who acts and who answers, written storyboard, stills sheet, gate before video | |
| 3 | Acting | 32 moves with blending, 35 faces, lip-sync, breathing | feeling -> face + body move, face changes inside a beat, automatic reaction for anyone idle | rigid one-piece limbs: no elbows or knees |
| 4 | Physical action | hand_over, pick_up, throw pose | punch, block, push, catch, bow; a throw = wind-up shot + flying object; props stay with their holder from beat to beat | grips are measured (5 cm); punches are not |
| 5 | Characters, places | wardrobe, 12 places, ~90 things | 12 unlike looks, knight outfit, prop library, dressed market / street / forest / keep, cloth, hair, eyes, red mouths | |
| 6 | Light | 6 times of day, AO, depth of field, fog, bloom | more fill and rim so faces stay readable | no fantasy preset |
| 7 | Film editing | cuts on time | `finish.py`: whip, flash, dip, zoom, slow motion; screen sides kept per scene | |
| 8 | Audio | sound effects, footsteps, ambience, music, mix, captions | a piper voice per character, narrator, real word times | synthetic voices |
| 9 | One pipeline | render | sheet -> `direct.py` -> `scout.mjs` -> `gate.py --stills` -> `sheet.py` -> `motion.mjs` -> `gate.py --draft` -> `soundtrack.py` -> `finish.py` -> `video_qa.py` | |
| 10 | QA | fault list | scout, gate, storyboard sheet, frame strip, watch checklist | taste is still a person's job |
