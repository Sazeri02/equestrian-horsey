# Light along the lay of the coat

Watch the neck and shoulder in [this short WebGPU run](../evidence/circuit/velvet.mp4). In horse1.mp4 at 1:22:11–1:22:13 a broad reflection moves across the bay as its neck flexes. In the game the effect is smaller and the chest is still too uniformly round.

The Quality and Cinematic WebGPU shaders now recover two perpendicular axes from the deformed hair field and use them in direct GGX lighting. A shallow grazing response also follows the hair, scaled by exposure and length and fading over bare skin. This uses the existing geometry and texture samples. The atmospheric reflection remains isotropic. The diffuse adjustment happens before lighting on WebGPU and after diffuse lighting on WebGL. Close agreement at all angles is still unverified. Performance and WebGL keep their previous shaders.

## Checks

* At tick 748, camera 5 on the bay, tests/cover.mjs gives a mean absolute change of 1.66 byte levels in the channel average over the warm pixels of the previous JPEG (red greater than 1.25 times green). 6,057 of 31,721 such pixels changed by at least three levels. This rough sample includes tack and rider. In the Trackside camera the mean changes were 0.80 in sun and 0.63 in shade. These are subtle differences.
* tests/gpu-coat.mjs exercised three mounts across all three mesh settings. The damp patch darkened on each. All three dry resets matched the original sums.
* The film uses the input from tests/steady.mjs in camera 5, WebGPU, ticks 285–380 sampled every five ticks. The horse switches lead at tick 320. The clip plays back at 24 fps. Chromium used SwiftShader and rendered frames offline. Sustained frame rate, grazing shimmer on hardware and further changes to the coat in motion still need review.
