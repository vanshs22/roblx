# Visual review of a rendered film

`python3 engine/tools/visual_review.py review <storydir> <film.mp4>` writes `review/visual/`: key-moment stills (shot starts and middles, contacts, reaches, effect peaks, caption changes), labelled contact sheets, and `visual_review.json` with objective metrics (clipping share, near-duplicate shots, frozen runs) and the EMPTY rubric.
`... compare <film.mp4> <reference.mp4> <outdir>` builds a side-by-side sheet.

Subjective scores are filled by an independent reviewer agent that sees only the images (`references/visual-reviewer-prompt.md`, rubric in `data/visual_rubric.json`). Code never scores them. A passing C0-C18 build is not proof of a good video; this review is the proof step.
Not computed yet: face visibility and caption-over-face (need a telemetry pass).
