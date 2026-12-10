# roblx: story video studio

`skills/roblox-story-studio/` is the skill for making short animated story videos (script, direction, storyboard frames, render). Read its `SKILL.md` before any story work.
Setup once: `sh skills/roblox-story-studio/tools/bootstrap.sh`, then in every shell `. .tools/env.sh`. Self-test: `node engine/tests/run.mjs`.

# Which model does which job

The main chat runs on Sonnet (set it once with `/model sonnet`). It does the building: writing and editing code and stories.

- Searching, reading files, running tests, builds and simple mechanical edits go to `scout` (Haiku).
- A bug that is still there after one attempt, or a risky change to the engine's camera, critics or compiler, goes to `fixer` (Opus).
- Planning a big feature, or reviewing a story plan, the skill, or the engine before it ships, goes to `planner` (Opus, read-only).
- Independent story review: `script-critic` (narration only), `frame-critic` (storyboard sheets), `story-viewer` (cold viewer personas, Haiku). A story is made by `story-director`.

Rules:
- Small, clear tasks stay in the main chat. Do not call `planner` or `fixer` for them.
- Use `scout` whenever a job is mostly searching, reading or running something.
- Never move the main chat to a bigger model yourself. If a task is too hard, hand that part to `fixer` or `planner`.
- A critic agent gets the file paths and nothing else. Never paste your own opinion into its prompt.
- A defect that appears in two stories is a skill or engine defect: patch `skills/` or `engine/`, add a critic check if it can be measured, then re-run.
