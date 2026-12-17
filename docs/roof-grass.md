# Daylight under the Athens grandstand

At 1:33:31–1:33:35 in horse1.mp4, the near grass stays dark green while the far side is bright. In horse2.mp4 at 37.5–41.5 seconds the smaller cast shadows are easy to distinguish from the ground. The old turf material tinted grass inside the Athens roof shadow and let much of the direct sun through.

The daytime Athens grass shader now blocks up to 94% of the key light on both the underlying surface and individual blades. Less blue is added to the soil in shade because skylight already carries a cool tint. The existing canopy and mast lookup also governs this term. The ambient lighting and the horse's own moving shadow remain separate. Sand, night and other venues keep their previous shaders.

[Chase camera comparison](../evidence/circuit/cover-278/approach.mp4) · [Matched view](../evidence/circuit/cover-278/match.jpg) · [WebGPU](../evidence/circuit/cover-278/gpu.mp4)

WebGL 2 shows 0.10.276 above 0.10.278, with the intervening spectator update included. It follows a guided clear Athens Challenge ride from tick 564 through 805 with Cinematic detail. WebGPU uses compact scenery and the same mount through tick 691. Frames are resampled to six per second. Check the palm tubs and the right wing of 1B against the darker turf.

## Measuring contrast

Use the median of each sRGB channel over unobstructed grass, then compute 0.2126 R + 0.7152 G + 0.0722 B. Divide the shaded value by the sunlit value. This is a comparison of screen brightness. Camera exposure, grass species, viewpoint and video compression differ.

| View | Shaded / sunlit |
| --- | ---: |
| Competition video | 0.465–0.494 |
| Previous WebGL 2 (0.10.277 still) | 0.773 |
| Revised WebGL 2 | 0.484 |
| Revised WebGPU | 0.476 |

In the 400 × 300 video samples starting at 5611.1 s one second apart, the 22 × 7 sunlit rectangles start at (284,166), (336,170), (351,175) and (341,167). Move each down 25 pixels for shade. The 640 × 360 game view at tick 691 uses 52 × 40 rectangles starting at (158,200) and (461,200). The shaded blues are still stronger in game.

TypeScript and the turf, cover, daylight, Athens lighting, sward, colour, sand, ground and fence light checks passed. The turf check covers both instanced and joined geometry.

Comparing 0.10.277 and 0.10.278, four of six common ticks had identical WebGL 2 submission counts. Tick 733 differed by one call and 8,842 triangles and 805 by 48 triangles. The two capture sequences sought different intermediate ticks. The shader adds no meshes, passes or texture reads. Check native frame times separately. These runs use SwiftShader.
