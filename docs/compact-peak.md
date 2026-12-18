# The rolled visor · 0.10.334

[WebGL2](../evidence/circuit/brim-334/gl.mp4) · [WebGPU](../evidence/circuit/brim-334/gpu.mp4)

In the competition close-up at 5995–5999 seconds of horse1.mp4 the peak becomes a thin line as the rider turns. Its lower edge crosses the eyes as the head dips. From the following camera in horse2.mp4 the change is largely hidden.

The Performance riding helmet now uses the same curved profile as the detailed peak. A narrow grey binding turns into a dark underside. Both renderers use the corresponding head-space shadow profile for the eyes and cheeks. The compact mesh shares the existing helmet draw. Cross-country still uses a separate cover and the old peak.

Each movie compares 0.10.333 on the left with 0.10.334 on the right. The 400 × 400 crops follow Elena in Athens with the rotated Close-up camera, ticks 793 through 892 of the first lesson in steps of nine. All 12 pairs per backend retained the same expression weights and draw count. The part adds 320 triangles to the mesh. The increase reported by the renderer was 320 on WebGL2 and 640 on WebGPU including repeated passes. The captures used software Chromium at 720 × 405.

The visor test checks thickness across the rolled lip, symmetric positions, finite areas, downward slope near the temples and the peak's centre against the shadow approximation. The outer parts curve more steeply than the centre. The shader test in tests/peak.ts and TypeScript also passed. The shadow still uses a soft ellipse. Check the eyes in stronger side light and from lower angles. The cheeks, mouth and angular neck strap remain visible areas for improvement.
