#!/bin/bash
# fetch_itch.sh <user> <slug> <outdir>  -- downloads ALL free uploads of an itch.io page (free/pay-what-you-want, no login)
set -e; U=$1; S=$2; O=$3; B=https://$U.itch.io/$S; J=$(mktemp); mkdir -p "$O"
curl -sL -c $J "$B" -o $J.p; CS=$(grep -oE 'name="csrf_token" value="[^"]+"' $J.p | head -1 | sed 's/.*value="//;s/"//')
DU=$(curl -s -b $J -c $J -X POST -d "csrf_token=$CS" $B/download_url | python3 -c "import sys,json;print(json.load(sys.stdin)['url'])")
curl -sL -b $J "$DU" -o $J.d; CS2=$(grep -oE 'name="csrf_token" value="[^"]+"' $J.d | head -1 | sed 's/.*value="//;s/"//')
for id in $(grep -oE 'data-upload_id="[0-9]+"' $J.d | grep -oE '[0-9]+'); do
  nm=$(grep -A3 "data-upload_id=\"$id\"" $J.d | grep -oE 'title="[^"]+\.(zip|rar|7z)"' | head -1 | sed 's/title="//;s/"//')
  L=$(curl -s -b $J -X POST -d "csrf_token=$CS2" "$B/file/$id?source=view_game&as_props=1" | python3 -c "import sys,json;print(json.load(sys.stdin)['url'])")
  curl -sL -o "$O/${nm:-$id.zip}" "$L"; echo "got $O/${nm:-$id.zip}"
done
