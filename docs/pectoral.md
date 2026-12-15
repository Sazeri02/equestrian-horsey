# The front of the chest

[Watch the takeoff, fold and recovery](../evidence/circuit/pectoral.mp4) on the first Athens fence. The horse and rider are isolated against a plain background and the camera follows the trunk. The bit and jaw obscure part of the chest during the fold. The 32 frames were rendered on WebGL 2 in software and encoded at 24 fps. The run in tests/chest-film.mjs checks a clear round before replaying ticks 710 to 865.

The earlier chest flowed in one broad curve across the sternum. In the competition approach in horse1.mp4 around 1:22:21–1:22:22 the two shoulders read separately as the horse turns. The new surface rolls in at the sternum, out over each muscle and back at the groove towards the shoulder. A small amount of shading follows these folds in the skin. The form is an approximation. The clip does not establish millimetre dimensions.

Quality and Cinematic share the sculpt. Existing limb and muscle weights move the surface, including the roots of the Cinematic guard hairs. No new bones or extra surfaces are involved. The Performance mesh retains its lighter shape.

## Geometry checks

The guard test measured six Cinematic builds. In a band around 1.11 m, outer samples advanced 13.79–14.00 mm on average and the centre receded 9.90 mm. The difference between paired samples was under 0.15 mm. Every rest triangle retained a normal dot product above 0.92 relative to its source across the entire sculpt. Guard hairs stayed attached at 8,333 distinct roots on each horse. Measurements use the source position for region selection since the side sculpt can itself change the final width.

These tests leave skin sliding, chest compression under load and interactions between the elbows and torso open. The full standard regression suite passed on 0.10.127. The historical landing height check described in [tail flow](tail-flow.md) is separate from that suite.

WebGPU front-quarter captures at ticks 748 and 875 passed with 205 bones and the Cinematic hair layer. The additional balance survey on both reins completed 6,000 steady samples without an outward roll.
