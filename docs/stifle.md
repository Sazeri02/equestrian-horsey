# The hind leg at full tuck

[Watch the Athens takeoff](../evidence/circuit/stifle.mp4) · [Measurements per ride](../evidence/circuit/stifle.json)

Watch the line where the near hind leg meets the belly. The left side disables the new correction and the right side enables it. The leg draws less of the flank into a tight crease. The thigh still balloons underneath during deep flexion and there are small slits at the fold. Next, review the silhouette of the rear quarters with an equine sculptor and check how the belly slides over the inner thigh.

The film uses the Cinematic rig, simple lighting, WebGL 2 and a side camera fixed relative to the spine. The 41 poses run from ticks 492 to 652 in steps of four at 15 fps, half speed. See tests/stifle-views.mjs. This isolates the posed mesh. Frame pacing during a live ride still needs separate measurement.

## How it works

The rig reads the angle of the tibia relative to the femur and the femur relative to the back after inverse kinematics. Each side has its own corrective shape. The normals and guard hairs follow the shift. The joint hierarchy and hoof targets stay the same.

I fitted the millimetre offsets of a mirrored 5 × 5 × 2 field with L-BFGS-B over 60 right hind poses from three schooling traces, with 3,666 rest points and 10,759 edges. An early fit allowed 88.7 mm of movement. A second fit peaked at 41.2 mm but pushed the number of severely stretched lower hind samples from 28,800 to 44,459 on Cinematic. Giving greater weight to the region below 0.84 m, just above the hock, brought peak rest-space movement down to 22.61 mm in the fitting set.

## Checking the result

Run STIFLE=1 BASE=http://localhost:5173/ node tests/strain.mjs against Vite. Repeat with MUTE_STIFLE=1 for the baseline. The sample includes balanced and deep approaches with both leads, requesting the change at tick 500. The test measures ticks 707 through 899 every three ticks for each ride, giving 260 poses per quality level. There is some overlap with the fitting set.

Each triplet in the data counts edge samples above 150% and below 50% of rest length, then reports RMS fractional length error. These are repeated measurements across frames.

| Cinematic region | Stretched before → after | Compressed before → after | RMS before → after |
|---|---:|---:|---:|
| Stifle | 182,279 → 153,751 | 79,818 → 73,127 | 0.15995 → 0.15348 |
| Lower hind | 28,800 → 21,665 | 4,662 → 3,696 | 0.08316 → 0.08151 |
| Surrounding barrel | 158,268 → 144,780 | 493 → 453 | 0.07725 → 0.07465 |

Severe counts fell across all three regions on Balanced and Performance as well. Performance lower hind RMS rose from 0.08659 to 0.08763. The extra two morph channels still need hardware timing. The packaged smoke run used WebGL 2 after WebGPU device creation failed.
