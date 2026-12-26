# Handoff, 2026-12-26 (Phases 1-3 complete)

## What we were doing
Making `itt-story-studio` complete enough that any AI given only this skill + a topic (or script) can produce a high-quality, directed cinematic vertical short.

## Done — Phases 1, 2, and 3
**Phase 1 — Script excellence**
- `SCRIPT_QUALITY.md` added: mandatory script lock, 2–3 hook options, want/obstacle/payoff, emotional turns, quality gates, strong vs weak openings.
- Supports fighting/anime, movie, sad/relatable, town, haunted/dark, or any tone.
- SKILL.md updated to force script lock before picture table.

**Phase 2 — Character design tier**
- `CHARACTER_TIER.md` expanded: handsome/good-looking recipes for heroes and villains, layered flowing hair, detailed cloaks with embroidery/tassels, intentional accessories, more mouth shapes.
- Higher tier is the default for protagonists and antagonists.
- Mandatory turnaround + fit gates before story stills. Neck locked.

**Phase 3 — Director and camera intelligence**
- Expanded camera grammar is the default decision system.
- `director_rules.py` now has `plan_camera()` and `continuous_or_cut()` for the planning pass.
- SKILL.md forces a camera planning pass on every beat: flowing vs cut, movement choice, and why.
- Rules for continuous movement vs hard cuts and motivated transitions added.
- Helper must be used during story drafting.

Previous: materials, animation notes, production checklist, acceptance test, expanded grammar moves.

## Still required (later phases)
- Phase 4: Look development (contrast, saturation, procedural, shadows, depth, foliage, set richness).
- Phase 5: Elevated sound, SFX, voice, captions.
- Phase 6: Stronger multi-pass agent/crew sign-off.
- Phase 7: Wire helper deeper into tools + Colab proof + character asset implementation.

## To continue
Engine is external. Unzip, `npm ci --ignore-scripts` in `render/`, then `tools/make.py`.
Give any AI this skill folder + a topic. It must follow the script lock, camera planning pass, and higher character tier.
Never weaken a check.

Phases 1–3 are now fully in the skill.
