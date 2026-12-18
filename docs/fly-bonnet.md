# A fly bonnet for Sienna

In horse1.mp4 at 6027.41–6028.16, a chestnut turns toward the camera with dark green ear covers and a light binding that dips over the brow. In horse2.mp4 at 49.55–55.55 the ears remain visible above the grey during the approach. The second sequence guided the clear sightline over the poll. The new bonnet is specific to Sienna in Grand Prix jumping. Her green matches the rider’s usual silks. Other mounts and the Athens disciplines retain the uncovered forelock.

The knit follows ten sections over the skull. Two cords trace the lower edge. A separate pair of stretch covers replaces the inner cup and ear fringe, retaining each ear’s pivot, swivel and flexible tip. The forelock is tucked away. The sleeves intersect the cap at their roots and the fabric does not simulate tension between them.

| View | WebGL2 | WebGPU |
|---|---|---|
| Saddle | [Approach](../evidence/circuit/bonnet-339/seatgl.mp4) | [Approach](../evidence/circuit/bonnet-339/seatgpu.mp4) |
| Detail | [Moving around the brow](../evidence/circuit/bonnet-339/browgl.mp4) | [Moving around the brow](../evidence/circuit/bonnet-339/browgpu.mp4) |

Compare 0.10.338 left and 0.10.339 right, Athens Schooling at night on grass. Both views use the same contact replay poses at ticks 557–689, stepping by 12. The second lens travels from the front to the side with the saddle camera’s rider visibility setting. Each Performance panel is 720 × 405 with the final row removed. These 10 fps samples use SwiftShader and do not measure display performance.

The first fit let the browband pierce the knit. A later fit turned a triangle inward at the temple. After reshaping both areas the minimum outward triangle alignment was above 0.81 on both meshes. In the rest pose, 149 compact and 327 detailed browband samples intersected the test rays through the knit. All had at least 0.63 mm clearance. This test covers the upper part of the band, which remains visible along its lower edge. Inspect for movement at the roots in extreme listening poses and check the piping in direct sun. Type, bridle, attention, forelock and eye socket tests passed.

All 24 pose pairs retained identical ear rotations and tip commands. Over the sequence the two swivel ranges were 0.137 and 0.701 radians. The diagnostic counter after the detail view increased by one draw on WebGL2 and five on WebGPU with their respective render passes. The triangle deltas were −136 and +320. Measure live cost on hardware and consider merging cord materials.
