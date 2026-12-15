# Sand from the approach and landing cameras · 0.10.51

![The approach in Rome and Paris before and after the surface changes](../evidence/circuit/harrow.jpg)

Rome at tick 622 is above Paris at 784. The previous build is on the left. [Watch the landing in Paris](../evidence/circuit/harrow.mp4) through the low camera, ticks 904–964. The film advances four simulation ticks per frame and plays at half speed. These are cropped compact scenery captures with the Cinematic horse on software WebGL 2. The camera test restores sand impressions directly and omits the earlier transient particle path. Both reference rides show turf, so the sand mixtures and maintenance patterns are design choices.

## Groundskeeping

The old floor stacked several regular lengthwise bands. Each Grand Prix venue now has a working width, direction, tine spacing, moisture level and sand colour. Paired wheel tracks and overlap marks wander along the pass. They fade across the exercise track. The macro colour map and near shoe patches share their floor coordinates. WebGL adds surface normal changes across the fine grooves, filtered by projected spacing. The broad pass and colour pattern still work without the shader hook. The dressage court and grass retain their earlier treatment.

The tests in tests/harrow.ts check ten distinct mixtures and orientations, local continuity, repeatability and attenuation at the rail over 160,010 coordinates. The sand grid tests still exercise the pressed geometry and restoration on rewind. For the comparison use FEW=rome,paris COMPACT=1 LENS=landing,approach,saddle,high with tests/contact-views.mjs and BASE set to the Vite URL. For the moving view set HARROW=1 COMPACT=1. Without COMPACT the approach and landing checks cover Athens grass and sand in Rome, Geneva and Paris.

## Remaining work

The harrow paths do not follow a simulated tractor around the corners. Moisture affects colour, with no change to traction. The floor can look soft and patchy at grazing angles. Individual clumps need more depth. Check the cost of generating the base map, aliasing and the response to impact on native hardware. The extra fine normal treatment is specific to WebGL. This review leaves native WebGPU open.
