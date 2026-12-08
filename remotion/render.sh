#!/usr/bin/env bash
# Render the Film composition to MP4 on YOUR machine or Colab (full video render does not work in the build container).
# Usage: ./render.sh <storyDir> <props.json> [out.mp4]
#   storyDir:   a built blockcine story; its frames/ folder holds render_film.mjs output (f00000.png, f00001.png, ...)
#   props.json: Film props; set "frames": "frames" to use storyDir/frames, or null for a flat background
# Colab: apt-get install -y chromium-browser fonts-inter, then npm ci in remotion/ and run this script.
set -euo pipefail
STORY=$(cd "$1" && pwd); PROPS=$(realpath "$2"); OUT=${3:-out/film.mp4}
cd "$(dirname "$0")"
# --public-dir makes storyDir the folder staticFile() reads, so "frames": "frames" resolves to storyDir/frames/fNNNNN.png
npx remotion render src/index.jsx Film "$OUT" --props="$PROPS" --public-dir="$STORY" --codec=h264 --crf=18
# voice: mux the story's narration if there is one (the composition draws picture only)
if [ -f "$STORY/voice/voice.mp3" ]; then ffmpeg -y -loglevel error -i "$OUT" -i "$STORY/voice/voice.mp3" -c:v copy -c:a aac -shortest "${OUT%.mp4}-voice.mp4"; echo "${OUT%.mp4}-voice.mp4"; fi
