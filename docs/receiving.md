# Carrying the quarters through landing · 0.10.37

[Watch the trackside comparison](../evidence/circuit/hip-ride.mp4)

The top ride shows 0.10.36. The bottom shows the new rail landing at the same ticks in the Athens Challenge. Watch the line from saddle to dock through the first two forefoot contacts. The camera hides part of the far hind leg. The silent comparison uses compact scenery and the Cinematic pair on software WebGL 2, sampled every fifth simulation tick for 24 fps playback. It cannot establish live frame rate.

## Reference and movement

In horse1.mp4 at 1:19:59.12–1:19:59.96 the bay carries the hindquarters high as the forelegs extend and accept weight. The feet trail, then swing forward under the belly. In the rear view in horse2.mp4 at 0:13.1–0:14.9 the grey comes back into balance quickly for the turn. These are visual timing references. The footage supplies no calibrated dimensions.

The previous pose followed hind toe height through the whole descent. As the hocks opened, the back dropped and rebounded before either hind hoof was carrying weight. The revised rig estimates the vertical position of the croup from the trunk and rotates around the shoulder to follow a falling arc. The flight duration and the quality of the push determine how high the quarters stay. Open water and short, uneven jumps have a lower path. A short slide under the rider spreads the change of saddle angle across the last airborne tick and first ground tick. All four hoof targets, scoring and replay data stay in the riding core. Cross-country and archived rides from before simulation revision 8 retain the previous landing.

## Measurements

The probe rode all ten Challenge rounds twice, once in each build. It alternated surface and starting lead and used one mount per venue. The same 206 rail and ten water landings occurred at the same ticks, with all rounds clear. The figures below use the shared limb solver in the Balanced rig. The croup marker is a point fixed to the trunk. Each step covers 1/120 s, from 195 ms before the landing event to 255 ms after. A change in step is the difference between successive displacements.

| Measurement across 216 jumps | 0.10.36 | 0.10.37 |
| --- | ---: | ---: |
| Median croup height at the event | 1.917 m | 2.067 m |
| Median largest vertical croup step per jump | 45.34 mm | 23.22 mm |
| Largest upward step | 15.11 mm | 1.66 mm |
| Largest change in vertical step | 46.36 mm | 4.90 mm |
| Largest change in rider head step | 14.36 mm | 6.42 mm |
| Median largest change in rider head step per jump | 5.98 mm | 6.35 mm |
| Largest change in left hand step | 8.94 mm | 7.68 mm |
| Largest shoulder displacement from the trunk anchor | 218.79 mm | 220.41 mm |

Shoe centres and segment lengths stayed within a micrometre of their targets. That check does not measure sliding of the targets themselves. The first rail-only trial left the bounce on the lower jumps. An early rider adjustment made the change in head movement reach 17.7 mm in the schooling test. It now reaches 6.2 mm, compared with 5.7 mm before the change. The small increase in typical head motion, shoulder excursion, quick hind return, saddle clearance and tail response need further inspection at full speed. The software adapter failed its WebGPU probe and the game opened in WebGL 2. Native hardware remains untested.

Run these commands with Vite serving the project on port 5330. To collect a comparison against a server running the older code set BASE to that server and BASELINE=1 for the first command. It still verifies scores, foot positions and lengths.

```sh
node tests/receiving.mjs
BASE=http://localhost:5330/ VERSION=receiving node tests/settle.mjs --opening
node tests/landing-tail.mjs
HIPS=1 OUT=../receiving node tests/flight-ride.mjs
```
