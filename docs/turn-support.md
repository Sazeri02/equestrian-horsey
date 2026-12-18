# Planted shoes in a turn

The chestnut turns after the coin fence in horse1.mp4 at 6062.55–6066.55. The rider in horse2.mp4 at 35.55–39.55 brings the grey onto the water line and across the landing. They show the shift of weight over a supported limb. The broadcasts do not resolve the angle of the steel rim.

Previously the centre of a planted shoe stayed fixed while the toe and heel followed the turning body. Each leg now counters the change in heading at the 120 Hz riding clock. Rotation follows the terrain normal before the foot flexes. The pastern and leg IK follow the same frame. The unloaded limb eases back over 100 ms. The change only affects presentation. The optional transparent cross-country comparison horse still uses its body heading.

## Motion comparison

[WebGL2](../evidence/circuit/plant-345/ridegl.mp4) and [WebGPU](../evidence/circuit/plant-345/ridegpu.mp4) show 0.10.344 on the left and 0.10.345 on the right. The camera follows Thalia’s right front hoof on Athens Schooling grass in daylight at Performance quality. It tracks with the turning body, so the ground turns in the frame. Watch the three nail ends relative to the nearest grass. The local angle reaches −6.19 degrees at tick 3654, then the shoe lifts and straightens. The sequences cover ticks 3634–3662 every two ticks at a third of normal speed. Each half is 720 × 405 cropped to 404 high. The camera is an inspection view after the Footwork pass.

## Checks and limits

In the browser balance test, the worst travel of a bearing vertex during a contact fell from 10.394 mm to 0.0198 mm. The new test requires less than 0.1 mm. Peak vertical deviation stayed below 0.0092 mm. These are geometry measurements in the game. The four runs include both directions on flat ground and cross-country slopes, 6,000 steady turn samples and 9,050 supported shoe poses.

The replay test covers six recordings including backward seeks, half ticks and restart. Five held heading through every consecutive supported tick. The cross-country return trace reached the ±0.26 radian limit during a pivot. At the limit, the shoe turns by up to 0.0101 radian per tick with the body to avoid winding the leg further. The limit and release duration are estimates.
