#!/bin/sh
# Look-dev contact sheet: every set and mood with two kids, wide row over full row. Usage: sh tools/lookdev.sh <label> [w h]
# Output: ../work/lookdev/<label>.png (or $LOOKDEV_OUT). Compare sheets before and after any lighting, sky or grade change.
set -e; cd "$(dirname "$0")/.."; L=${1:-now}; W=${2:-540}; H=${3:-960}; O=${LOOKDEV_OUT:-/projects/sandbox/work/lookdev}; D=$O/story
[ -f $D/timeline.json ] || { node tests/fixtures/lookdev/gen.mjs $D && node tools/build_story.mjs $D --skip-plan --skip-state --skip-script --skip-literal >/dev/null || true; }
rm -rf $O/$L; node tools/stills.mjs $D $O/$L/a $W $H 15 90 160 230 300 372 448 >/dev/null; node tools/stills.mjs $D $O/$L/b $W $H 55 130 195 265 335 410 490 >/dev/null
ffmpeg -y -loglevel error -pattern_type glob -i "$O/$L/a/f*.png" -pattern_type glob -i "$O/$L/b/f*.png" -filter_complex "[0]scale=300:-1,tile=7x1[a];[1]scale=300:-1,tile=7x1[b];[a][b]vstack" $O/$L.png; echo $O/$L.png
