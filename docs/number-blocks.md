# Athens fence numbers · 0.10.328

[WebGL2 comparison](../evidence/circuit/numbers-328/gl.mp4) · [WebGPU comparison](../evidence/circuit/numbers-328/gpu.mp4) · [Floodlit sand](../evidence/circuit/numbers-328/sand.mp4)

Watch the blue cap just outside the orange wing in horse1.mp4 at 5927.02–5928.32 seconds. There is another view near the scrolls at 5938.55–5941.55. The markers look like tapered white blocks. The chase view in horse2.mp4 at 60–64 seconds shows how quickly objects at the edge of the screen leave the frame. Printing each of the four faces helps on the turn.

Athens jumping fences now have a moulded blue lid, a sloping body, a rubber foot and a contact shadow baked into the footing at the actual foot position. Water, dressage and cross-country markers keep their existing designs. Each block uses 172 triangles and one mesh. Text on the far side of the old board was hidden by the backing. Inspect combination letters and small digits at oblique angles. They still soften at low render scales.

## Verification

Run `node tests/number-blocks.mjs` with BASE pointing to the Vite server. The test checked 276 blocks on the 11 Athens courses with both detail levels, including the third parts of combinations. It verified the four face orientations, contact point, width, placement outside the rail ends, and absence of the new blocks at Aachen. The nearest sampled obstacle vertex in the height and width range was 39 mm behind the bounding box. The check does not rule out intersections between triangle interiors. TypeScript, planters, pole releases and fence lighting passed.

The comparisons show 0.10.327 above and 0.10.328 below. Each uses 14 independently sought Performance frames from tests/traces/contact.json, every 12 ticks from 1199 to 1355 at 720 × 405. Heading, score and rail event tick matched on each renderer. The WebGL2 total went from 4,235,850 to 4,237,866 triangles with one or two fewer calls per frame. WebGPU went from 6,971,660 to 6,977,148 triangles with the same reported call count. The sand clip uses the same inputs under Athens floodlights at ticks 1175–1259 with the Follow camera running between samples. All clips use software rendering and play at 10 fps. The base of the orange wing still looks lightly supported on sand. Check the spread of shadows from the other light banks.
