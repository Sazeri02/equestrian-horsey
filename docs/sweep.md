# The back of the thigh · 0.10.356

The bay in horse1.mp4 lands at 6160.65–6161.65 s. Watch the line from the dock to the hock as the feet come back under the body. In horse2.mp4 the grey gives a rear view during the final effort at 75.55–77.55 s. In the Trackside game camera, the bulge just under the tail seemed to hang back as the hind leg swung forwards.

Sixteen mirrored centres behind the thigh adjust the skin and normals with the existing stifle rotation on Balanced and Cinematic. The same signal drives the short coat. A trial that changed bone weights nearly doubled the number of heavily compressed upper thigh edges on Cinematic Schooling. This version retains all bone weights and the existing solver. It leaves Performance unchanged. The change in outline is small, particularly at game distance. Foot placement is a separate issue.

## Trackside on the approach

[WebGL2 Cinematic with compact scenery on grass by day](../evidence/circuit/sweep-356/playgl.mp4) · [WebGPU Balanced on sand at night](../evidence/circuit/sweep-356/playgpu.mp4)

Build 355 on the left and 356 on the right, Athens Challenge 12 ticks 14947–15045 every seven ticks at simulation speed. Both sets matched on source ticks, heading, score, draw calls and triangle counts. A mean 0.129% and 0.119% of pixels changed respectively before encoding. Both used software rendering.

## Upper hind leg strain

Each entry counts edges under half their rest length across sampled poses. Tests use Thalia. Schooling and the first three Challenge venues informed the fit. The other venues used a different timing grid with live shoe rotation.

| Set | Poses | Cinematic | Balanced |
| --- | ---: | ---: | ---: |
| Schooling on both leads | 132 | 16,646 → 14,504 | 3,769 → 3,230 |
| Nine Challenge efforts | 198 | 60,262 → 54,347 | 13,342 → 11,885 |
| 28 efforts in seven other venues | 616 | 190,174 → 171,027 | 42,118 → 37,496 |

Cinematic counts under one tenth of resting length went from 6 to 5 in Schooling and stayed at 26 and 90 in the larger sets. Balanced stayed at 0 and 5 in the first two sets and dropped from 16 to 15 in the last. The lower leg metrics were unchanged. Run the [same strain checks as 348](tuck.md). Type checking passed. The contour still has an abrupt turn below the rump when the leg comes far forward. Check the standing outline and the loaded hocks next.
