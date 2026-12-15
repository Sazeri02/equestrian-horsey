# Fine grass under a moving camera

The moving Athens Challenge replay showed individual black and white specks in front of the aqueduct. Removing the blade layer left clean ground. A grass blade thinner than a pixel can cover one multisample location while missing the centre. Evaluating colour and normal at the pixel centre can extrapolate far beyond the triangle. Both renderers now request centroid interpolation on those two attributes. This keeps the shading sample on the covered part of the blade.

![The same 259 by 64 pixel turf crop at three times size](../evidence/circuit/turf.png)

From top to bottom, WebGL 2 before and after, then WebGPU before and after. These are lossless enlargements from 97 ticks after takeoff. Compare the dark points near the centre of the top strip and the bright points at the right of the third. The moving camera also changes distance to the tufts. This test covers a small area at one resolution.

| Path and measure | Descent +97 | Landing +122 | Recovery +155 |
|---|---:|---:|---:|
| WebGL 2 dark pixels before | 20 | 7 | — |
| WebGL 2 dark pixels after | 0 | 0 | 0 |
| WebGPU largest positive deviation before | 104.62 | 62.38 | 89.38 |
| WebGPU largest positive deviation after | 43.75 | 43.25 | 45.75 |

At 800 × 450 the test samples x 171–429 and y 379–442 inclusive, away from the foot of the fence. It compares the green channel to the mean of the eight neighbouring pixels. A dark pixel is below 47 percent of a mean greater than 48. Deviations use an 8-bit scale. WebGPU had no dark outliers in either run. The mean green channel changed by less than one level in the paired samples.

Run `node tests/grass-edge.mjs` against the development server via BASE, then repeat with GPU=1. These are Cinematic tests on SwiftShader. The compact and full grass meshes also passed the pressure and rewind checks in `tests/turf.ts`. Hardware, smaller viewports, stadium light and ground-level camera motion still need review.
