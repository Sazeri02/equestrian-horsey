# Loading the sand

[The forefoot at ticks 716, 722 and 753](../evidence/circuit/sand-load.jpg) touches down, takes weight and leaves a lip of displaced sand. The first row shows the immediate stamp in the previous WebGL 2 build. The next two rows show the same contact under WebGL 2 and WebGPU with the new pressure curve. The close camera follows an Athens schooling replay on sand. The crops come from 720 × 406 software renders. Both source videos show grass, so sand depth and travel are estimates.

The jumping surface now takes a fraction of a stride to settle. At 120 ticks per second a landing develops most of its load within five ticks. The toe pushes material forward over the next part of stance. Travel reaches 17 mm at a fast landing and up to 5 mm during ordinary steps. The direction comes from the planted foot. Extra pressure tapers off at the open heel. Keeping contact time in the surface history makes the same deformation available when revisiting a replay tick. Dressage, distant flat prints, spray and the riding simulation retain their earlier behaviour.

## Checks

* In tests/sand.ts a sample 68 mm ahead of the centre went from 2.70 mm below level at touch to 16.25 mm below after five ticks. The raised lip reached 8.03 mm at 123 mm forward. The first cut over-compressed the open heel. The revised heel sample stayed within 2 mm of level.
* Run node tests/press-frame.mjs with BASE set to the development server. Across two mesh settings, 130 half-tick comparisons of three overlapping contacts gave identical heights and normals for continuous and restored prints. The 20,540 shared edge comparisons found no seam.
* The WebGL 2 sand playback test passed with a guided clear and no dry marks in water. The dressage surface test found no height or normal mismatch in 117,008 shared edge samples. TypeScript and all 1,320 Grand Prix entry checks passed.

The ridges can look too bright against the dark cast shadow. The material settles on a fixed curve. The shoe does not sink into individual grains and the distant decal does not carry the live shear. Small-scale relief and load timing still need comparison with real sand footage and hardware playback.
