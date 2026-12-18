#!/bin/bash
# One throwaway Vast.ai instance (label kiro-compare-<epoch>) that renders BOTH engines on the same machine and narration:
#   A) ours:  roblx engine (three.js + headless Chrome, GL_BACKEND=gpu)   -> v10-ember-street
#   B) theirs: Drive skill "blocky-studio (Remotion + three.js, --gl=angle) -> projects/ember-street
# Deletion safety: on exit the script deletes an instance only if (a) it created it in this run, or (b) it was passed in EXISTING and a GET shows its label
# starts with "kiro-compare-". Any other id (a typo, a foreign instance) is never deleted; ids in PROTECTED_IDS are refused outright.
# Inputs outside the repo (set by env, nothing secret is stored here):
#   SEC     dir with vast_key_new (API key) and vast_ed25519(.pub) (ssh key pair)     default /projects/sandbox/.secrets
#   ROOT    this repo checkout                                                         default: two levels above this script's tools/ dir
#   STUDIO  the Drive-skill Remotion project (blocky-studio, NOT in this repo)         default /projects/sandbox/blocky-studio
#   ONSTART the box setup script (onstart3.sh, next to this file)
#   OUT     where ours.mp4 and theirs.mp4 are pulled to (theirs.mp4 is not committed)
set -u
SEC=${SEC:-/projects/sandbox/.secrets}; KEY=$(cat $SEC/vast_key_new); API=https://console.vast.ai/api/v0
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=${ROOT:-$(cd "$HERE/../../../.." && pwd)}; STUDIO=${STUDIO:-/projects/sandbox/blocky-studio}; ONSTART=${ONSTART:-$HERE/onstart3.sh}; OUT=${OUT:-/projects/sandbox/cmp3/out}; mkdir -p $OUT
PROTECTED_IDS="66094035 66096157"
LABEL="kiro-compare-$(date +%s)"; ID=""; MINE=0
for p in $PROTECTED_IDS; do [ "${EXISTING:-}" = "$p" ] && { echo "refusing protected instance $p"; exit 7; }; done
cleanup() {
  [ -n "$ID" ] || return 0
  for p in $PROTECTED_IDS; do [ "$ID" = "$p" ] && { echo "[cleanup] $ID is protected, not touching it"; return 0; }; done
  if [ "$MINE" != 1 ]; then   # a reused id: delete it only when its label proves this script family created it
    local L; L=$(curl -s -H "Authorization: Bearer $KEY" $API/instances/$ID/ | python3 -c "import sys,json; d=json.load(sys.stdin); i=d.get('instances',d); i=i[0] if isinstance(i,list) else i; print(i.get('label') or '')" 2>/dev/null)
    case "$L" in kiro-compare-*) ;; *) echo "[cleanup] instance $ID has label '$L', not kiro-compare-*: NOT deleting it"; return 0;; esac
  fi
  echo "[cleanup] deleting instance $ID: $(curl -s -X DELETE -H "Authorization: Bearer $KEY" $API/instances/$ID/ | head -c 100)"; echo "$ID" > $SEC/last_deleted_id_new3
}
trap cleanup EXIT
if [ -n "${EXISTING:-}" ]; then ID="$EXISTING"; echo "[reuse] $ID (deleted on exit only if labelled kiro-compare-*)"; else
OFFER=$(curl -s -X POST -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" -d '{"verified":{"eq":true},"rentable":{"eq":true},"rented":{"eq":false},"gpu_ram":{"gte":6000},"num_gpus":{"eq":1},"dph_total":{"lte":0.2},"disk_space":{"gte":40},"inet_down":{"gte":300},"reliability2":{"gte":0.97},"type":"on-demand","order":[["dph_total","asc"]],"limit":80}' $API/bundles/ | python3 -c "
import sys,json
d=json.load(sys.stdin)
ok=[o for o in d.get('offers',[]) if any(x in o['gpu_name'] for x in ['RTX 20','RTX 30','RTX 40','Quadro RTX','A4000','A2000']) and not str(o.get('geolocation','')).endswith(('KR','CN','IN')) and o.get('inet_down',0)>=500 and o.get('reliability2',0)>=0.98]
print(ok[0]['id'] if ok else '')")
[ -z "$OFFER" ] && { echo "no offer"; exit 2; }; echo "[offer] $OFFER"
RESP=$(ONSTART=$ONSTART python3 - "$OFFER" "$LABEL" <<'EOF'
import json,os,subprocess,sys
key=open(os.environ.get('SEC','/projects/sandbox/.secrets')+'/vast_key_new').read().strip()
body={"client_id":"me","image":"nvidia/cuda:12.4.1-devel-ubuntu22.04","disk":45,"label":sys.argv[2],"runtype":"ssh","onstart":open(os.environ['ONSTART']).read(),"env":{"NVIDIA_DRIVER_CAPABILITIES":"all"}}
r=subprocess.run(["curl","-s","-X","PUT","-H","Authorization: Bearer "+key,"-H","Content-Type: application/json","-d",json.dumps(body),"https://console.vast.ai/api/v0/asks/"+sys.argv[1]+"/"],capture_output=True,text=True)
print(r.stdout)
EOF
)
ID=$(echo "$RESP" | python3 -c "import sys,json; print(json.load(sys.stdin).get('new_contract',''))" 2>/dev/null)
[ -z "$ID" ] && { echo "create failed: $(echo "$RESP" | head -c 300)"; exit 3; }
MINE=1; echo "$ID" > $SEC/new_instance_id_3; echo "[created] $ID label=$LABEL"
fi
PUB=$(cat $SEC/vast_ed25519.pub); curl -s -X POST -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" -d "{\"ssh_key\":\"$PUB\"}" $API/instances/$ID/ssh/ >/dev/null
for n in $(seq 1 40); do sleep 15; read -r ST HOST PORT <<< "$(curl -s -H "Authorization: Bearer $KEY" $API/instances/$ID/ | python3 -c "import sys,json; d=json.load(sys.stdin); i=d.get('instances',d); i=i[0] if isinstance(i,list) else i; print(i.get('actual_status'), i.get('ssh_host'), i.get('ssh_port'))")"; [ "$ST" = running ] && break; done
[ "$ST" = running ] || { echo "never ran ($ST)"; exit 4; }; echo "[running] $HOST:$PORT"
# StrictHostKeyChecking=no is acceptable only because the box is throwaway and addressed by a fresh Vast host:port each run
O="-i $SEC/vast_ed25519 -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ConnectTimeout=20"
SSH() { ssh $O -p $PORT root@$HOST "$@" 2>&1 | grep -v -E "Have fun|Welcome|Warning"; }
for n in $(seq 1 100); do SSH 'test -f /root/setup_done && command -v node >/dev/null && test -x /root/chrome/chrome/linux-159.0.8154.59/chrome-linux64/chrome && echo READY_OK' | grep -q READY_OK && break; sleep 15; done
SSH 'test -f /root/setup_done && echo READY_OK' | grep -q READY_OK || { echo "setup never finished"; SSH "ls /root; tail -4 /var/log/setup_apt.log"; exit 5; }
echo "[ready] $(SSH 'nvidia-smi --query-gpu=name,driver_version --format=csv,noheader')"; echo "[blender] $(SSH 'blender -v 2>&1 | head -1')"
if [ "${PHASE:-}" = A ]; then echo "READY_ID=$ID"; echo "$ID" > $SEC/phaseA_id; ID=""; exit 0; fi
# ---- upload both engines
cd $ROOT && rm -f /projects/sandbox/pkg.tgz && tar czf /projects/sandbox/pkg.tgz --exclude=engine/node_modules --exclude=engine/out --exclude='*/frames' --exclude=engine/tests/out --exclude='*/output' engine skills/roblox-story-studio/data skills/roblox-story-studio/tools skills/roblox-story-studio/examples/v10-ember-street || exit 6
cd $(dirname $STUDIO) && rm -f blocky.tgz && tar czf blocky.tgz --exclude=$(basename $STUDIO)/node_modules --exclude=$(basename $STUDIO)/out $(basename $STUDIO) || exit 6
scp $O -P $PORT /projects/sandbox/pkg.tgz $(dirname $STUDIO)/blocky.tgz root@$HOST:/tmp/ 2>&1 | grep -v -E "Have fun|Welcome|Warning"
# ---- A) ours
[ "${SKIP_OURS:-0}" = 1 ] || SSH 'cd /root/roblx && tar xzf /tmp/pkg.tgz && cd engine && npm ci --silent 2>&1 | tail -1; export PUPPETEER_EXECUTABLE_PATH=/root/chrome/chrome/linux-159.0.8154.59/chrome-linux64/chrome PYTHON=python3 FFMPEG=ffmpeg; D=../skills/roblox-story-studio/examples/v10-ember-street; rm -rf $D/frames $D/output; S=$(date +%s); GL_BACKEND=gpu node tools/render_film.mjs $D --workers 4 --tel 10 --q 4 > /root/ours.log 2>&1; echo OURS_RC=$?; echo OURS_s=$(( $(date +%s)-S )); tail -2 /root/ours.log; node tools/audio.mjs $D 2>&1 | tail -1; node tools/encode.mjs $D ember 2>&1 | tail -1; ls -la $D/output/'
# ---- B) theirs (Remotion): find a GL mode that gives a real GPU context, then render
SSH 'cd /root && tar xzf /tmp/blocky.tgz && cd blocky-studio && npm install --no-audit --no-fund --loglevel=error 2>&1 | tail -1; ffmpeg -loglevel error -y -i projects/ember-street/audio/ember-street.wav public/audio/ember-street.wav 2>&1 | tail -1; mkdir -p out public/audio; CH=/root/chrome/chrome/linux-159.0.8154.59/chrome-linux64/chrome; WORK=""; for MODE in angle-egl egl vulkan angle swangle; do for BR in "--browser-executable=$CH" ""; do timeout 170 npx remotion still src/index.ts Final out/probe.png --props=projects/ember-street/final.json --frame=100 --gl=$MODE $BR --timeout=120000 > /root/probe_$MODE.log 2>&1; RC=$?; echo "probe gl=$MODE browser=${BR:+full}${BR:-remotion} rc=$RC $(grep -o "GL_RENDERER = [^,]*\|Could not create a WebGL context" /root/probe_$MODE.log | head -1)"; if [ $RC -eq 0 ] && [ -s out/probe.png ]; then WORK="$MODE|$BR"; break 2; fi; done; done; echo "WORKING_MODE=$WORK"; if [ -n "$WORK" ]; then M=${WORK%%|*}; B=${WORK#*|}; S=$(date +%s); npx remotion render src/index.ts Final out/ember-street.mp4 --props=projects/ember-street/final.json --gl=$M $B --crf=16 --concurrency=2 --timeout=180000 > /root/theirs.log 2>&1; echo THEIRS_RC=$?; echo THEIRS_s=$(( $(date +%s)-S )); tail -3 /root/theirs.log | cut -c1-200; fi; ls -la out/'
mkdir -p $OUT
scp $O -P $PORT root@$HOST:/root/roblx/skills/roblox-story-studio/examples/v10-ember-street/output/ember.mp4 $OUT/ours.mp4 2>&1 | grep -v -E "Have fun|Welcome|Warning"
scp $O -P $PORT root@$HOST:/root/blocky-studio/out/ember-street.mp4 $OUT/theirs.mp4 2>&1 | grep -v -E "Have fun|Welcome|Warning"
ls -la $OUT | awk '{print "[pulled] " $5 " " $9}' | grep mp4
