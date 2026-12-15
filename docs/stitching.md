# A continuous seam · 0.10.177

[Inspect the rider's clothing during a jump](../evidence/circuit/stitching.jpg). The first two rows show the rear view before and after the change. The next two repeat the comparison at an angle. The final two show the in-game Follow view in WebGL 2 and WebGPU. Read across for approach, lift, flight and a later bend at replay ticks 630, 666, 694 and 1815.

In horse1.mp4 at 1:23:37.2–44.5, the light breeches rise with the rider over two fences, then meet the saddle as the horse heads into shade. In horse2.mp4 at 1:11.9–15.9 the approach is almost directly from behind. That angle exposed a bright rectangular patch on our rider at takeoff. The previous central piece had a different surface angle and shading from the two thigh pieces.

Both thighs now start at the waistband, follow the pelvis and meet along a common seam. Paired vertices share positions and lighting normals. The fabric blends into the moving legs above the knee. The bottom of the jacket narrows under its free hem to keep it from showing through. Hip, knee, hand and stirrup targets remain unchanged.

## What was checked

The seat test checks the sewn edge across 600 pitch, roll and sweep combinations per detail setting. The largest gap was below 0.000001 mm and the paired normal dot products were above 0.9999999. The coat shape test checked 125,216 triangles in the jacket, vest and saddlecloth. The full fit test covered 19,340 ticks across six runs, including reverse seeks, dressage, jumping and cross-country. The Schooling knee angle at tick 675 was 122.89° in both settings.

The hem check now uses the actual circumferential vertex count, including the extra fabric rings on the full rider. Across 424 poses, none of 1,183,808 sampled hem vertices or triangle centres entered the corresponding upper leg by the test’s projected depth criterion. This test samples the free hem only.

The close views isolate the pair on a plain background using an inspection camera. The full WebGL 2 rider uses compact scenery. WebGPU uses Performance detail. Both are software renders. Check the jacket in longer turns, at steep terrain changes and in the dressage tailcoat. The fabric follows shaped rings and an analytic hem, so it can still intersect the saddle or other layers. The costume has no dynamic fabric simulation.
