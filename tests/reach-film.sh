#!/usr/bin/env bash
set -eu
old=${1:-../reach099}
new=${2:-../reach910}
for folder in "$old"/{3,0} "$new"/{3,0}; do
  test -f "$folder"/069.jpg
done
ffmpeg -y -v error -framerate 30 -i "$old/3/%03d.jpg" -framerate 30 -i "$new/3/%03d.jpg" -framerate 30 -i "$old/0/%03d.jpg" -framerate 30 -i "$new/0/%03d.jpg" -filter_complex '[0:v][1:v]hstack[a];[2:v][3:v]hstack[b];[a][b]vstack' -c:v libx264 -g 8 -crf 16 -pix_fmt yuv420p -movflags +faststart "$new/reach.mp4"
ffmpeg -y -v error -i "$new/reach.mp4" -vf 'select=eq(n\,28)' -frames:v 1 -q:v 2 "$new/reach.jpg"
ffprobe -v error -show_entries stream=width,height,nb_frames,r_frame_rate,duration "$new/reach.mp4"
