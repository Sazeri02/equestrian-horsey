# The trail margin in Attica · 0.10.118

![Start, route choice and water crossing](../evidence/circuit/verge.jpg)

The start of the full cross-country loop, the split line and the second crossing. The upper row uses WebGL 2 Performance. The lower row uses WebGPU Cinematic. These six views come from tests/verge-view.mjs, which samples nine positions in the recorded cross-country ride on each renderer. The grass also appears in practice. This field vegetation is an interpretation of the dry Attica setting. The supplied competition footage shows the jumping arena.

Clumps of dry grass and seed heads now grow beside the worn track. The roots follow the terrain. Around the rider a rolling grid reuses the same plant buffers. A spatial index keeps both lines of a choice, the open trenches, water crossings and approach flags clear. The plants taper away with distance to avoid a whole row appearing as the horse crosses a grid boundary.

Run tests/verge.ts using tsx. The test checks the route points and samples gate clearances on the full course and 45 practice layouts. It also returns to the same position after moving several grid cells and checks the visible transforms and colours byte for byte. These figures are from the sampled full course.

| Scenery | Visible root samples | Peak visible clumps | Peak submitted triangles |
| --- | ---: | ---: | ---: |
| Performance | 25,118 | 594 | 14,256 |
| Full | 78,901 | 1,710 | 71,820 |

The peaks are samples. They do not bound other routes or prove hardware performance. The grass still has a single clump shape per setting, no reaction to wind, and a short visibility range. The distant pasture remains sparse. Check long hillside views, direct sunlight and how much the grass changes size at speed. The gameplay screenshots were rendered in software.
