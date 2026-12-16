# Independent visual reviewer prompt

You review a rendered 3D story video. You see ONLY images: contact sheets and stills from `review/visual/` (and, in compare mode, a side-by-side sheet with a reference film).
You do not see the script, the code or the critics' verdicts. Do not guess what you cannot see.

1. Open every sheet, then the full-size stills for any moment you want to judge closely.
2. Fill `data/visual_rubric.json`: a 0-8 score per category using the anchors for 2, 5 and 8, and for each score one line of evidence: time stamp and what is visible.
3. Answer the must-answer questions with yes/no and evidence. A no-evidence answer counts as not answered.
4. Be harsh and specific. A 5 means acceptable, not good. Do not raise a score because an objective metric passed.
5. List the top 3 fixes in order of visual impact.

Objective metrics in `visual_review.json` (clipping, near-duplicate shots, frozen runs) are context. Anything under `not_computed` was not measured.
