# Athens under floodlights · 0.10.329

[WebGL2](../evidence/circuit/bank-footing-329/gl.mp4) · [WebGPU](../evidence/circuit/bank-footing-329/gpu.mp4)

In horse1.mp4 at 3241–3244.5 seconds the mounted pair casts shadows in several directions. At 5927.02–5928.32 the feet of the orange wings sit against a darker patch of footing. In our Follow view on bright sand one edge of each jump looked suspended.

Three secondary light banks now project the fixed parts of the Athens fences onto the grass and sand. Each bank has a separate coverage pass so that many overlapping slats cast a single silhouette. The game softens the result and blends it into the existing ground colour during arena preparation, including the texture used in pressed hoofprints. The moving horse and rider use the same three source positions. The main shadow map still handles falling poles. Separate flowers and moving rails have no secondary projections.

## Verification

The upper view is 0.10.328 and the lower is 0.10.329. The clips show eight samples of Thalia approaching and clearing the second fence on sand with the Performance preset. Each uses tests/traces/contact.json at ticks 1175–1259, every 12 ticks with the Follow camera running between samples. Both are 720 × 405 per view at 10 fps. Score, heading, event tick, draw counts and triangle counts matched in each pair. Total triangles were 2,721,762 in WebGL2 and 4,394,038 in WebGPU. Counting across frames, at least one channel darkened by five levels or more at 283,752 pixels and 286,323 pixels respectively. WebGL2 also shows small edge variations.

TypeScript, tests/fence-light.ts and tests/crosslight.ts passed, including 3,360 sunlight windows and 700 projected rays. Checks cover the three finite source positions, tilted geometry, hidden objects, detachable poles and clearing stale coverage.

Both guided Athens Schooling rides on grass cleared eight efforts in 46.10 seconds with no faults or reported browser errors. Run tests/present-ride.mjs --night with TIMING=1 and GL=1 or GL=0 against Vite. At 720 × 405 with render scale 0.72, Chromium SwiftShader submitted 119 WebGL2 frames in 48.32 s (2.46/s) and 55 WebGPU frames in 48.77 s (1.13/s). The 95th percentile callback intervals were 463 and 1,027 ms. Software playback was choppy. These counts measure submissions, and the comparison clips use sampled replay frames.

The additional load cost includes a 1080 × 1440 coverage raster, a scratch canvas and three filtered composites. Time that cost on a physical GPU, check browsers without Canvas filter support and review rail drops in slow motion under the lamps. Check the edges of the number blocks where the baked footprint meets the contact shadow.
