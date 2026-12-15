# The upper hind leg in flight

Look at the dark fold between the thigh and the rump in the [25-frame comparison](../evidence/circuit/hamstrings.mp4). The existing correction appears on the left. The revision on the right carries the outer hamstrings with the upper limb. The clip follows the spine through Athens Challenge ticks 492–684 at 15 samples per second. It uses the Cinematic pair in isolation on software WebGL 2. The course and saddle motion are unchanged.

The early version pulled the entire fold forwards and increased strain. The revised shape responds to each leg’s existing inverse kinematics signal. It falls off before reaching the inside of the leg, leaving the lower leg, bone lengths and toe targets alone. The same displacement applies to the surface and guard hairs. The visible change is small. A crease remains in the deepest tuck.

## Local strain

The [counts](../evidence/circuit/hamstrings.json) cover 33 poses in each of four schooling replays per detail setting, both leads, balanced and deep approaches. Each edge in the selected part of the upper hind leg counts once per pose. The columns show the earlier and revised counts. A severe pinch is also counted in the compression column.

| Detail | Above 150% of rest length | Below 50% | Below 10% |
| --- | ---: | ---: | ---: |
| Cinematic | 29,277 → 27,962 | 20,711 → 19,991 | 22 → 22 |
| Balanced | 5,460 → 5,152 | 4,685 → 4,512 | 7 → 7 |
| Performance | 1,201 → 1,148 | 1,340 → 1,258 | 0 → 0 |

With the development server running, set BASE to the local game URL and run `HAUNCH=1 node tests/strain.mjs`. The test compares this region to 0.10.158. Severe pinches were unchanged at each sampled pose. Peak stretch on Cinematic still reaches 4.03 times rest length. This test does not rule out intersections. The previous packaged build passed the keyboard first fence on software WebGL 2 and WebGPU, plus offline playback, reverse stepping and mobile replay inspection.

The ten challenge courses contributed 32,274 paired-leg solver samples in tests/gaskin.mjs. In the measured flight intervals, toe-to-target error was zero and maximum link-length error was below 0.000001 m. The check also passed the existing angle, step and acceleration limits. It tests the inverse kinematics separately from the skin measurements. The additional WebGPU check uses two Athens views at ticks 748 and 833.
