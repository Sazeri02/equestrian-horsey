# Athens from the blue gate

In the long competition recording at 1:24:15–1:24:21, a horse passes behind the flowered white wall and jumps towards the camera. As the camera swings right the pale canopy edge, leaning columns, deep openings, balcony colours and dense front seats stay visible behind the rider. The next wide turn shows gaps and small blocks of colour in the seating. The angle and proportions here are an interpretation. The references do not establish exact dimensions.

The Athens press pavilion now has broader piers, transverse roof rails, deeper soffits, shaded windows, desk occupants and folded tricolours on four balcony bays. The daylight jumping sessions fill vacancies in six blocks. New groups use a separate random sequence for each block. Existing spectators keep their seat assignments.

![Old and new WebGL 2 pan, WebGPU landing and two views into the stands](../evidence/circuit/balconies.jpg)

The first two rows show the previous and current WebGL 2 renders at 60 and 122 ticks after takeoff at fence seven. The third row is WebGPU at the same instants. The last row uses two inspection lenses on the press side. Both paths rendered the Athens Challenge with the Cinematic horse on SwiftShader. The guided run finished clear. The five WebGL 2 pan samples reported 225, 229, 229, 232 and 234 calls both before and after the change. These counts describe that render pass alone.

The seat tests in `tests/reservations.ts` cover repeatability, bay boundaries, full blocks and duplicate occupants. The census from `tests/terrace.mjs` sampled 143 positions per configuration and returned to the opening pose. Totals were identical across detail levels at 2,988 for Schooling, 618 for dressage and 3,560 for the evening round. The daylight Challenge had 3,461 spectators.

The press silhouettes and draped flags are static. The shapes of the upper desks still merge at playing distance and the booth faces need more variation. The visible rows remain too regular at close range. More occupied seats add geometry and require profiling on hardware.
