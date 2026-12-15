# Reading the footing from the saddle

![Before and after shots of grass and sand, with two Follow views](../evidence/circuit/weave.jpg)

Rows one and two compare Athens grass and sand in WebGL 2. Version 0.10.163 is on the left, 0.10.164 on the right. The bottom row shows the Schooling replay at tick 750 in WebGL 2 on turf and WebGPU on sand. Compare the ground ahead of the fence with the ridges behind the hooves.

The same pair of broad and fine offsets moves the colour and normal samples together. It breaks up the rows of identical tufts and divots without fading the scan. The rake lines now tilt the normal on WebGPU as well. That contribution falls off with viewing distance. The pressed sand patch uses the same material as the surrounding court.

## How much detail repeats?

For each axis subtract the local 17-pixel moving average of mean RGB, then correlate the result with a copy shifted by exactly one scan width (128 pixels). These are measurements of the rendered pixels. Each patch covers eight repeats by four with the camera directly above (10, 8). One repeat spans 3.35 m on turf and 2.6 m on sand.

| Renderer and surface | Horizontal before → after | Vertical before → after | Horizontal detail SD before → after |
| --- | --- | --- | --- |
| WebGL 2 grass | .390 → .008 | .402 → −.007 | 4.98 → 5.11 |
| WebGPU grass | .389 → .008 | .402 → −.007 | 4.89 → 5.01 |
| WebGL 2 sand | .173 → −.008 | .238 → −.002 | 9.24 → 9.20 |
| WebGPU sand | .175 → −.008 | .236 → −.002 | 9.15 → 9.17 |

Reproduce the regression check against Vite with `BASE=http://localhost:5173/ OUT=../gl node tests/scan-repeat.mjs` and then repeat with `GPU=1` and a separate output directory. It checks both axes for absolute normalized correlation below .08 and detail energy above 3 levels RMS. The harrow test bounds the distortion gradient to protect against folding.

These are software Chromium views at 1024 × 512. A single overhead patch isolates the base material. It cannot rule out all repetition, grazing-angle shimmer, distant aliasing or performance regressions. Still check low sunlight, jump shadows and fresh prints from a moving camera on hardware.
