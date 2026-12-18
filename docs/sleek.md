# Shoulder and hip highlights · 0.10.325

[WebGL2](../evidence/circuit/sleek-325/gl.mp4) · [WebGPU](../evidence/circuit/sleek-325/gpu.mp4)

In horse1.mp4 at 5900.55–5904.55 seconds watch the small highlight on the upper thigh as the bay turns and extends. In horse2.mp4 at 61–64 seconds the rump of the grey is lightest across the top. The colours and viewing angles differ but the shape of the muscle affects how the light travels across it.

The compact models now carry the same [per-vertex sheen field](polish.md) as the detailed horses. A slightly rougher base surface reduces the broad shine between muscle groups. The crest, point of the shoulder and upper thigh reflect more light than the grooves beside them. The grey keeps its softer response. One extra scalar per vertex is computed before the ride. The detailed models retain their settings.

Watch the top of the hip on the approach and the shoulder on landing. The previous view is on the left. The change is subtle. The chest and the area behind the girth still look smooth in profile.

## Checks

Each pair shows a crop from a 720 × 405 daylight Performance replay on SwiftShader. Trackside follows Thalia from tick 1199 in tests/traces/contact.json through tick 1355 in 12-tick steps at ten samples per second. The 14 pairs on each backend match on submitted triangles, heading, score and collision tick. Across the WebGL2 frames, 10,638 pixel samples changed by at least five levels in any 8-bit colour channel. On WebGPU the count was 4,836. These are offline comparisons.

TypeScript, tests/colours.ts, tests/variants.ts and tests/polish.ts passed. The last check covers all six horses at both source densities, verifies symmetric evaluation and checks vertex positions and the original mesh. Between 429 and 539 vertices on each compact source had a sheen value above 0.58. Review grey and chestnut in raking light, particularly at the shoulder crease.
