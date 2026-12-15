# Bright sand in Monaco · 0.10.176

[Compare the approach, jump, landing and turn](../evidence/circuit/white.jpg). The first row is WebGL 2 Cinematic at 0.10.174. The second is WebGPU Cinematic at 0.10.174. The last is WebGPU Cinematic at 0.10.176. A distant flower detail change also landed between the two builds. Look left of the horse in the first column. In the middle row the brightest grains almost merge into the ground.

The WebGPU Cinematic image now retains the bright end of the lighting range through blur, then compresses the peaks before display conversion. The curve starts at 0.59 in linear light. Colour approaches white gradually as the source gets brighter. WebGL 2 uses this shape on supported floating-point targets before blur and occlusion. The order still differs.

## Readback

Each value below is the percentage of pixels with at least one 8-bit channel above 250. The sand sample is a 240 × 140 rectangle starting at (80, 370) in the 960 × 540 approach frame, clear of the rider, flowers and moving shadow.

| Renderer | Four complete frames | Sand sample |
| --- | ---: | ---: |
| WebGL 2 | 1.55% | 2.92% |
| WebGPU before | 17.88% | 43.34% |
| WebGPU after | 1.48% | 2.76% |

The mean RGB of the patch changed from (244, 226, 179) to (238, 214, 171), matching WebGL 2 to one code value. These measurements used quality 95 JPEGs on SwiftShader. The near-white count only estimates the risk of losing texture.

In tests/gpu-lens.mjs the three actual lens modes render nine uniform patches each, from black to a peak of 16. All colour channels were within one value of the analytic output after sRGB conversion. The resizing, focus and edge checks passed. Replaying three Challenge courses also covered the darker Aachen horse and the Athens grass. Review live glare, night lamps, specular highlights in motion and draw times on physical GPUs. The direct render modes have no such postprocessing.
