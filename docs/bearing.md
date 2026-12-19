# The stride between fences

At takeoff the lifted back foot spent a few frames facing the camera like a flat disk. The centre of a hoof has a flexible wedge called the frog. The revised model has a cleft down that wedge and raised bars on either side. Six nail seats interrupt the glint of worn steel around it. Compare the foot nearest the camera in the first row and the narrowing leg above it in the second.

Each pair shows 0.10.366 on the left and 0.10.367 on the right. Play Athens Challenge in Follow to see the first combination in context. The neutral close views hide the arena so that the heel and tail stand out.

| Athens views | Grass, WebGL 2 | Sand, WebGPU |
| --- | --- | --- |
| Under the lifted foot, then the trailing leg at ticks 604 and 638 | [Hoof and shoe](../evidence/circuit/bearing-367/grassiron.jpg) | [Hoof and shoe](../evidence/circuit/bearing-367/sandiron.jpg) |
| At 1A, over the rails and on the approach to 1B | [Daylight over grass](../evidence/circuit/bearing-367/grass.jpg) | [Daylight over sand](../evidence/circuit/bearing-367/sand.jpg) |

The [hock in motion](../evidence/circuit/bearing-367/joint.jpg) shows the taper between tendon, joint and cannon at ticks 630, 646 and 665. Minimum prominence on Cinematic increased from 3.6 to 10.9 mm. The hock profile test checks 143 poses per mesh. The closest gap between the tail and the sphere enclosing each posed joint band measured 36.8 mm on Cinematic. The stricter two-lead test and the profile test use different poses and volumes. Neither proves that individual strands always clear the leg. Bone locations and hoof contacts stay fixed.

Look above the saddle in the [riding view](../evidence/circuit/bearing-367/takeoff.jpg). The curved suede panel follows the rear yoke more closely in the light. The dark edge under the rider is the raised back of the saddle. The fabric can still pass into the saddle internally in recovery. In front of the pair the six planters at 1A through 1C now vary in height, spread and new growth. Shading from each support, marker and planter follows its base. Overlapping feet share a single shadow strength. This static detail is baked into the footing at load.

## What the quieter steps sound like

Listen for the short brush after the foot takes weight. Each file plays eight seconds from the previous build, half a second of silence and the same eight seconds with the revised envelope. These are dry mono comparisons using the game samples at a common gain of four. Crowd, wind, tack, space and breath are absent.

| Surface and gait | Time to 90% of energy, earlier | Revised |
| --- | ---: | ---: |
| [Grass walk](../evidence/circuit/bearing-367/grass-walk.mp3) | 27.0 ms | 32.8 ms |
| [Grass trot](../evidence/circuit/bearing-367/grass-trot.mp3) | 27.8 ms | 33.2 ms |
| [Sand walk](../evidence/circuit/bearing-367/sand-walk.mp3) | 40.9 ms | 46.5 ms |
| [Sand trot](../evidence/circuit/bearing-367/sand-trot.mp3) | 40.6 ms | 44.3 ms |

The figures use 175 ms after each beat at 1.5 and 3.3 m/s. The leading edge softened by 0.9 to 1.9 dB in the first 10 ms. The more audible scuff increased the ratio of first differences to the whole signal by up to 8.4%. A short pop remains on grass. Listen over speakers with the crowd enabled before deciding how much brush to keep. No new samples or paid generations were used.

## How to check

With a local development server running, set BASE to its root URL ending in a slash. Set OUT to an empty directory per run. Run `SHADE=1 CONTACT=1 node tests/flying-change.mjs` and repeat with `GPU=1 SAND=1`. Twenty views matched across builds in recorded pose, time and scoring. Twelve WebGL grass views submitted 800 to 3,200 fewer triangles. Eight WebGPU sand views submitted 4,800 to 10,400 fewer across render passes. No view added draw calls. Each full-detail hoof wall loses 800 triangles. These measurements on software Chromium do not establish hardware frame rates.

`tests/sole.ts` checks the lifted frog from four angles. `tests/fence-contact.ts` checks support coverage at both densities. The audio test exercises both surfaces, all four gaits, every foot and both regular and landing contacts. The offline browser test now allows the installer and integrity check to finish on slow software renderers. Only the test timeout changed.
