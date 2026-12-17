# Light across the mane

In horse1.mp4 at 1:34:36–1:34:41 the glints along the dark crest change as the horse turns. The wider following shot in horse2.mp4 at 42–45 seconds shows how quickly those details merge at riding distance. The Rider camera here provides a closer inspection angle.

[Jump under floodlights](../evidence/circuit/comb-283/landing.mp4) · [Daylight approach](../evidence/circuit/comb-283/day.jpg)

Light now follows groups of fibres for the length of the loose mane. A shared 512 × 192 tangent normal texture varies more across the locks than along them. Wisps turn up over the crest, fade in closer to the part and fall back into the longer hair. The roots and button plaits stay in place.

The clip shows Athens Schooling from the saddle with the earlier version on the left and the new one on the right. These are WebGL 2 Performance crops at ticks 585–717, every 12 ticks at 10 fps. The earlier frames come from 0.10.281. Comparing 0.10.282 and 0.10.283 at ticks 585, 621, 657 and 693 gave identical submissions of 177–192 calls and 368,529–386,165 triangles. There is an extra texture read on the solid layer. The daylight still comes from the WebGPU Balanced pair at tick 585, the first of four sampled poses.

TypeScript, forelock and mane checks passed, including unit normals, directional relief, opacity over the roots, skin weights, clearance and the delayed flick on landing. All captures used software rendering and offline replay. The part still has a continuous edge from above and the tips need a native-speed shimmer check on physical hardware.
