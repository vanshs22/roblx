# Lessons

Read this file before every stage of every video; it overrides the defaults in SKILL.md where they differ.
After each finished video add at most 5 lessons at the top of "Open", newest first. A lesson names the thing to change
(a file, a field, a number) and the evidence (a still, a number a script printed). When a lesson is built into the
engine, a profile or a check, move it to "Built in". Delete a lesson that turned out wrong and say so in the report.

## Open

- Test story "compliment makes you taller" (2026-12-01): a `building:school:classroom` place gave `SEAT: npc sits beside the seat` CLIP lines in the stills. Evidence: stills/beat03.jpg. Try `room:classroom` or `"pieces": [...]` with `"only": true`, and fewer extras, then re-run stills. Fix not yet verified.
- Same story: a `does` of "the baker grows taller" did not show growth in the stills (baker stayed normal size, beat02.jpg). A visible size change needs a `moves` or `custom/` effect (v3.8 api.md "Extras"), not words alone. Build one `grow` custom thing and reuse it.
- Headless browser in containers: set `HOME` to a writable folder and launch with `--no-sandbox` (tools/setup_workspace.sh does both); otherwise `node setup.mjs` fails with `mkdir /root/.faceless-kit` or a crashpad error.

## Built in

- Caption key colour follows meaning, one coloured word per caption (reference-videos.md, point 3).
- The first frame shows the rule on a person (reference-videos.md, point 1).
