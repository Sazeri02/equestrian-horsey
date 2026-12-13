#!/bin/bash
# Offline planning experiment only. Leave the packaged module untouched.
set -eu
mkdir -p ../review
export PROBE_WASM=../review/trial-support922.wasm
python3 - <<'PYTHON'
from pathlib import Path
s=Path('sim/ride.cpp').read_text().replace('s.dist<18&&s.gait','s.dist<(xc?32:18)&&s.gait').replace('float best=30,align=1;', 'float best=xc?34:30,align=1;').replace('fabsf(near)>27','fabsf(near)>(xc?34:27)').replace('step+.18f-s.phase','step+(xc?.22f:.18f)-s.phase')
Path('../review/trial-support922.cpp').write_text(s)
PYTHON
em++ ../review/trial-support922.cpp -std=c++17 -O3 -ffp-contract=off -fno-exceptions -sSTANDALONE_WASM -sFILESYSTEM=0 --no-entry -sINITIAL_MEMORY=2097152 -sSTACK_SIZE=65536 -sALLOW_MEMORY_GROWTH=0 -o "$PROBE_WASM"
node --import tsx tests/launch-support.ts
node --import tsx tests/phase-trial.ts
