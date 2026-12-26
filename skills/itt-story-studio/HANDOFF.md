# Handoff, 2026-12-26 (Phases 1-6 complete, Phase 7 guidance ready)

## What we were doing
Making `itt-story-studio` complete enough that any AI given only this skill + a topic (or script) can produce a high-quality, directed cinematic vertical short.

## Done — Phases 1 through 6
**Phase 1 — Script excellence**
- `SCRIPT_QUALITY.md`: mandatory script lock, 2–3 hooks, want/obstacle/payoff, emotional turns, quality gates, strong vs weak openings.

**Phase 2 — Character design tier**
- `CHARACTER_TIER.md` expanded: handsome/good-looking recipes, layered hair, detailed cloaks, accessories. Higher tier default for mains. Mandatory turnaround + fit gates. Neck locked.

**Phase 3 — Director and camera intelligence**
- Expanded camera grammar is the default. `plan_camera()` and `continuous_or_cut()` force a planning pass.
- Flowing camera moves smoothly toward the subject or what is being talked about. Motion must be smooth. Camera stays still only for deliberate holds.

**Phase 4 — Look development**
- `LOOK_DEVELOPMENT.md` added.
- `materials.json` expanded with contrast, saturation, procedural variation, shadows, depth, foliage, set dressing, and extra lighting presets (haunted, anime fight).
- Look decision required before stills. `look_decision()` helper added.

**Phase 5 — Sound, SFX, voice, captions**
- `SOUND_QUALITY.md` added: score matches beats, precise SFX, silence before twist, voice tone, cinematic captions, human listen required.

**Phase 6 — Full agent / multi-pass quality**
- `CREW_SIGNOFF.md` added: each role signs off with evidence. Production report required (script choices, camera intents, look decision, character tier).
- New acceptance test: `stories/acceptance_full.json` demonstrates strong script, higher character tier, expanded camera, and look decision.

**Phase 7 — Tool enforcement guidance**
- Helpers (`plan_camera`, `continuous_or_cut`, `look_decision`, `production_note`) are ready to be called from `attention.py` / `tell.py`.
- Full wiring and Colab proof require the external engine for testing. Do not rewrite large tool files until the engine is available.
- Fresh engine + patches equality check remains to be verified.

## Camera behavior after these changes
- Camera does not stay still by default.
- Flowing camera is the preference for dialogue, emotion, and reveals: it moves smoothly toward the subject or what is being talked about.
- Hard cuts are used for action/impact so the deed reads clearly.
- All continuous motion must be smooth.
- Camera holds still only when a deliberate hold is needed (emotion peak or frozen moment).

## To continue
Engine is external. Unzip, `npm ci --ignore-scripts` in `render/`, then `tools/make.py`.
Give any AI this skill folder + a topic. It must follow script lock, camera planning pass, look decision, higher character tier, sound rules, and crew sign-off.
Never weaken a check.

Phases 1–6 are fully in the skill. Phase 7 helpers are ready for wiring once the engine is available for testing.
