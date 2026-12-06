# Continue here
Branch `continue-here` = full working folder (engine, skills, docs, examples, reports) exactly as the session ended. Read `docs/STATUS-HANDOFF.md` for what is left.
Not included (git-ignored, too big, re-creatable): `examples/*/frames/` (rendered PNGs) and `critique/preview/`. Re-render with `engine/tools/render_film.mjs`.
Env for engine commands: PUPPETEER_EXECUTABLE_PATH (a chrome wrapper), FFMPEG, PYTHON. Run from `engine/`.
