# A softer highlight on the riding helmet · 0.10.104

[Compare five instants during the Athens effort](../evidence/circuit/helmet.jpg)

The first row shows the earlier WebGPU shell. The middle and bottom rows show the revised helmet on WebGPU and WebGL 2. Watch the line of the crown against the stands, the trim at the peak and the highlight above the vents. These are 960 × 540 replay crops. The two renderers use different background effects.

The new crown passes through the same ten profile stations. Four subdivisions per interval and a horizontal tangent at the top round off the earlier facets. The piping follows that curve. The rear texture cut shares a normal and lands on an integer repeat. A single procedural tile controls colour, roughness and bump height, with a separate finish on the peak. Each side has seven dark inserts with a narrow raised rim. They suggest openings and do not cut through the shell. Performance and field riders keep the cheaper helmet.

## What moved

I checked the same 32 JPEG frames of the Close-up replay at 24 samples per simulation second, using Chromium software WebGPU. I measured absolute frame-to-frame change in 8-bit grayscale at x 455–524 and y 125–174, where the small sun reflection sits. The first woven sample averaged 3.55 levels. Reducing bump height and changing the thread spacing brought that to 2.74. The 95th percentile fell from 11 to 9. The old nearly featureless shell averaged 0.29. The new surface still has grain in motion. Movement, compression and changes of illumination all affect this measure. Check it again on physical hardware at native resolution.

Run `npx tsx tests/visor.ts` for profile orientation, UV wrapping, seam normals, texture filtering and blink coverage. To reproduce the sequence, run `GPU=1 OUT=../crown node tests/complexion.mjs` with BASE pointing at Vite. Use STILLS=1 for the five samples and omit GPU to compare WebGL.
