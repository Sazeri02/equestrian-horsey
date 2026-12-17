# Palms at open water · 0.10.263

[Follow before and after](../evidence/circuit/palms-263/banks.mp4) · [Portrait from WebGPU](../evidence/circuit/palms-263/bend.mp4)

The long competition in horse1.mp4 at 5471.55–5473.2 seconds shows the bay leaving shade through four palms. Notice how each crown points a different way and the plants rise out of broken stone. The chase camera in horse2.mp4 at 36.2–39.2 seconds keeps the white edge and the two flags easy to locate.

The new palm stems have overlapping courses of old leaf bases. The exposed cuts take more light, and the stems reuse the stone texture with an elongated projection to suggest fibres. The crowns vary in rotation and lift. These trees appear at Athens water jumps where the riding line and perimeter allow them. Low sprays of broad leaves grow among the finer tufts along open water at all venues. The stone faces, liner and white boards are unchanged. Each bank pair still shares one mesh.

The matched clip has 0.10.262 on the left. It uses compact scenery, the Cinematic bay and the WebGL2 renderer. The second clip uses full scenery and WebGPU. Both follow Athens Challenge effort 3 from tick 1591 to 1747 in 12-tick steps at 10 fps. These are replay samples on SwiftShader. Live speed and console-level visual quality remain open.

## Checks and limits

TypeScript and tests/planting.ts passed. The test covers 54 water layouts per detail setting, including six with palms. Across the layouts the smallest lateral gap for rocks and plants over the wind envelope remained 20.65 mm in compact scenery and 14.83 mm at full detail. The peak triangle count changed from 4,944 to 6,096 and from 11,700 to 12,596 respectively. The WebGL2 chase had the same draw counts in each of the 14 matched frames. The new leaves stay below 48 cm. No additional texture or light is allocated.

The fronds still read as folded strips in close views. The nearer crown briefly covers the legs before takeoff in Portrait. Trackside already hides the trees, retaining the low vegetation. Explore a selective solution for the nearer pair in Portrait so the trees across the pool remain visible.

The 0.10.262 regression suite passed in two runs. The worker stopped during the neck test, so the second run repeated the tests from withers through water spray, including the interrupted test.
