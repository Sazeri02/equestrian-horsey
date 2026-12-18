# Helmet under the lights

At 5756.3–5757.65 in horse1.mp4, a moving highlight defines a dark helmet. As the head tips forward, the short peak shades the eyes and the shadow moves across the upper nose. The earlier build caught a broad, pale reflection along the front. The detailed jumping helmet now has a darker weave, narrow shadows along the stitched panels and a shorter, downturned peak. Both renderers use the revised shadow footprint for this model. The simplified and cross-country helmets keep their original footprint.

[WebGL2 comparison](../evidence/circuit/peak-293/compare.mp4) shows 0.10.292 left and 0.10.293 right. [WebGPU Rider close-up](../evidence/circuit/peak-293/rider.mp4) shows the same eleven poses on the new build. Both use the Schooling replay under lights, Cinematic character detail with compact scenery, every twelve ticks at half speed. The WebGL2 triangle and draw counts matched at all eleven ticks.

At tick 604, mean RGB channel level in a fixed patch of the crown fell from 60.7 to 47.0 on a 0–255 scale. In the bright patch on the peak, the 95th percentile of the per-pixel channel mean fell from 201 to 130. The WebGPU samples measured 47.0 and 127. These are rendered image checks in software at 720 × 405, using rectangles [305,426) × [108,172) and [401,463) × [180,194). Camera exposure and broadcast compression preclude a direct radiometric match.

The visor test checks the rear seam, dye range, brim slope and edge position. The expression suite covers all three riders at both resolutions. The shadow is an approximation based on two ellipses. Side lighting, real hardware timing and close-range appearance in motion still need review.
