# Saddle pad and tail root · 0.10.330

[WebGL2](../evidence/circuit/shelter-330/gl.mp4) · [WebGPU](../evidence/circuit/shelter-330/gpu.mp4)

At 60–64.4 seconds in horse2.mp4 the grey turns and its tail swings clear of a shaded area between the thighs. In horse1.mp4 at 5959–5962 and 5968–5969.5 seconds the bay carries the tail well clear of the hind legs. The darkest area near the root stays narrow. Watch the saddle cloth against the back, too.

The original visibility samples were made on the bare horse. The game now reduces sky visibility around the root of the tail and beneath the two quilted panels when the horse is assembled. The pad estimate uses its cross sections with softer shading near the loose bottom edge. WebGPU Performance now uses the existing visibility data and the direction of the surface relative to the sky. This affects the chest, legs and underside as well as the new shading. On WebGL2 the change is quite local. The direct highlight can still move over the quarters.

## Checks

Both clips compare 0.10.329 on the left with 0.10.330 on the right. Selene clears the second Athens Schooling jump on grass in Performance mode. The Follow view resets separately at each of ten ticks from 1199 to 1307 in steps of 12 from tests/traces/contact.json. These are 720 × 405 software captures at 10 samples per second. Draw counts, score, heading, event tick and triangles matched across each pair, with totals of 3,107,260 triangles on WebGL2 and 5,080,606 on WebGPU. At least one colour channel darkened by five levels or more in 6,090 and 28,841 pixel samples respectively.

The shelter test covers all six coats at 9,002, 40,002 and 175,002 vertices, including the 205-joint Cinematic model. It checks both sides of the saddle and the dock, bounds on the shading, unchanged pigment, joints, weights and geometry, and preservation of the original mesh. The shape is fixed to the skin. It cannot follow every shift of the quilt or a tail swish. Check those in side light on hardware, especially the grey. The lower thigh has a rounded bulge above the gaskin when viewed from behind.
