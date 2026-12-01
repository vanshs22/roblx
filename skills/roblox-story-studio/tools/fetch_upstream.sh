#!/bin/sh
# Pull the upstream skills this studio leans on into ./upstream (read-only reference, not committed).
#   fetch_upstream.sh [dir]     default: <studio>/upstream
set -e
D="${1:-$(cd "$(dirname "$0")/.." && pwd)/upstream}"; mkdir -p "$D"; cd "$D"
get() { [ -d "$2" ] && { git -C "$2" pull -q --ff-only 2>/dev/null || true; return; }; git clone -q --depth 1 "$1" "$2"; }
get https://github.com/cloudai-x/threejs-skills.git threejs-skills                 # 13 three.js skills (MIT)
get https://github.com/social-media-skills/remotion-shorts-skill.git remotion-shorts-skill   # kinetic-text shorts skill
get https://github.com/Lsous456/remotion-chinese-psychology-video-skill.git remotion-psychology-skill   # cue timing, synced SFX, legibility checks
if [ ! -d remotion ]; then
  git clone -q --depth 1 --filter=blob:none --sparse https://github.com/remotion-dev/remotion.git remotion
  git -C remotion sparse-checkout set packages/skills
fi
if [ ! -d three.js ]; then
  git clone -q --depth 1 --filter=blob:none --sparse https://github.com/mrdoob/three.js.git three.js
  git -C three.js sparse-checkout set docs/manual/en
fi
echo "upstream ready in $D"; ls "$D"
