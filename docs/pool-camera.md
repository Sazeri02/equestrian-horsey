# The approach to water · 0.10.265

[Comparison in WebGPU](../evidence/circuit/lens-265/rise.mp4) · [Compact scenery in WebGL2](../evidence/circuit/lens-265/compact.mp4)

The crossing in horse1.mp4 at 5471.55–5473.2 seconds shows how the near crown can mask the horse from the side. The chase in horse2.mp4 at 36.2–39.2 seconds keeps the takeoff clear. In the previous Portrait view the player could lose the horse’s legs and half the saddle to the same near palm.

In Portrait the camera now starts rising 14 m from the middle of the Athens pool. It reaches 88 cm above its normal path at 5 m. The height curve eases in and out with zero slope at both limits. The lens remains aimed at the same part of the horse. The plants stay in the scene, including their shadows. The other cameras and venues are unchanged.

The comparison has the former camera on the left and new camera on the right. Both clips use the bay at Athens Challenge effort 3 from tick 1591 to 1747 in 12-tick steps, played at simulation speed. These are offline samples in Chromium with SwiftShader. The new view sacrifices some of the background stands as the camera looks down.

## Clearance

Run tests/water-lens.ts with tsx. On the six Athens courses with open water it casts rays at the wind-deformed bank mesh from a simulated 30 Hz Portrait camera. Each sample checks all four hoof centres and two nominal points on the chest and head. Across 7,056 rays and both detail settings, 276 intersected a bank before the change and zero after. These points cannot guarantee the whole silhouette stays visible. The survey uses the guided line, standard tilt and no manual orbit.

An additional 120 Hz check of Challenge ticks 1550–1795 included approximate toe and heel offsets. On the 3,444 rays per setting the original camera hit foliage or rock 224 times in full scenery and 73 times in compact scenery. With 35.5 cm lift there were still 17 hits at full detail. At 71 cm there were zero in both. The chosen lift adds some clearance for changes of angle.

TypeScript, tests/water-lens.ts, tests/portrait-lens.ts and tests/trackside.ts passed. Across 43,828 Challenge samples at ten stops, the maximum vertical step in the 30 Hz camera test was 8.0 cm. No sampled hoof centre went out of frame across the five tested Portrait aspect and transport settings. Test narrow displays in real play.
