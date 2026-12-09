#!/bin/sh
# One-command setup for a fresh machine or session: node deps, headless Chrome, ffmpeg, CC0 assets, self-test. Safe to re-run.
#   sh skills/roblox-story-studio/tools/bootstrap.sh        then, in every shell:   . .tools/env.sh
# Needs: node 18+, npm, python3 with pip (only if ffmpeg is missing), internet access. Writes only inside this repo (.tools/, engine/node_modules, engine/assets/files).
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$HERE/../../.." && pwd)"; T="$ROOT/.tools"; mkdir -p "$T"
say() { printf '== %s\n' "$*"; }
command -v node >/dev/null || { echo "node 18+ is required (https://nodejs.org)"; exit 1; }
say "engine dependencies"; (cd "$ROOT/engine" && npm i --no-audit --no-fund --loglevel=error)
# ---- Chrome (software WebGL works: about 1 s per 540x960 frame)
CH="${PUPPETEER_EXECUTABLE_PATH:-}"
[ -n "$CH" ] && [ -x "$CH" ] || CH="$(find "$T/chrome" -type f -name chrome-headless-shell 2>/dev/null | head -1)"
if [ -z "$CH" ]; then for c in chromium chromium-browser google-chrome google-chrome-stable; do command -v $c >/dev/null 2>&1 && CH="$(command -v $c)" && break; done; fi
if [ -z "$CH" ]; then say "downloading chrome-headless-shell"; (cd "$ROOT/engine" && npx -y @puppeteer/browsers install chrome-headless-shell@stable --path "$T/chrome" >/dev/null); CH="$(find "$T/chrome" -type f -name chrome-headless-shell | head -1)"; fi
[ -x "$CH" ] || { echo "no Chrome found. Install Chromium or set PUPPETEER_EXECUTABLE_PATH."; exit 1; }
# ---- ffmpeg
if ! command -v ffmpeg >/dev/null 2>&1 && [ ! -x "$T/ffmpeg" ]; then
  say "downloading a static ffmpeg (imageio-ffmpeg wheel)"; D="$(mktemp -d)"; (cd "$D" && python3 -m pip download imageio-ffmpeg --no-deps -d . -q && python3 - <<'PY'
import glob, zipfile, shutil, os
w = glob.glob('imageio_ffmpeg-*.whl')[0]; z = zipfile.ZipFile(w)
n = [x for x in z.namelist() if 'binaries/ffmpeg' in x][0]; open(os.environ.get('OUT', 'ffmpeg'), 'wb').write(z.read(n))
PY
  ) || true; [ -f "$D/ffmpeg" ] && mv "$D/ffmpeg" "$T/ffmpeg" && chmod +x "$T/ffmpeg"
  [ -x "$T/ffmpeg" ] || { echo "ffmpeg missing: install it (apt install ffmpeg / brew install ffmpeg) and re-run"; exit 1; }
fi
cat > "$T/env.sh" <<EOF
export PATH="$T:\$PATH"
export PUPPETEER_EXECUTABLE_PATH="$CH"
EOF
. "$T/env.sh"
say "CC0 skies and textures (Poly Haven)"; (cd "$ROOT/engine" && node tools/fetch_assets.mjs | tail -1)
say "self-test"; (cd "$ROOT/engine" && node tests/run.mjs | tail -3)
ffmpeg -version | head -1; echo "READY. In every new shell run:  . $T/env.sh"
