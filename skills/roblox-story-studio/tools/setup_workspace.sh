#!/bin/sh
# Create a story workspace: the v3.8 engine + this studio's checks and lessons, with a working headless browser.
#   setup_workspace.sh <workspace dir> [path to roblox-shorts template/]
# Engine lookup: arg 2, $ROBLOX_SHORTS_TEMPLATE, or a roblox-shorts*/template folder under the current dir or its parent.
# The engine is NOT redistributed here (its face pack and models have their own licences): install the roblox-shorts skill first.
set -e
STUDIO="$(cd "$(dirname "$0")/.." && pwd)"
WS="$1"; [ -n "$WS" ] || { echo "usage: setup_workspace.sh <workspace dir> [engine template dir]"; exit 2; }
ENGINE="${2:-$ROBLOX_SHORTS_TEMPLATE}"
if [ -z "$ENGINE" ]; then
  for d in ./roblox-shorts*/roblox-shorts/template ./*/roblox-shorts*/roblox-shorts/template ../*/roblox-shorts*/roblox-shorts/template ./roblox-shorts*/template; do
    [ -f "$d/render.mjs" ] && ENGINE="$d" && break
  done
fi
[ -f "$ENGINE/render.mjs" ] || { echo "FAIL engine not found. Pass the path to roblox-shorts/template (it contains render.mjs)."; exit 1; }
mkdir -p "$WS"; WS="$(cd "$WS" && pwd)"
[ -f "$WS/render.mjs" ] || cp -r "$ENGINE"/. "$WS"/          # never overwrite the person's files
mkdir -p "$WS/studio"; cp -r "$STUDIO/tools" "$STUDIO/data" "$WS/studio/"
[ -f "$WS/studio/lessons.md" ] || cp "$STUDIO/template/lessons.md" "$WS/studio/lessons.md"
cd "$WS"

# 1. a writable HOME (the engine writes ~/.faceless-kit)
ENVF="$WS/studio.env"; : > "$ENVF"
if ! mkdir -p "$HOME/.faceless-kit" 2>/dev/null; then
  mkdir -p "$WS/.home"; echo "export HOME='$WS/.home'" >> "$ENVF"; export HOME="$WS/.home"
fi
# 2. packages
[ -d node_modules/puppeteer ] || npm install --no-audit --no-fund >/dev/null 2>&1
# 3. a browser that starts (root and containers need --no-sandbox; a crash reporter flag avoids crashpad errors)
launches() { node -e "import('puppeteer').then(async({default:p})=>{const b=await p.launch({headless:true});await b.close()}).catch(()=>process.exit(1))" 2>/dev/null; }
[ -n "$PUPPETEER_EXECUTABLE_PATH" ] && echo "export PUPPETEER_EXECUTABLE_PATH='$PUPPETEER_EXECUTABLE_PATH'" >> "$ENVF"
if ! launches; then
  echo "browser does not start as is: installing chrome-headless-shell and a no-sandbox wrapper"
  npx --yes puppeteer browsers install chrome-headless-shell >/dev/null 2>&1 || true
  BIN="$(find "$HOME/.cache/puppeteer" "$WS/.cache" -name chrome-headless-shell -type f 2>/dev/null | head -1)"
  [ -n "$BIN" ] || BIN="$(find / -name headless_shell -type f 2>/dev/null | head -1)"   # e.g. Remotion's copy
  [ -n "$BIN" ] || { echo "FAIL no headless browser found. Install one: npx puppeteer browsers install chrome-headless-shell"; exit 1; }
  printf '#!/bin/sh\nexec "%s" --no-sandbox --disable-crash-reporter --disable-breakpad "$@"\n' "$BIN" > "$WS/chrome-wrap.sh"; chmod +x "$WS/chrome-wrap.sh"
  echo "export PUPPETEER_EXECUTABLE_PATH='$WS/chrome-wrap.sh'" >> "$ENVF"
fi
# taste.mjs and render.mjs look for tools/bin/ffmpeg or ffmpeg on PATH: link the bundled copy when there is none
if ! command -v ffmpeg >/dev/null 2>&1; then
  FFB="$(node -e "import('ffmpeg-static').then(m=>console.log(m.default))" 2>/dev/null)"
  [ -n "$FFB" ] && mkdir -p tools/bin && ln -sf "$FFB" tools/bin/ffmpeg
fi
# shellcheck disable=SC1090
. "$ENVF"
python3 "$STUDIO/tools/patch_engine.py" "$WS" || echo "WARN engine patch not applied: camera drift and tilt stay on"
node setup.mjs | tail -6
echo "Workspace ready: $WS"
echo "Before any render command run:  . $ENVF"
