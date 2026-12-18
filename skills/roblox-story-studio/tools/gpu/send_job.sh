#!/bin/bash
# Re-send an already rendered /root/$NAME.mp4 through the container log (recovery). Env: NAME
exec 2>&1; F=/root/$NAME.mp4; [ -f "$F" ] || { echo "JOB NO_FILE $F"; sleep 3000; exit 1; }
echo "JOB send $(stat -c %s $F) bytes"; base64 -w 400 $F | awk '{printf "R%07d %s\n", NR, $0}' > /root/out.b64; N=$(wc -l < /root/out.b64); SHA=$(sha256sum $F | cut -c1-16)
for ((a=1; a<=N; a+=3000)); do sed -n "${a},$((a+2999))p" /root/out.b64; echo "JOB burst from $a of $N"; sleep 45; done
for k in 1 2; do echo "RELAY_END $SHA $N"; sleep 60; done; sleep 3000
