# Detail in direct sun · 0.10.38

[Watch the landing](../evidence/circuit/exposure-ride.mp4) · [Compare the collar](../evidence/circuit/collar.jpg)

The top view is 0.10.37 and the bottom is 0.10.38. The shirt and breeches keep a little more colour and shading. Watch the saddle pad, the white rail ends and the rider’s thigh as she sits back. The trackside difference is subtle. The movie plays 30 frames at 24 fps, sampled five simulation ticks apart in Athens Challenge with compact scenery. The replay is silent and does not measure real-time performance.

At 1:20:00.25–1:20:03.1 in horse1.mp4 the moving bay passes sunlit white boards, approaches a blue and white fence and disappears behind the near wing. The pale pad, breeches and uprights vary in brightness. In horse2.mp4 at 15.6–17.4 s the grey turns along the brighter line on the grass. Shading across the quarters stays visible in direct light. Neither compressed video is a calibrated light source.

## Rendering

Cinematic WebGL 2 can now keep the scene in linear half-float colour until the final pass. The brightest channel rolls off smoothly from 0.59. Colours move towards white as intensity increases. The output is still standard sRGB. Compact mode applies the curve to each sample before mixing across edges. In the first trial one unbounded glint could light up a dark neighbouring pixel. The full path resolves its hardware samples before applying the curve.

The colour attachment takes eight bytes per pixel instead of four, including each multisample. Check large displays and low-memory devices. Missing renderable half-float support or incompatible sample counts select the original eight-bit buffer. Standard graphics, the home camera and WebGPU keep their earlier paths. The software WebGPU device failed during initialization. The built game fell back to WebGL 2 and entered a ride without page errors. Native WebGPU and GPU frame times still need hardware review.

## What was checked

A WebGL 2 readback on Chromium SwiftShader returned these values in both Cinematic modes. Standard and forced fallbacks agreed with the previous behaviour. A 6000-unit glint beside a corner left the adjacent sample at the expected 128 in the compact filter and 56 in the full path. The sloping plane remained uniform through resizes and camera changes.

| Linear input | 0 | 0.18 | 0.58 | 0.8 | 1 | 1.3 | 2 | 4 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Eight-bit target | 0 | 118 | 200 | 231 | 255 | 255 | 255 | 255 |
| Half-float target | 0 | 118 | 200 | 228 | 241 | 249 | 253 | 255 |

Six views each in Athens, Rome and Geneva covered grass, sand, low sun and indoor lighting. The full scenery path was also checked in Athens. Detail on distant people still breaks up. The Portrait lens can lose the horse behind a wing in Rome at tick 845. Bright colours at dusk and near-white indoor materials need a wider review.

With the Vite dev server on port 5330, run

~~~sh
node tests/exposure.mjs
node tests/contact-pass.mjs
COMPACT=1 OUT=../compact node tests/contact-views.mjs
FEW=athens OUT=../full node tests/contact-views.mjs
HIPS=1 OUT=../landing node tests/flight-ride.mjs
~~~
