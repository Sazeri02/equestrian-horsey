# Grass under four banks of lamps · 0.10.320

Watch from the saddle on [WebGL2](../evidence/circuit/grass-320/gl.mp4) or [WebGPU](../evidence/circuit/grass-320/gpu.mp4). The first Schooling fence passes beneath the horse at normal speed. The [WebGL2 turn](../evidence/circuit/grass-320/trackgl.mp4) and [WebGPU turn](../evidence/circuit/grass-320/trackgpu.mp4) follow the grey in Athens Challenge at half speed. Earlier builds are on the left in all four clips.

The long broadcast follows a bay across the floodlit arena from 5861.55 to 5877.95 s. The lighter patches become especially visible in the low view of the turn. The approach and landing at 37.4–41.4 s in horse2.mp4 show how much of the chase view is ground. The previous game image had a saturated yellow-green cast and strong mottling that competed with the fence.

The four banks shine into the gaps between tufts from different directions. The game approximates that fill by reducing the contrast of the colour scan and the larger clumps at night. The cut fibres, normal map, individual blades and hoof marks retain their detail. The revised colour extends to cuttings. The adjustment is limited to Athens night jumping on grass. Sand, daytime and other venues retain their previous parameters.

## Compare the approach

The table averages twelve per-frame measurements from ticks 585–717 in steps of twelve at 720 × 405 in Performance. The earlier captures use 0.10.317. The reference samples the first eight seconds of the bay sequence at 1 Hz. These are different views, resolutions and compositions. The broadcast compression also reduces fine contrast.

| Source | Median display RGB | Local contrast |
| --- | --- | ---: |
| Broadcast | 95, 112, 38 | 1.70 |
| WebGL2 earlier | 83, 108, 29 | 4.51 |
| WebGL2 current | 88, 110, 36 | 3.31 |
| WebGPU earlier | 83, 108, 29 | 4.53 |
| WebGPU current | 88, 110, 36 | 3.33 |

Use pixels 59.5–95.4% down the game image and 8–64.6% down the reference. Keep green between 65 and 146, green above 1.015 times red and 1.34 times blue, and red above 1.24 times blue. Contrast is the standard deviation of the green channel after subtracting its Gaussian blur at radius two pixels. Ignore pixels where the similarly blurred 8-bit selection mask falls to 250 or lower. The game still shows stronger fine texture. View at native resolution before further tuning.

## Trackside and checks

Both full-detail sequences run from tick 2028 to 2184 in steps of twelve at 640 × 360. They start with the 0.10.316 turn, so the sky and rider also include intervening changes. Using the [near-ground mask](olive.md), the mean of the frame medians moved from RGB 80, 100, 30 to 82, 101, 31 on WebGL2 and from 85, 104, 38 to 87, 105, 38 on WebGPU. The two renderers still differ on the scanned surface. Inspect the blue return at low angles.

Both saddle sequences retained the previous triangle counts and framing at all twelve ticks. TypeScript, mowing, turf, clippings, summer patches and sward tests passed. The first version of the new test asked every competition to offer Athens floodlights and the course factory rejected the invalid option. The corrected test uses ordinary courses and checks the lighting selector separately across 160 combinations of venue, mode, light and surface.
