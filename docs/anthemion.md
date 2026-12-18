# Athens fan oxer · 0.10.327

[WebGL2 approach](../evidence/circuit/anthemion-327/gl.mp4) · [WebGPU approach](../evidence/circuit/anthemion-327/gpu.mp4)

At 5927.02–5928.32 seconds in horse1.mp4 the dark bay clears an orange spread. The end view separates the two pairs of wings. The outer silhouette flares above a curled foot. The new Schooling fence 2 uses an original seven-leaf palmette on each standard, with a rib along each leaf, a scroll and a stepped base. The clip gives the general proportions. Fine ornament and paint colours are estimates. The view from behind in horse2.mp4 at 60–64 seconds guided the check for unobstructed space around the horse.

The top of each clip shows 0.10.326 and the bottom shows the new design. These are 720 × 405 Performance replay samples from tests/traces/contact.json at ticks 1199–1355, every 12 ticks. Each seek resets the camera. The rail strike at tick 1271 still costs four faults. The two top rails keep their original heights, spacing and independent releases. A single fixed pole remains below the front pole. On other fences with angled ground boards the boards move forward 91 mm, clear of the lowest fixed rail.

## Checks

Run `npx tsx tests/wings.ts` and `npx tsx tests/fence-light.ts`. With BASE pointing to Vite, run `node tests/wing-rails.mjs`. The run covered 22 designs, 1,832 wing meshes, 70 animated assemblies and 102 pole releases with reverse seeks. The new carving uses 4,544 triangles on Performance and 16,704 at full detail for all four wings. Both pole ends stayed over 49 mm from the carving during the sampled fall and rebound at 240 Hz. This measures the ornament. The separate cup test has much narrower tolerances.

Across the 14 replay samples the WebGL2 total rose from 4,204,774 to 4,235,850 submitted triangles. WebGPU rose from 6,909,504 to 6,971,660. Neither path increased draw calls. These software renders do not establish a frame rate on physical hardware. Check colour separation against sand at night, and improve the number board and its contact with the ground.

The full npm test suite passed on 0.10.326 before this update.
