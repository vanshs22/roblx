# Variety, hook and payoff (C17, blocks the build)

Written after two independent reviewers watched the first full render of v7 "Thirteen" (28 s, GPU) and found faults that every earlier critic passed. Each rule below is enforced by `engine/critics/c17_variety.mjs` and is general: it applies to any story.

| Rule | Tier | What it measures | What to do |
|---|---|---|---|
| `subject_run` | ERROR | More than 2 shots in a row on the same subject set. v7 had 5 clock shots in a row (0.5-6 s). | Cut to a character, a reaction or another object between returns to the same thing. |
| `subject_share` | ERROR | One non-character subject on screen for more than 25 % of the film. v7: the clock, 28 %. | Show the object's effect on people instead of the object again. |
| `near_duplicate` | WARN | Two adjacent shots with the same subjects, size and angle: the viewer sees no cut. | Change size, angle or subject, or merge them into one shot with a move. |
| `hook_no_character` | WARN | No character is the subject of any shot in the first 3 s. | Open on a face or a threat in progress. The references open on a face with a clear expression. |
| `state_no_change` | ERROR | A state word (red, dark, dead, bright, glowing, burst) is spoken and no `tint`, `lamp` or `door` act overlaps it (-0.3 to +0.6 s). | Add `{act:'tint', mat:'clock_glow', color:[1,0.1,0.08], at:'w:red'}` so the object itself changes. |
| `state_screen_only` | WARN | Only a full-frame `wash` or `flash` marks the change. A pink frame over a white clock does not read as "the clock turned red". | Tint the object; keep the wash as a second layer. |
| `state_no_change_door` | WARN | A door word with no door act nearby. | Fine for "nobody ever opened it"; if the door opens now, add `{act:'door'}`. |

## Acting and reveals (review findings, enforced by the authoring checklist)

- A pointing gesture must aim at its target: `{act:'reach', who, side:'R', target:'clock', at:'w:pointed'}` takes a landmark id and raises the arm toward it. The fixed `arm ... 'point'` pose sticks out sideways and points at nothing.
- A comparison reveal ("he wore my hoodie", "he had my face") needs both parties in one frame for at least 1 s, then a reaction shot of the witness within 1 s.
- Hold a pose no longer than 1.5 s without a visible change (expression, gesture, camera move). Two identical adjacent seconds in a contact sheet are a defect.
- A cliffhanger's picture must be on screen for the last 1.5 s: the new threat doing something, not a warning about something already seen.
- Captions must not sit on the named subject. Move the caption lane, not the subject.
