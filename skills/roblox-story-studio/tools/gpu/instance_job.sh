#!/bin/bash
# Runs ON the Vast box (started by relay_render.sh). HTTPS only: clone from GitHub, render, then stream the mp4 back through the container
# log as numbered base64 lines in bursts (the log API returns only the last 20000 lines of <=500 chars). Env: STORY NAME Q BRANCH.
exec 2>&1; set -x
J() { echo "JOB $(date +%T) $*"; }
bash <(curl -fsSL https://raw.githubusercontent.com/vanshs22/roblx/$BRANCH/skills/roblox-story-studio/tools/gpu/onstart_render.sh) ; J setup_done
git clone -q --depth 1 -b "$BRANCH" https://github.com/vanshs22/roblx /root/roblx && cd /root/roblx/engine && npm ci --silent 2>&1 | tail -1
python3 tools/make_chars.py 2>&1 | tail -1; node tools/fetch_assets.mjs 2>&1 | tail -1
export PUPPETEER_EXECUTABLE_PATH=/root/chrome/chrome/linux-159.0.8154.59/chrome-linux64/chrome PYTHON=python3 FFMPEG=ffmpeg
D=../$STORY; S=$(date +%s); J "render q=$Q start $(nvidia-smi --query-gpu=name --format=csv,noheader)"
GL_BACKEND=gpu node tools/render_film.mjs $D --workers 4 --tel 10 --q $Q > /root/render.log 2>&1; J "render rc=$? secs=$(( $(date +%s)-S ))"; tail -2 /root/render.log | cut -c1-200
node tools/audio.mjs $D 2>&1 | tail -1; node tools/encode.mjs $D $NAME 2>&1 | grep -v CONSOLE | tail -12 | cut -c1-300
F=$D/output/$NAME.mp4; [ -f "$F" ] || { J NO_OUTPUT; sleep 3000; exit 1; }
J "send $(stat -c %s $F) bytes"; base64 -w 400 $F | awk '{printf "R%07d %s\n", NR, $0}' > /root/out.b64; N=$(wc -l < /root/out.b64); SHA=$(sha256sum $F | cut -c1-16)
for ((a=1; a<=N; a+=15000)); do sed -n "${a},$((a+14999))p" /root/out.b64; echo "JOB burst from $a of $N"; sleep 60; done
echo "RELAY_END $SHA $N"; sleep 3000
