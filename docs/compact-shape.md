# Shoulder and flank on the Performance horse · 0.10.326

[WebGL2 comparison](../evidence/circuit/compact-shape-326/gl.mp4) · [WebGPU comparison](../evidence/circuit/compact-shape-326/gpu.mp4)

Look just behind the front leg and ahead of the stifle. In the competition footage at 5900.55–5904.55 seconds in horse1.mp4, the light breaks around these features as the bay turns. The rear view of the grey at 61–64 seconds in horse2.mp4 shows the roundness of the two hindquarters as the legs move underneath.

The left side shows 0.10.325. On the right the Performance mesh uses the detailed horse’s muscle contours and tint at 68% strength. At full strength a face expanded to 168% of its rest area. The lower setting is a compromise for the wider spacing between vertices. The muzzle and lower legs are excluded. The detail is sculpted in the rest pose before skinning. It follows the existing skeleton and shoulder motion. There is no simulation of muscle contraction.

The clips show Trackside at 720 × 405, cropped around Thalia in the daylight Schooling contact replay. Fourteen samples at ticks 1199–1355, spaced by 12 ticks at 120 Hz, play at 10 fps. Both renderers preserved heading, score, strike tick and triangle count at each sample. Across all frames 33,733 pixels on WebGL2 and 29,536 on WebGPU changed by at least five levels in a channel. Review the crease ahead of the stifle in extension, the still rounded chest and the stair steps along the silhouette at low resolution.

Run `npx tsx tests/compact-shape.ts` from the repository root. Across all six mounts, 4,736–4,841 vertices moved per mesh by at most 16.023 mm. Triangle area ratios were 0.7133–1.4438 and the smallest dot product between old and new unit face normals was 0.9245. Indices and skin weights matched. These checks cover the resting mesh. TypeScript, shoulder, tendon, guard and foot contact checks passed. Review the moving shape on a physical GPU and compare with other coats in low light. The captures here use SwiftShader.
