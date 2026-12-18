#!/bin/bash
# Runs ON the Vast box: Blender Cycles GPU render of a scene, frames -> mp4 returned through the container log (same protocol as instance_job.sh).
# Env: STORY(scene json path in repo) NAME Q(spp) BRANCH FRAMES(a:b optional) FPS
exec 2>&1; set -x
J() { echo "JOB $(date +%T) $*"; }
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq && apt-get install -y -qq git curl ca-certificates xz-utils unzip ffmpeg python3 python3-pip libxxf86vm1 libxi6 libxrender1 libsm6 libice6 libxkbcommon0 libgl1 libegl1 libxfixes3 libgomp1 >/var/log/apt.log 2>&1; J apt_done
mkdir -p /root/bl && cd /root/bl
for U in https://mirrors.ocf.berkeley.edu/blender/release/Blender5.3/blender-5.3.1-linux-x64.tar.xz https://download.blender.org/release/Blender5.3/blender-5.3.1-linux-x64.tar.xz https://mirror.freedif.org/blender/release/Blender5.3/blender-5.3.1-linux-x64.tar.xz; do curl -fsSL --max-time 400 -o b.tar.xz $U && break; done; [ -s b.tar.xz ] || { J BLENDER_DOWNLOAD_FAILED; sleep 3000; exit 1; }
tar xf b.tar.xz && rm b.tar.xz; BL=$(ls -d /root/bl/blender-*/)blender; J "blender $($BL --version | head -1)"
for i in 1 2 3 4; do rm -rf /root/roblx; timeout 90 git clone -q --depth 1 -b "$BRANCH" https://github.com/vanshs22/roblx /root/roblx && break; J "clone retry $i"; done; cd /root/roblx || { J CLONE_FAILED; sleep 3000; exit 1; }; J clone_done
bash asset_registry/fetch_itch.sh quaternius universal-animation-library /root/ual_dl 2>&1 | tail -2; mkdir -p /root/ual_x assets_cache && for z in /root/ual_dl/*.zip; do unzip -qo "$z" -d /root/ual_x; done; cp -r /root/ual_x/*/Unreal-Godot assets_cache/ual; ls assets_cache/ual | head -3
[ -d engine/assets/chars/faces ] && cp -r engine/assets/chars/faces assets_cache/faces
nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv,noheader | sed 's/^/GPU /'
(while sleep 120; do J "progress frames=$(ls /root/frames 2>/dev/null | grep -c '^f.*png$') gpu_util=$(nvidia-smi --query-gpu=utilization.gpu --format=csv,noheader) $(grep -c CAMERA_CLEARED /root/render.log) "; done &) ; (nvidia-smi --query-gpu=memory.used --format=csv,noheader,nounits -l 3 > /root/vram.log &) ; S=$(date +%s); CYCLES_DEVICE=GPU $BL -b -P renderers/blender/render_scene.py -- $STORY /root/frames CYCLES $Q --frames=${FRAMES:-0:$(python3 -c "import json;print(json.load(open('$STORY'))['meta']['duration_frames'])")} > /root/render.log 2>&1; J "render rc=$? secs=$(( $(date +%s)-S ))"; J "$(grep -m1 RENDER_DEVICE /root/render.log)"; J "$(grep DONE /root/render.log | tail -1)"; J "frame_times $(grep -o "Time: [0-9:.]*" /root/render.log | sed "s/Time: //" | tr "\n" " ")"; J "vram_max_MiB $(sort -n /root/vram.log | tail -1) spp=$Q res=540x960"
F=/root/$NAME.mp4; ffmpeg -nostdin -y -loglevel error -framerate ${FPS:-12} -i /root/frames/f%05d.png -c:v libx264 -crf 16 -pix_fmt yuv420p $F; [ -f "$F" ] || { J NO_OUTPUT; sleep 3000; exit 1; }
J "send $(stat -c %s $F) bytes"; base64 -w 400 $F | awk '{printf "R%07d %s\n", NR, $0}' > /root/out.b64; N=$(wc -l < /root/out.b64); SHA=$(sha256sum $F | cut -c1-16)
for ((a=1; a<=N; a+=3000)); do sed -n "${a},$((a+2999))p" /root/out.b64; echo "JOB burst from $a of $N"; sleep 45; done
for k in 1 2; do echo "RELAY_END $SHA $N"; sleep 60; done; sleep 3000
