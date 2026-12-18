# The floodlit silhouette · 0.10.354

As the competition camera rises in horse1.mp4 at 6149.05–6152.05 s, the shadows under the bay run out in several directions. The side view after the coin fence at 6155.55–6157.05 s shows them changing shape as the rider turns. The chase in horse2.mp4 at 75.55–77.55 s gives a second check on the outline from behind.

Each of the three secondary masts now casts an ellipse for each rounded volume of the barrel, quarters, neck, head, rider and helmet. The projection uses the cone of rays tangent to the sphere. A distant lamp stretches the long axis away from the mast, keeping the width across the ray. The ear tips follow the moving ears. Each lamp still contributes a single silhouette. The directional shadow, floor material, mask dimensions, blur and lamp intensities are unchanged.

## Athens Challenge 12 at night

| Matched views | Mean share of pixels changed | Mean brightness of those pixels, before → after |
| --- | ---: | ---: |
| [WebGL2 Performance Tactical on grass](../evidence/circuit/beam-354/playgl.mp4) | 7.50% | 98.2 → 96.4 |
| [WebGPU Balanced Trackside on sand](../evidence/circuit/beam-354/playgpu.mp4) | 1.47% | 139.7 → 137.6 |

Build 353 left and 354 right. Both software renders sample the same clear ride every seven ticks from 14947 to 15045 at simulation speed. Watch the space beside the pair and behind the rider during takeoff. The difference is soft. Brightness uses weighted RGB levels in the uncompressed captures. Heading, score, draw calls and triangle counts matched at every sample.

Type checking and the crosslight and fence light tests passed. Across 4,608 points on the ellipse boundaries, the largest absolute error in the ray's distance to the sphere centre was below 4 × 10⁻¹⁴ m. The volumes themselves approximate the body. Limbs and tail still use strokes, and only the ground receives these three shadows. Profile canvas drawing and texture uploads on hardware.
