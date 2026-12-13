# Canter support on the approach to stadium fences

The first vertical replay showed a gap under both hind feet on departure. It also occurs in new rides. These diagnostics vary stride length between 13 and 9 m from the obstacle, assistance, first jump request distance and horse. The line follower supplies steering. An unsupported launch has neither hind contact bit set at the event. A suspended launch has no contact at all. The second category is included in the first.

| Inputs | Build | Starts | Finishes | Refusals | Jumps | Unsupported | Suspended |
|---|---|---:|---:|---:|---:|---:|---:|
| Four stride settings | 0.9.29 | 108 | 98 | 10 | 784 | 82 | 54 |
| Four stride settings | Trial | 108 | 98 | 10 | 784 | 0 | 0 |
| Fifteen separate settings | 0.9.29 | 405 | 369 | 36 | 2,952 | 415 | 250 |
| Fifteen separate settings | Trial | 405 | 369 | 36 | 2,952 | 33 | 11 |

The experimental patch uses a longer approach and adjusts hind swing towards an available stance before commitment. It runs only in a separate module. Every competition event, finish status, time and penalty agreed in these trials. The largest fore-aft change of either hind hoof in the wider sample increased from 98 to 102 mm per tick. The remaining misses include lengthening into the sixth effort and shortening into the eighth. Check those swings from the side and measure hoof velocity, diagonal timing and mesh contact before adopting this approach. These counts describe the sampled runs, which include repeated lines. They are not failure rates for players.

### Reproduce from the 0.9.29 Git checkout

Run npm ci and activate the Emscripten environment. The first two commands measure the release. The remaining commands write trial files to a fresh temporary folder. No game assets are overwritten.

    npx --no-install tsx tests/studies/stadium.ts
    npx --no-install tsx tests/studies/stadium.ts --extra
    study="$(mktemp -d)"
    cp sim/ride.cpp "$study/ride.cpp"
    patch -s "$study/ride.cpp" < tests/studies/stadium.patch
    em++ "$study/ride.cpp" -std=c++17 -O3 -ffp-contract=off -fno-exceptions -sSTANDALONE_WASM -sFILESYSTEM=0 --no-entry -sINITIAL_MEMORY=2097152 -sSTACK_SIZE=65536 -sALLOW_MEMORY_GROWTH=0 -o "$study/ride.wasm"
    TRIAL="$study/ride.wasm" npx --no-install tsx tests/studies/stadium.ts
    TRIAL="$study/ride.wasm" npx --no-install tsx tests/studies/stadium.ts --extra
