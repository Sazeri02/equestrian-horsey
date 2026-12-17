# Rake lines after a few rounds

Compare the ground between the rider and the red rails at 1B. Follow the arcs of darker, worked sand leading to the other fences. Both images show the Monaco Challenge at tick 696 in the chase camera.

| 0.10.226 | 0.10.227 |
| --- | --- |
| [![Previous surface](../evidence/circuit/sand-227/before.jpg)](../evidence/circuit/sand-227/before.jpg) | [![Worked surface](../evidence/circuit/sand-227/after.jpg)](../evidence/circuit/sand-227/after.jpg) |

[WebGPU approach](../evidence/circuit/sand-227/gpu.jpg) · [WebGL 2 landing](../evidence/circuit/sand-227/landing.jpg)

Earlier passes leave a pattern of repeated traffic on a quarter-metre grid. This is a visual approximation seeded by the route. A stronger concentration around the takeoffs and landings breaks up the pale top layer and reveals darker sand. The rake teeth and wheel tracks fade first there. The active horse's raised rims and hoof hollows also interrupt the rake marks. The pressed patches use the same material and arena coordinates as the undisturbed floor.

The shared grid is 361 by 481 unsigned bytes. Both renderers use the same coordinates to sample it. The underlying replay and scoring are unchanged. Check the marks at ground level on native hardware for flicker, especially as the close relief gives way to the distant flat surface.

## Verification

Run `node_modules/.bin/tsx tests/harrow.ts` to check matching texture and world coordinates, repeatability across horses and wear around 216 efforts in ten Challenge rounds. Run `tests/track-wear.ts`, `tests/sward.ts` and `tests/sand.ts` the same way for perimeter tracks, grass traffic and live shoe relief.
