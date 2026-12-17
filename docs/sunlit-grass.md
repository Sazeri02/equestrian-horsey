# Riding into the sun

[Mounted approach](../evidence/circuit/sunlit-248/approach.mp4) · [Before](../evidence/circuit/sunlit-248/before.jpg) · [After](../evidence/circuit/sunlit-248/after.jpg) · [Stand shadow on WebGPU](../evidence/circuit/sunlit-248/roof.jpg)

The low shot around 5421–5426 seconds in horse1.mp4 shows a narrow band of bright yellow-green grass in front of a much cooler shaded strip. Watch the grey approaching the bright end of the arena in horse2.mp4 at 60–64 seconds for the view from behind the saddle.

Build 0.10.248 uses the angle between the viewer and the sun to approximate light transmitted through the grass on the competition surface. The effect peaks close to the horizon and falls away overhead or facing away from the sun. It scales the direct light, so cast shadows attenuate the response. Roof cover suppresses it further. The change uses the existing sun direction and cover mask. Individual grass meshes retain their earlier lighting in this build.

## Measurements

On the Athens schooling course, compare 720 × 405 compact renders of tick 748 with a 39° lens at 0.68 m, looking towards (16, 0.044, −13) from (13.15, 0.68, −10.6), then from the opposite side. The table shows mean changes in red, green and blue in the bottom 160 rows of the JPEGs relative to 0.10.247. These are image values after tone mapping and encoding.

| View | WebGL 2 | WebGPU |
| --- | --- | --- |
| Into sun | 8.41, 5.45, 0.71 | 8.43, 5.46, 0.70 |
| Opposite | 0, 0, 0 | 0, 0, 0 |
| Mounted, tick 525 | 2.70, 1.84, 0.22 | 2.70, 1.86, 0.21 |

All six matched views per renderer retained their draw counts and triangle totals. The mounted clip uses full scenery and samples ticks 525–627 every six ticks at 20 frames per second. The samples come from individual SwiftShader draws. Hardware frame times and temporal stability during live play still need evaluation.

Run the cover, mowing, sward, ground-light and sky-probe tests with tsx. Also check the sand approach and rear view on both renderers. The grass response is an approximation. Fine relief remains sparse beyond the immediate area of the horse.
