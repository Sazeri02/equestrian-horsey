# Worked turf

In horse1.mp4 at 6029–6033, worn tan patches interrupt the green near the grey arches. The other reference, horse2.mp4 around 40–43, has a much smoother surface with a long mast shadow. Keep the direction of the light legible while breaking up the exposed grass.

The turf map now mixes warm torn edges into the stronger slide marks between fences. The longest slides expose more roots. Overlapping imprints use the original green at each texel to limit how much darker or brighter the grass can become. This costs one temporary byte per texel during baking. Sand keeps its existing response. Physical footing and the moving blades still have separate lifetimes.

[WebGL2](../evidence/circuit/sod-340/ridegl.mp4) and [WebGPU](../evidence/circuit/sod-340/ridegpu.mp4) show 0.10.339 on the left and 0.10.340 on the right. Look by Thalia’s hind hooves just before takeoff. Athens Schooling, grass under floodlights, Performance, contact replay ticks 500–724 every 16 ticks in Follow, HUD off. The recordings show simulation time at 7.5 fps, 720 × 405 with one row trimmed. SwiftShader playback cannot establish hardware frame rates.

The draw and triangle counts matched at all 30 frame pairs. Before encoding, 2.41% of pixels changed on GL and 2.49% on GPU. The marks are concentrated at takeoff and landing. Between fences they remain subtle.

Repeating one fence 16 times on test grass with green 124 gave a final green range of 68–164 at both 12 and 20 texels per metre. Checks passed for turf, sward, divots, track wear, harrow, sand and types. In a shared CPU benchmark of divot painting, median times after one warmup and eleven timed repetitions were 8.2 → 10.9 ms and 30.9 → 29.9 ms for Schooling. Athens Challenge took 12.8 → 26.2 ms and 38.7 → 82.4 ms. Concurrent captures make these estimates noisy. Profile course preparation on hardware. The texture has no physical depth and live grass can still cover a worn patch.
