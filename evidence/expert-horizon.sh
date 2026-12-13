#!/bin/bash
# Research only. Run in the repository root with Emscripten on PATH.
set -eu
tmp=$(mktemp -d)
for d in 33 42 48 54 60; do
 echo "Look ahead $d"
 sed -e "s/const bool fieldPlan=xc\&\&world.revision>=9;/const bool fieldPlan=xc\&\&world.revision>=9; const float horizon=input.assist==2?${d}.0f:33.f;/" -e 's/33\.0f/horizon/g' -e 's/fieldPlan?13:8/fieldPlan?24:8/' sim/ride.cpp >"$tmp/probe.cpp"
 em++ "$tmp/probe.cpp" -std=c++17 -O3 -ffp-contract=off -fno-exceptions -sSTANDALONE_WASM -sFILESYSTEM=0 --no-entry -sINITIAL_MEMORY=2097152 -sSTACK_SIZE=65536 -sALLOW_MEMORY_GROWTH=0 -o "$tmp/probe.wasm"
 node --import tsx evidence/expert-horizon.ts "$tmp/probe.wasm"
done
