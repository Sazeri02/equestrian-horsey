#!/usr/bin/env bash
set -euo pipefail
# Produce the angular height data from the actual Three.js geometry.
build="$(mktemp -d)"
npx --no-install tsx tools/crest.ts "$build"
g++ -std=c++17 -O3 -fopenmp tools/relief.cpp -l:libwebp.so.7 -o "$build/relief"
mkdir -p public/relief
export OMP_NUM_THREADS=${OMP_NUM_THREADS:-2}
for i in 0 2 6; do
 echo "Tracing terrain $i"
 "$build/relief" "$i" "$build/$i.bin" "public/relief/$i.webp"
done
