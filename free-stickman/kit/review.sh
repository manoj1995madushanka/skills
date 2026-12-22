#!/bin/bash
# Frame sheet + loudness/peak check of an encoded film. Usage: review.sh FILM.mp4 OUT_DIR [step_seconds]
set -e
F="$1"; O="$2"; STEP="${3:-2.7}"; mkdir -p "$O/frames"; rm -f "$O"/frames/*.png
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$F")
i=0; t=0.8
while (( $(echo "$t < $DUR" | bc -l) )); do ffmpeg -v error -y -ss "$t" -i "$F" -frames:v 1 -vf scale=640:-1 "$O/frames/$(printf %03d $i).png"; i=$((i+1)); t=$(echo "$t + $STEP" | bc -l); done
ffmpeg -v error -y -pattern_type glob -i "$O/frames/*.png" -vf "tile=4x$(( (i+3)/4 ))" -frames:v 1 "$O/sheet.png"
echo "frames=$i duration=$DUR sheet=$O/sheet.png"
ffmpeg -hide_banner -i "$F" -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E " I:| LRA:|Peak:"
