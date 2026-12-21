#!/usr/bin/env bash
set -euo pipefail
# libwebp7 on Linux. The baker writes rows in conventional image order.
build="$(mktemp -d)"
g++ -std=c++17 -O3 -fopenmp tools/clouds.cpp -l:libwebp.so.7 -o "$build/clouds"
mkdir -p public/sky
export OMP_NUM_THREADS=${OMP_NUM_THREADS:-2}
# Geneva has a solid ceiling. Slots 10 and 11 are dressage and night Athens.
for i in 0 1 2 3 4 5 6 7 9 10 11; do
 echo "Baking hemisphere $i"
 "$build/clouds" "$i" 3584 "public/sky/$i.webp"
done
