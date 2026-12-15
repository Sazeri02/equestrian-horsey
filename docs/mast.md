# Shadows in the corner

[Compare Athens on both surfaces](../evidence/circuit/mast.jpg). Grass is on the left and sand on the right. The first row shows the old corner on WebGL. Below are the new WebGL and WebGPU captures. The inspection camera looks into the far end while the horse is still by the start.

In horse2.mp4 at 39.1–42.3 seconds the grey lands over a white upright and passes across the irregular shadow of a lamp bank. The long projection is visible even before the horse reaches the fence. In the game the old daylight tower could cast a shadow only inside the small region following the rider. From farther away the corner showed just the broad shade of the stand.

The daylight towers have open mounting frames, three ribs and 18 lamp housings. The upper grid is at 21 m. The projected area uses the venue sun, the bank pitch and the yaw towards the centre. Of the four masts only one points a long shadow into the ring under these sun directions. The ground maps use the projected shade alongside the stand cover. The paved lane and turf blades use the same function. The map for the moving pair and obstacles follows the same ray. The indoor venues, dressage court, cross-country trail and night lighting keep separate lighting arrangements.

The projection test checks all six centre-row lamp centres and the lower pole against independent ray projections in each of the seven daylight jumping venues. The cover texture test samples every texel and checks the result within half an eight-bit step. The rail lighting, surface colour, grass and park tests also passed.

The fixed projection is an approximation. It ignores the thickness of the casings, the depth of the reflectors, and small ground height variations. The views use compact scenery in software Chromium. Verify moving edges and surface brightness around each bank on physical hardware.
