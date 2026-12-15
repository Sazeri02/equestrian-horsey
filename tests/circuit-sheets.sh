#!/usr/bin/env bash
# Build comparison sheets from tests/circuit.mjs and tests/elbow-views.mjs.
set -eu
small=${1:-../performance}
rich=${2:-../cinematic}
close=${3:-../foreleg}
out=${4:-evidence/circuit}
mkdir -p "$out"
style=(-background '#111a27' -fill '#f5f0e5' -font DejaVu-Sans -pointsize 16 -quality 88)
cities=(Athens Aachen Calgary Dublin Rome Paris Monaco Doha Geneva London)
horses=('Selene · Dapple grey' 'Mistral · Buckskin' 'Vesper · Seal brown' 'Thalia · Dark bay' 'Orion · Black' 'Sienna · Chestnut')
footing=()
portraits=()
for i in "${!cities[@]}"; do
 stem=$i-$(((i+3)%6))
 grass=$small
 sand=$rich
 if ((i>=5)); then grass=$rich; sand=$small; fi
 footing+=(-label "${cities[i]}   /   Grass" "$grass/$stem-99.jpg" -label "${cities[i]}   /   Sand" "$sand/$stem-99.jpg")
 if ((i<6)); then portraits+=(-label "${horses[i]}" "$rich/$stem-5.jpg"); fi
done
montage "${style[@]}" "${portraits[@]}" -geometry 704x396+4+5 -tile 2x3 "$out/horses.jpg"
montage "${style[@]}" "${footing[@]}" -geometry 512x288+4+5 -tile 2x10 "$out/footing.jpg"
montage "${style[@]}" "$small"/*-99.jpg -geometry 672x378+2+2 -tile 2x5 "$out/venues.jpg"
montage "${style[@]}" "$small"/0-3-{98,97}.jpg -geometry 960x540+0+2 -tile 1x2 -quality 91 "$out/athens.jpg"
frames=()
for mode in cinematic balanced performance; do
 for tick in 860 868 874 889; do
  frames+=(-label "${mode^}   /   Tick $tick" "$close/$mode-deep-$tick-9.jpg")
 done
done
montage "${style[@]}" "${frames[@]}" -geometry 440x248+3+4 -tile 4x3 "$out/reach.jpg"
