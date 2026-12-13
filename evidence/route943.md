# Software rendering measurements · 0.9.43

[Route harness](checks/route943.mjs) · [Measurements](checks/route943.json) · [Night round](checks/drachma943.txt) · [Release checks](checks/release943.txt)

## Live ride

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2 with SwiftShader. Auto chose 680 × 383 in a 960 × 540 window. This second Guided schooling ride ran without video recording. The rider walked in, changed to Grandstand, stepped up to canter and completed all eight efforts in 46.10 seconds with zero penalties. The HUD appeared 8.89 s after the click. The score sheet appeared after 65.31 s. The first five seconds after HUD creation are excluded from the interval distribution.

For 289 animation frame intervals, p50, p95, p99 and maximum were 151.3, 366.6, 577.4 and 1284.4 ms. These include repeated frames. A separate recorded ride is in [the release notes](../docs/release.md). This run overlapped regression tests and the following scene test overlapped the night ride. The software renderer misses the real-time target. These times cannot predict physical GPU performance.

## Six camera samples

The source renderer at 680 × 384 in compact mode took 893 ms to initialise, including imports, horse and simulation. Each row includes a separate first draw, then 64 timed draws. Each draw advances two 120 Hz simulation steps and waits for a pixel readback. The first three share the loaded grass arena. Preparation of later scenes includes disposal of previous resources. Draw and triangle counts are medians. GPU program, geometry and texture counts are from Three.js. Times are milliseconds.

| View | Prepare | First | Median | p95 | p99 and max | Draws | Triangles | Programs | Geometry | Textures |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Approach | 2182 | 6873 | 229 | 467 | 602 | 196 | 202688 | 28 | 190 | 23 |
| Grandstand | 0 | 475 | 201 | 355 | 486 | 116 | 117828 | 28 | 204 | 23 |
| Back rail | 0 | 272 | 219 | 408 | 457 | 120 | 131618 | 28 | 204 | 23 |
| Dressage | 600 | 3586 | 190 | 338 | 492 | 140 | 120583 | 25 | 138 | 20 |
| Water | 1138 | 7938 | 277 | 467 | 586 | 125 | 123091 | 31 | 129 | 18 |
| Night | 1573 | 3251 | 128 | 505 | 810 | 195 | 172472 | 28 | 192 | 30 |

## Repeat

Serve the static build on port 4347 under /game/ and the current Vite source on port 5330. Run from the repository root.

    node evidence/checks/route943.mjs
    node evidence/checks/drachma943.mjs
    python3 evidence/checks/drachma943.py

The last check uses Python and Pillow. The night test enters The silver drachma through Competition, uses Guided with line assistance and checks the score and replay through the normal UI. Its log records HUD values queried after each screenshot. The ride continues during capture, so the logged times can be later than the frames. The final HUD comparison uses paused replay. Its pixel comparison records the number of changed pixels after enabling the HUD and after disabling it again.
