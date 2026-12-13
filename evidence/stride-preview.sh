#!/bin/bash
# Test an alternative stride planner while preserving the published binaries.
set -eu
mkdir -p ../review
export PROBE_WASM=../review/stride-preview.wasm
patch -s -o - sim/ride.cpp < evidence/stride-preview.patch > ../review/stride-preview.cpp
em++ ../review/stride-preview.cpp -std=c++17 -O3 -ffp-contract=off -fno-exceptions -sSTANDALONE_WASM -sFILESYSTEM=0 --no-entry -sINITIAL_MEMORY=2097152 -sSTACK_SIZE=65536 -sALLOW_MEMORY_GROWTH=0 -o "$PROBE_WASM"
node --import tsx evidence/stride-preview.ts
node --import tsx tests/phase-trial.ts
probe=$(mktemp tests/.preview922.XXXXXX.ts)
trap 'unlink "$probe"' EXIT
sed 's/trial-support922/stride-preview/g' tests/launch-support.ts > "$probe"
node --import tsx "$probe"
