# A moving shadow from the helmet

The sun shadow spans 28 metres. A 512-sample map covers almost 55 mm per sample, enough to make the shadow around the eyelids change abruptly. WebGL 2 now takes the moving skin position after expression morphs and casts toward the light in head coordinates. Two soft elliptical outlines approximate the peak and crown, using the same dimensions and weighting as WebGPU. The venue canopy still shades the whole direct contribution.

![Previous WebGL 2, corrected WebGL 2 and WebGPU in descending rows](../evidence/circuit/peak.jpg)

Athens Schooling, Cinematic close-up, ticks 635, 675 and 1815. [Watch the following turn](../evidence/circuit/peak.mp4) from tick 1780 through 2032, one rendered frame per six simulation ticks at 20 fps. This is a sampled replay, not a hardware performance measurement.

Across ticks 560, 635, 675, 695, 730, 1815 and 2000, the mean absolute RGB difference against the WebGPU frames fell from 25.97 to 10.10 on an eight-bit scale. Compare the decoded 832 × 468 JPEGs in the 72 × 57 rectangle starting at (412, 250). The fixed crop covers cheek and eye in the approach and shifts across the face during the turn. This measures local agreement only. Both runs used SwiftShader, with reduced scenery for WebGL 2. The WebGL 2 face is still brighter, the lower lip reads as a ridge, and the crown is only an approximate occluder.

The Performance rider was also inspected on Athens sand under floodlights. Run `npx tsx tests/peak.ts` for shader composition, with and without an expanded light loop, plus `npx tsx tests/daylight.ts` for depth weights and restoration. Check real devices at low sun and under multiple floodlights before acceptance.
