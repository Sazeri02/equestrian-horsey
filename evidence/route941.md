# Riding and rendering · 0.9.41

[Raw measurements](checks/route941.json) • [Browser test](checks/route.mjs) • [Recorded ride](checks/release941.txt)

## A clear round without recording

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2 on SwiftShader. Auto selected a 680 × 383 canvas in a 960 × 540 viewport, around 71% along each axis. This is software rendering. Archive processing and other tests overlapped the run. The figures cannot establish discrete or integrated GPU performance.

With a fresh browser context the player entered from the menu, chose Guided and walked in. The HUD appeared 5.32 seconds after the walk-in click. The test switched to Grandstand and pressed W three times and X. The sheet appeared 59.73 seconds after the click and showed Thalia clear in 46.10 seconds. Another two animation callbacks took 200 ms after the sheet entered the DOM. This last interval approximates the transition and does not measure display scanout.

The test dropped the first five seconds after HUD creation, then measured 333 successive animation callback intervals over the remaining 49.41 seconds before the sheet. Nearest-rank p50, p95, p99 and maximum were 136.8, 217.4, 391.7 and 610.7 ms. This counts callbacks, including ones that may repeat a frame. The [recorded pass](../docs/release.md) included startup in its time to sheet, with a different sampling window and keyboard timing. Both rides were slow here.

## Which scenes cost the most

The second test runs the source renderer and revision 15 replays separately from the production UI. This took 76.19 seconds including 399 ms for imports, initialising the renderer, loading the models and compiling the simulation. Each Compact view renders at 680 × 384, scale 1. Each row excludes one initial frame, followed by 64 timed draws at two simulation ticks per draw. The stadium is reused between the first three samples. Preparing subsequent courses includes releasing the previous scene. The first draw includes work such as shader compilation. Seek and footing restoration sit outside the timed draws.

| View | Prepare ms | First ms | Median ms | p95 ms | p99 and max ms | Median calls | Median triangles | Programs | Geometries | Textures |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Approach | 1313 | 2927 | 135.1 | 366.4 | 496.4 | 196 | 202688 | 28 | 190 | 23 |
| Grandstand jump | 0 | 256 | 112.4 | 379.2 | 1174.8 | 116 | 117828 | 28 | 204 | 23 |
| Back rail | 0 | 96 | 109.4 | 245.3 | 487.0 | 120 | 131618 | 28 | 204 | 23 |
| Dressage | 1132 | 1455 | 95.8 | 308.5 | 415.5 | 140 | 120583 | 25 | 138 | 20 |
| Water | 726 | 4053 | 141.8 | 339.3 | 607.5 | 125 | 123091 | 31 | 129 | 18 |
| Night | 822 | 4187 | 132.5 | 381.2 | 836.6 | 197 | 168936 | 28 | 191 | 30 |

The nearest-rank p99 of 64 values is the maximum. Each draw includes a synchronous one-pixel readback that forces the browser to finish rendering. Totals include simulation, pose, scene update, drawing and waiting for that pixel. They should not be converted to game frame rates. The main-thread draw call returned in a median 4.6–9.2 ms across the views. Simulation medians were below or equal to 0.1 ms, close to timer resolution. Water had the highest median total. The largest single stall was in the jumping sample. The test cannot assign that stall to a specific cause. Triangle counts are submissions reported by Three.js, before fragment occlusion. Program and memory counters count live resources, without measuring VRAM bytes.

## Repeat

Run npm ci in the 0.9.41 checkout, then start Vite on port 5330 and serve dist on another port. The last command writes the report. Set CHROME to override /usr/bin/chromium.

    npm run dev -- --port 5330 --strictPort
    python3 -m http.server 8008 --bind 127.0.0.1 --directory dist
    BASE=http://127.0.0.1:8008/ DEV=http://localhost:5330/ node evidence/checks/route.mjs
