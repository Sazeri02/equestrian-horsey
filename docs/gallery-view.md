# Grandstand visibility

The WebGL 2 renderer tests short runs of consecutive triangles in the architectural shell and the seating structure. A visible run keeps its original indices and vertex attributes. A canopy outside the camera can still shade a rider. For structures that cast shadows, the renderer retains geometry inside either the camera or the directional shadow volume. If there is no unique shadow light, the entire seating structure follows the previous render path.

The check runs after the scoreboard relay has drawn. Each camera restores the original geometry and visibility after rendering. The WebGPU path is unchanged. This change concerns the buildings, steps and trusses. Animated spectators keep their own level of detail.

## Reproduce

Set BASE to the development server address including its trailing slash.

* Run `node tests/gallery-bounds.mjs` to check the non-casting outer shells in both detail settings across ten arenas, including portrait crops, zoom, a turn and a return to the starting camera. The check also covers 32-bit indices. Across 100 views, 2,627,000 of the 3,350,600 individual triangle tests were outside the submitted runs. Each omitted triangle was independently checked against the camera volume. The normal renderer already skips entire sections. These totals include those sections.
* Run `npx tsx tests/surface-view.ts` to test an off-camera shadow caster as the light moves out and back. It also checks the rotated group fallback and the existing terrain cases.
* Run `node tests/gallery-frame.mjs` to compare [complete WebGL 2 views](../evidence/circuit/gallery-view.json) at 680 × 384 with the new checks off and on in Chromium with SwiftShader. Both detail levels use the same recorded Athens ride, including the return to the approach. The test compares the uncompressed canvas via lossless PNG and checks restoration after every draw.

The ten complete frames matched pixel for pixel. The first trial clipped only the outer shells, saving zero triangles on the approach and on landing. Including the shadow-aware structural pieces reduced submissions from 8,897,562 to 8,834,878 across the ten samples, about 0.70%. The reduction ranged from 3,768 to 13,508 per frame. The largest gain was in Tactical view. This is a small reduction in total work. No frame-rate improvement has been established. Test additional venues in motion and measure both paths on physical graphics hardware.
