#!/bin/bash
# Exact test commands (needs numpy + pillow; ffmpeg path in RBX_FFMPEG for the audio tests; Blender for the *.py under tests/blender)
set -e; cd "$(dirname "$0")/.."; PY=${PY:-python3}
for t in tests/pipeline/test_story_screenplay.py tests/pipeline/test_perform_bake.py tests/pipeline/test_cine_continuity.py tests/pipeline/test_storyboard_gate.py tests/pipeline/test_audio_subs_qa.py tests/pipeline/test_skills_v2.py tests/pipeline/test_audit_refs.py tests/blender/test_skills.py; do echo "=== $t"; (cd $(dirname $t) && $PY $(basename $t) | grep -E "FAIL|RESULT"); done
[ -n "$BLENDER" ] && for t in tests/blender/test_motion_footplant.py; do echo "=== $t (Blender)"; $BLENDER -b -P $t 2>&1 | grep -E "FAIL|RESULT|PASS"; done || echo "(set BLENDER=/path/to/blender to run the Blender tests)"
