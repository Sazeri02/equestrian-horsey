# Water crossings · 0.9.1

The following is the 0.9.1 field study. Water views and recordings in the current viewer were refreshed with the 0.9.2 rider and [0.9.3 landscape](groves.md). Earlier scene inventory data is in review/resources-091.json. Current figures are in the [release report](release.md).

## Where to look

Choose Training → Cross-country school → Water complex → Fence 11. Select Guided, enter and tap W four times. For the other crossing open Second crossing → Fence 26. The full event uses the same groups and ropes. The practice approach is shorter and straight.

The review archive includes a local viewer in review/compare.html. Compare review/exit-09.jpg with review/bank-exit.jpg at tick 21,488. Previously some spectators stood in front of the rope and the crowd repeated a straight-armed stance. The new placement leaves both banks open for the horse. The frame review/bank-walk.jpg shows the overall corridor from above. The image bank-near.jpg uses a fixed inspection camera at the first crossing. The image bank-compact.jpg is the lower-detail Trackside view.

The file motion/water.mp4 is a silent film of 72 WebGL 2 Trackside frames from ticks 21,240 through 21,595 in the full course replay. At 800 × 450 and 24 fps, it covers three seconds at simulation speed. The camera tracks the horse. Each sample reconstructs recent contacts. Timing on this software renderer is shown separately in motion/live.mp4.

## Construction and tests

web/banks.ts places groups of two to four people on each side, with shorter groups where the available space ends. It shares the course-rope dimensions with web/dressing.ts. The eight designs include a photographer, binoculars, sun hats, folded arms and people holding a programme. Head and torso follow the horse with different weights. A fixed stance keeps the feet from pivoting with the camera. The pose uses the simulation tick and position. The lower-detail meshes are selected by distance. The same seed gives every question the same groups in a single effort, a sector and the full event.

- tests/banks.ts checks all 464 positions and compares the 35 full-course groups with their single-question sectors. The smallest anchor spacing is 0.742 m. The smallest distance behind the rope is 0.761 m. The minimum distance to the direct and alternative polylines is 7.447 m. At each detail level, the test visits 245 positions, checks head and body counts, verifies planted leg matrices across a head turn and reproduces the same instance transforms on rewind.
- tests/bank-clearance.ts transforms the actual indexed figure vertices at 13 simulated positions from 15 m before to 15 m after each effort. Measured perpendicular to the rope line, 6,604,312 vertex samples in full detail had minimum clearance 0.302 m. In Performance, 3,625,336 samples had minimum clearance 0.305 m. These are samples of the standing groups, without a simulated collision between horse and people.
- The full-detail water exit frame submits 552,219 triangles over 164 draws. The earlier view used 484,691 triangles over 128 draws. The extra cost is visible in reports/banks91final.log. For the low-resolution timing route see the separate three-scene comparison in [release notes](release.md).
- The spectator geometry and instance attribute arrays counted by the vertex test use 648,120 bytes in full detail and 467,844 bytes in Performance. Body shapes and poses repeat. The faces, hands and clothes are stylized. Feet share a ground height at the standing position and may intersect a steep slope. Distant people change mesh at discrete ranges. Crowd reactions at the stadium, detailed foliage and irregular shadowing still need work.

## Scene inventory

tests/resources.mjs uses the ordinary scene builder and counts unique typed array buffers in the scene, including indices, morph targets and instance attributes. It counts allocated parts even if the camera sees only a small section. The texture estimates assume four bytes per pixel and include every mip level requested by each material texture. The shadow estimate budgets one four-byte depth and one four-byte colour surface per directional shadow pixel. The actual driver format may differ.

| Scene | Full geometry | Performance geometry | Material maps, either tier |
| --- | ---: | ---: | ---: |
| School | 23,873,376 B | 9,930,812 B | 16,624,912 B |
| Dressage | 18,930,256 B | 6,213,092 B | 11,032,508 B |
| Night | 26,258,440 B | 11,662,924 B | 17,957,400 B |
| Field | 43,881,824 B | 22,078,500 B | 19,398,140 B |

Add an estimated 18,874,368 B for full directional shadows or 2,097,152 B in Performance. The report review/resources.json records per-scene counts, actual attribute sizes and skeleton matrices. The estimates exclude other scenes, animation caches, sound, drawing buffers, browser storage, ghost, loading peaks and GPU overhead. Total residency is unknown. The geometry counts in the renderer stress test cover resources submitted to the renderer and can differ from this inventory.
