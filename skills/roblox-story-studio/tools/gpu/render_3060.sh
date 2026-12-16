#!/bin/bash
# Render ONE story on a throwaway Vast.ai RTX 3060, pull the film back, ALWAYS delete the instance.
#   usage: render_3060.sh <story dir relative to repo root> <output name> [Q]        e.g. skills/roblox-story-studio/examples/v11-benchmark bench 4
# Needs: VAST_KEY (any value when the sandbox proxy injects the real key; the script never prints it), ssh/scp, curl, python3.
# Safety (money): label claude-render-<epoch>; deletes ONLY the instance this run created; refuses offers above MAX_DPH (default 0.15 $/h);
# a watchdog deletes the box after MAX_MIN minutes (default 90) whatever the render is doing; exit trap deletes on every path; the
# last step lists instances and prints INSTANCES_LEFT=<n>. No secret is stored in this file; the ssh key is generated per run and removed.
set -u
STORY=${1:?story dir}; NAME=${2:?output name}; Q=${3:-4}
KEY=${VAST_KEY:-proxy-injected}; API=https://console.vast.ai/api/v0; MAX_DPH=${MAX_DPH:-0.15}; MAX_MIN=${MAX_MIN:-90}
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=${ROOT:-$(cd "$HERE/../../../.." && pwd)}; ONSTART=${ONSTART:-$HERE/onstart_render.sh}
W=${WORK:-$(mktemp -d)}; OUT=${OUT:-$W/out}; mkdir -p "$OUT"; LABEL="claude-render-$(date +%s)"; ID=""; WD=""
A() { curl -s -m 60 -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" "$@"; }
cleanup() {
  [ -n "$WD" ] && kill "$WD" 2>/dev/null
  if [ -n "$ID" ]; then echo "[cleanup] deleting $ID: $(A -X DELETE $API/instances/$ID/ | head -c 120)"; ID=""; fi
  sleep 3; echo "INSTANCES_LEFT=$(A $API/instances/ | python3 -c 'import sys,json;print(len(json.load(sys.stdin).get("instances",[])))')"
  rm -f "$W/k" "$W/k.pub"
}
trap cleanup EXIT
ssh-keygen -q -t ed25519 -N '' -f "$W/k" -C claude-render
OFFER=$(A -X POST -d "{\"verified\":{\"eq\":true},\"rentable\":{\"eq\":true},\"rented\":{\"eq\":false},\"gpu_name\":{\"eq\":\"RTX 3060\"},\"num_gpus\":{\"eq\":1},\"type\":\"on-demand\",\"dph_total\":{\"lte\":$MAX_DPH},\"cpu_cores_effective\":{\"gte\":6},\"cpu_ram\":{\"gte\":15000},\"disk_space\":{\"gte\":50},\"inet_down\":{\"gte\":300},\"reliability2\":{\"gte\":0.97},\"order\":[[\"dph_total\",\"asc\"]],\"limit\":5}" $API/bundles/ | python3 -c "
import sys,json
o=[x for x in json.load(sys.stdin).get('offers',[]) if not str(x.get('geolocation','')).endswith(('CN','KR'))]
print(f\"{o[0]['id']} {o[0]['dph_total']:.3f}\" if o else '')")
[ -z "$OFFER" ] && { echo "no offer under \$$MAX_DPH/h"; exit 2; }
set -- $OFFER; OID=$1; echo "[offer] $OID at \$$2/h (cap \$$MAX_DPH)"
[ "${DRY:-0}" = 1 ] && { echo "dry run, nothing rented"; exit 0; }
BODY=$(python3 - "$LABEL" "$ONSTART" <<'EOF'
import json,sys
print(json.dumps({"client_id":"me","image":"nvidia/cuda:12.4.1-devel-ubuntu22.04","disk":40,"label":sys.argv[1],"runtype":"ssh","onstart":open(sys.argv[2]).read(),"env":{"NVIDIA_DRIVER_CAPABILITIES":"all"}}))
EOF
)
RESP=$(A -X PUT -d "$BODY" $API/asks/$OID/); ID=$(echo "$RESP" | python3 -c "import sys,json;print(json.load(sys.stdin).get('new_contract',''))" 2>/dev/null)
[ -z "$ID" ] && { echo "create failed: $(echo "$RESP" | head -c 300)"; exit 3; }
echo "[created] $ID label=$LABEL"
( sleep $((MAX_MIN * 60)); echo "[watchdog] $MAX_MIN min reached, deleting $ID"; A -X DELETE $API/instances/$ID/ >/dev/null ) & WD=$!
A -X POST -d "{\"ssh_key\":\"$(cat "$W/k.pub")\"}" $API/instances/$ID/ssh/ >/dev/null
HOST=""; PORT=""; for n in $(seq 1 60); do sleep 10
  read -r ST HOST PORT <<< "$(A $API/instances/$ID/ | python3 -c "
import sys,json
d=json.load(sys.stdin); i=d.get('instances',d); i=i[0] if isinstance(i,list) else i
print(i.get('actual_status'), i.get('ssh_host'), i.get('ssh_port'))" 2>/dev/null)"
  [ "$ST" = running ] && [ -n "$HOST" ] && break; done
[ "$ST" = running ] || { echo "never ran ($ST)"; exit 4; }; echo "[running] $HOST:$PORT"
O="-i $W/k -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ConnectTimeout=20 -o ServerAliveInterval=30"   # throwaway box, fresh host:port each run
SSH() { ssh $O -p $PORT root@$HOST "$@" 2>&1 | grep -v -E "Have fun|Welcome|Warning"; }
[ "${SSH_TEST:-0}" = 1 ] && { for n in $(seq 1 30); do R=$(SSH "echo SSH_OK; nvidia-smi --query-gpu=name --format=csv,noheader"); echo "$R" | grep -q SSH_OK && break; sleep 10; done; echo "$R"; exit 0; }
for n in $(seq 1 90); do SSH 'test -f /root/setup_done && echo READY_OK' | grep -q READY_OK && break; sleep 10; done
SSH 'test -f /root/setup_done && echo READY_OK' | grep -q READY_OK || { echo "setup never finished"; exit 5; }
echo "[ready] $(SSH 'nvidia-smi --query-gpu=name,driver_version --format=csv,noheader')"
cd "$ROOT" && tar czf "$W/pkg.tgz" --exclude=engine/node_modules --exclude='*/frames' --exclude='*/output' --exclude=engine/tests/out --exclude=.claude --exclude=reference-videos --exclude=.git engine skills/roblox-story-studio/data skills/roblox-story-studio/tools "$STORY" || exit 6
scp $O -P $PORT "$W/pkg.tgz" root@$HOST:/tmp/ 2>&1 | grep -v -E "Have fun|Welcome|Warning"
SSH "mkdir -p /root/roblx && cd /root/roblx && tar xzf /tmp/pkg.tgz && cd engine && npm ci --silent 2>&1 | tail -1; export PUPPETEER_EXECUTABLE_PATH=/root/chrome/chrome/linux-159.0.8154.59/chrome-linux64/chrome PYTHON=python3 FFMPEG=ffmpeg; D=../$STORY; rm -rf \$D/frames \$D/output; S=\$(date +%s); GL_BACKEND=gpu node tools/render_film.mjs \$D --workers 4 --tel 10 --q $Q > /root/render.log 2>&1; echo RENDER_RC=\$?; echo RENDER_s=\$(( \$(date +%s)-S )); tail -2 /root/render.log; node tools/audio.mjs \$D 2>&1 | tail -1; node tools/encode.mjs \$D $NAME 2>&1 | tail -3; ls -la \$D/output/"
scp $O -P $PORT root@$HOST:/root/roblx/$STORY/output/$NAME.mp4 "$OUT/$NAME.mp4" 2>&1 | grep -v -E "Have fun|Welcome|Warning"
ls -la "$OUT" | awk '/mp4/{print "[pulled] " $5 " " $9}'; echo "OUT=$OUT"
