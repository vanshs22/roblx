#!/bin/sh
# Start a render safely: clear a stale lock, load the environment, log to out/.
#   render.sh <workspace> [render.mjs args, default: video]    e.g. render.sh ws video --res 720
WS="$1"; shift; [ -n "$WS" ] && [ -f "$WS/render.mjs" ] || { echo "usage: render.sh <workspace> [args]"; exit 2; }
cd "$WS" || exit 1; [ -f studio.env ] && . ./studio.env
LOCK="$HOME/.faceless-kit/render.lock"
if [ -f "$LOCK" ] && ! pgrep -x node >/dev/null 2>&1; then echo "removing stale lock: $(cat "$LOCK")"; rm -f "$LOCK"; fi
pgrep -x node >/dev/null 2>&1 && { echo "a node process is running: not starting a second render"; exit 1; }
mkdir -p out; [ $# -gt 0 ] || set -- video
LOG="out/render-$(date +%H%M%S).log"; echo "log: $LOG"
node render.mjs "$@" > "$LOG" 2>&1; echo "exit $?" >> "$LOG"; tail -2 "$LOG"
