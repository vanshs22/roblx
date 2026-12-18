#!/bin/bash
# Render on a Vast RTX 3060 with HTTPS only (no ssh): the box clones the repo branch from GitHub, renders, and returns the mp4 through the container log.
#   usage: relay_render.sh <story dir relative to repo> <name> [Q=8]     (push your branch first: the box renders what is on GitHub)
# Safety: price cap MAX_DPH (0.15 $/h), watchdog MAX_MIN (40), exit trap deletes the instance, prints INSTANCES_LEFT. Key: proxy-injected or $VAST_KEY.
set -u
STORY=${1:?}; NAME=${2:?}; Q=${3:-8}; BRANCH=${BRANCH:-$(git rev-parse --abbrev-ref HEAD)}; KEY=${VAST_KEY:-proxy-injected}; API=https://console.vast.ai/api/v0
MAX_DPH=${MAX_DPH:-0.15}; MAX_MIN=${MAX_MIN:-40}; OUT=${OUT:-$PWD/relay_out}; mkdir -p "$OUT"; ID=""; T0=$(date +%s)
A() { curl -s -m 60 -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" "$@"; }
trap '[ -n "$ID" ] && echo "[cleanup] deleting $ID: $(A -X DELETE $API/instances/$ID/ | head -c 80)"; sleep 3; echo "INSTANCES_LEFT=$(A $API/instances/ | python3 -c "import sys,json;print(len(json.load(sys.stdin).get(\"instances\",[])))")"' EXIT
OFFER=$(A -X POST -d "{\"verified\":{\"eq\":true},\"rentable\":{\"eq\":true},\"rented\":{\"eq\":false},\"gpu_name\":{\"eq\":\"RTX 3060\"},\"num_gpus\":{\"eq\":1},\"type\":\"on-demand\",\"dph_total\":{\"lte\":$MAX_DPH},\"cpu_cores_effective\":{\"gte\":6},\"cpu_ram\":{\"gte\":15000},\"disk_space\":{\"gte\":50},\"inet_down\":{\"gte\":300},\"reliability2\":{\"gte\":0.97},\"order\":[[\"dph_total\",\"asc\"]],\"limit\":5}" $API/bundles/ | python3 -c "
import sys,json
o=[x for x in json.load(sys.stdin).get('offers',[]) if not str(x.get('geolocation','')).endswith(('CN','KR'))]
print(' '.join(str(x['id']) for x in o))")
[ -z "$OFFER" ] && { echo "no offer under \$$MAX_DPH/h"; exit 2; }
ONS="export STORY=$STORY NAME=$NAME Q=$Q BRANCH=$BRANCH FRAMES=${FRAMES:-} FPS=${FPS:-12}; curl -fsSL https://raw.githubusercontent.com/vanshs22/roblx/$BRANCH/skills/roblox-story-studio/tools/gpu/${JOB_SCRIPT:-instance_job.sh} | bash"
BODY=$(python3 -c "import json,sys;print(json.dumps({'client_id':'me','image':'nvidia/cuda:12.4.1-devel-ubuntu22.04','disk':40,'label':'claude-render-'+sys.argv[2],'runtype':'ssh','onstart':sys.argv[1],'env':{'NVIDIA_DRIVER_CAPABILITIES':'all'}}))" "$ONS" "$T0")
ID=""; for O in $OFFER; do R=$(A -X PUT -d "$BODY" $API/asks/$O/); ID=$(echo "$R" | python3 -c "import sys,json;print(json.load(sys.stdin).get('new_contract',''))" 2>/dev/null); [ -n "$ID" ] && { echo "[created] $ID offer $O"; break; }; echo "offer $O failed: $(echo $R | head -c 150)"; done; [ -z "$ID" ] && { echo create failed; exit 3; }
python3 - "$ID" "$OUT" "$NAME" "$MAX_MIN" "$KEY" <<'PY'
import sys,re,json,time,base64,hashlib,subprocess
ID,OUT,NAME,MAXM,KEY=sys.argv[1:6]; API="https://console.vast.ai/api/v0"; t0=time.time(); lines={}; end=None; last_job=""
def curl(*a): return subprocess.run(["curl","-s","-m","90",*a],capture_output=True,text=True).stdout
while time.time()-t0 < int(MAXM)*60:
    time.sleep(20)
    r=curl("-X","PUT","-H",f"Authorization: Bearer {KEY}","-H","Content-Type: application/json","-d",'{"tail":"20000"}',f"{API}/instances/request_logs/{ID}/")
    try: url=json.loads(r)["result_url"]
    except Exception: continue
    time.sleep(6); txt=curl(url)
    for l in txt.splitlines():
        m=re.match(r"R(\d{7}) (\S+)$",l)
        if m: lines[int(m.group(1))]=m.group(2)
        m=re.match(r"RELAY_END (\w+) (\d+)",l)
        if m: end=(m.group(1),int(m.group(2)))
        if l.startswith("JOB ") and l!=last_job: last_job=l; print(l,flush=True)
    if end and all(i in lines for i in range(1,end[1]+1)):
        d=base64.b64decode("".join(lines[i] for i in range(1,end[1]+1)))
        ok=hashlib.sha256(d).hexdigest()[:16]==end[0]; open(f"{OUT}/{NAME}.mp4","wb").write(d); print("DONE bytes",len(d),"sha_ok",ok,flush=True); break
else: print("TIMEOUT: no complete film",flush=True)
PY
