# Remotion layer (plan option A)

Cards, transitions and caption presets over blockcine's three.js frames. Every frame is a pure function of the frame number
(no Date, no random, no timers, no CSS transitions): the same frame renders to the same PNG hash.

## Files
- `src/Film.jsx`: composition `Film`. Props `{fps, width, height, durationInFrames, frames, cards, transitions, captions:{words, preset}}`.
  `frames` is a folder under the public dir holding the engine's `render_film.mjs` output (`f00000.png`...), or `null` for a flat dark background.
- `src/captions.jsx` + `src/chunk.js`: `Captions({words, preset})`. `words` takes `voice/timing.json` as is, a flat `[{word,start,end}]`
  list or `[{w,t0,t1}]` (seconds). Presets: `punch` (1-3 words, uppercase, key word yellow, stroke), `soft` (one word, lowercase, soft shadow),
  `sketch` (1-3 words, lowercase, key word yellow). Small words (the, a, to, of, in...) ride with the next word; chunks break on punctuation,
  line ends and silences over 0.25 s; each chunk pops in over 3 frames. Captions sit in the band y 1090-1330 of 1920.
- `src/cards.jsx`: `Card({kind: 'title'|'counter'|'calendar'|'document', from, dur, ...})`, enters from depth, exits past the lens with blur.
- `src/transitions.jsx`: `{kind: 'whip'|'dissolve4'|'flash', at: cutFrame, dur?}`.
- `src/lint.js`: `lintCards(cards, fps, cuts)` returns violations: duration outside 1-3 s, title over 5 words, over 3 text lines, overlapping cards,
  a card crossing a cut.
- `examples/demo-props.json`: 12 s of fake word timings, 2 cards, 1 whip.

## Check here (container)
    node --test test/*.test.mjs
    npx remotion still src/index.jsx Film out/f45.png --frame=45 --gl=swangle --props=examples/demo-props.json

Stills work with `--gl=swangle`; full video render fails here (glibc).

## Render (your machine or Colab)
    ./render.sh ../skills/roblox-story-studio/examples/<story> my-props.json out/film.mp4

with `"frames": "frames"` in the props. The script points Remotion's public dir at the story folder and muxes `voice/voice.mp3` if present.
Licence: Remotion is free for individuals and teams up to 3 (see the plan, section 4).
