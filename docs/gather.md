# Between two fences

A fast horse can take off again while the rider is still recovering from the last landing. In Athens the ordinary gap from the first landing to the second takeoff is 77 ticks. Ask Orion for more pace from tick 407 and that shrinks to 44 ticks, about 367 ms. Watch the hands, bit and end of the tail in the [slow-motion side view](../evidence/circuit/gather-365/collect.mp4) or [four positions around the second takeoff](../evidence/circuit/gather-365/orion.jpg).

The earlier build is on the left throughout. The side views compare 0.10.364 with 0.10.365. The full arena views use 0.10.363 on the left, so changes to the [lighting on the footing](diagonal-light.md) also appear. The right is 0.10.365. The side camera tracks the body, cropping the hooves to keep the hand and mouth readable. It covers ticks 628–640 at 10 frames per second, one twelfth of real speed. The stills show 632, 634, 635 and 637.

## The short interval

The first three jumps at extended pace start on ticks 483, 635 and 803. Landings occur on ticks 591, 744 and 913. The presentation now uses the next preparation to finish the neck and rider recovery earlier on linked elements. Hair has its own easing. The hind legs and pelvis still use actual time since landing. The display also interpolates normal canter and gallop transitions through a wrapping phase.

At tick 635 the first displayed position previously differed from the end of the last interval by about 84 mm at the bit and 73 mm at the tail. Across all six sampled takeoffs and landings the largest measured gap at that same instant is now 0.016 mm. This differs from how far points travel **during** each tick. From ticks 605 to 640 the largest step of the bit fell from 70 to 40 mm, and the maximum step of a lock of hair from 180 to 114 mm. The rendered side view shows whole ticks. The CPU test measures the join and three fractional poses, then verifies the saved ride at selected ticks in reverse order.

## Legs, clothing and course

Compare the taper below the hock and the suede seat panel by [day](../evidence/circuit/gather-365/stance.jpg) and [night](../evidence/circuit/gather-365/foot.jpg). The panel follows the bend of the knee and the top of the boot without adding surfaces. The ratio of hock width to upper cannon width changed from 1.81–1.98 to 1.39–1.50 across 66 leg samples. At the measured hock band the tail clears the test volume by at least 44 mm. These checks cover the selected poses only.

The [Athens corner](../evidence/circuit/gather-365/bank.jpg) shows the new contact shading at the base of the shrubs. Across 80 samples at each detail level the average discrepancy between normals on the two slopes fell from roughly 40 degrees to under one degree. The contact shading is static. Compare the painted wing edges in [daylight](../evidence/circuit/gather-365/approach.jpg) and [floodlights](../evidence/circuit/gather-365/fence.jpg). The chamfers use the existing draw, adding up to 704 static triangles for a 16-board fence.

## The release of a hoof

Listen to [grass](../evidence/circuit/gather-365/grass.mp3) and [sand](../evidence/circuit/gather-365/sand.mp3). Each clip plays eight seconds before and eight after, with a 400 ms break. Both versions use the same sustained gallop, cropped to 64 strikes and 64 releases at 7.86 m/s. This mono comparison includes the stands and hillside, omitting the tack, room and breathing. [Recorded levels](../evidence/circuit/gather-365/gallop-measurements.json) are for the direct hoof sounds before ambience.

Sand had a second tap close to the next hoofbeat. The largest fraction of a sand strike’s energy after 90 ms fell from 3.30% to 0.99%. The grass recording now brings the rustle forward. Packed earth shares the dry scuff and keeps its previous strike. At speed a repeating bass pulse is still audible.

## Reproduce

Use the Vite server and set BASE to its root including a trailing slash. Choose a new OUT directory per run. Use `FAST=1 node tests/flying-change.mjs` for Orion. For Thalia run with `BANKS=1` or `GPU=1 SHORT=1`. The daylight run uses WebGL and the night run uses WebGPU. Both use software rendering here. Run the tests in `tests/combination-pose.ts`, `tests/hock-profile.ts`, `tests/athens-soil.ts` and `tests/field-audio.ts` with tsx for numerical checks.

Compared with 0.10.363, 15 daylight samples and 11 floodlight samples kept the same draw counts. The carved wings added up to 2,688 triangles in daylight and 4,608 at night in these views. Across the 13 positions on Orion compared with 0.10.364, both draw and triangle counts were unchanged.
