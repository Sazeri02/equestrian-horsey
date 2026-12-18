# Timber oxer at Athens

At 5748.95–5750.30 in horse1.mp4 the camera tracks a bay horse over two rows of brown poles. The side view reveals an open timber frame, trailing foliage, warm pots and bands of pale paint. The chase camera in horse2.mp4 at 37.3–39.8 shows how the rider can obscure the centre of a fence on approach. The timber oxer keeps the colour breaks visible on either side of the horse.

* [Follow on grass](../evidence/circuit/pergola-292/approach.mp4) compares 0.10.291 above with 0.10.292 below. The WebGL2 capture uses compact scenery. The ten samples have matching draw counts across builds. The clip steps 32 ticks on approach and 24 during flight, displayed at four samples per second.
* [Trackside on sand](../evidence/circuit/pergola-292/final.mp4) shows the lower detail WebGPU version at half speed. Both rides use the Athens Challenge under floodlights with the same clear ride through fence 2. The renders use software.

The design appears once on each of six courses. The test in tests/wings.ts checks the wing positions on both sides, including the posts at the front and back of the spread, and verifies release clearance of both poles at 240 Hz. Geometry and colour are merged into the existing fence batch. The wings are limited to 8,100 triangles together in Performance and 13,000 in full detail. The leaves remain static. The pots and rails have painted tones, with no fine wood grain or ceramic glaze. Physical GPU time is unmeasured.
