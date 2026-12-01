#!/bin/sh
# Motion strip: 5 frames a second of a window of the video as one picture, to judge animation, poofs, walks and cuts.
#   strip.sh <video.mp4> <start seconds> <length seconds> <out.jpg>
HERE="$(cd "$(dirname "$0")" && pwd)"
F="${FFMPEG:-$(command -v ffmpeg)}"; [ -n "$F" ] || F="$HERE/../../tools/bin/ffmpeg"
[ -x "$F" ] || { echo "no ffmpeg: set FFMPEG or run setup_workspace.sh"; exit 1; }
"$F" -loglevel error -y -ss "$2" -t "$3" -i "$1" -vf "fps=5,scale=170:-2,tile=8x2" -frames:v 1 "$4" && echo "wrote $4"
