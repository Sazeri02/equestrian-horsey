#!/bin/bash
# Run from the project root with Emscripten on PATH. Keep the trial in a
# temporary directory so the game and its replay version remain unchanged.
set -eu
study=$(mktemp -d)
mkdir -p "$study/sim"
cp sim/ride.cpp "$study/sim/"
patch --quiet -d "$study" -p1 < tests/studies/gallop.patch
em++ "$study/sim/ride.cpp" -std=c++17 -O3 -ffp-contract=off -fno-exceptions \
  -sSTANDALONE_WASM -sFILESYSTEM=0 --no-entry -sINITIAL_MEMORY=2097152 \
  -sSTACK_SIZE=65536 -sALLOW_MEMORY_GROWTH=0 -o "$study/gallop.wasm"
TRIAL="$study/gallop.wasm" npx --no-install tsx tests/studies/gallop.ts
