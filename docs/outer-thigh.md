# The outer thigh during the jump

[Watch the comparison](../evidence/circuit/thigh-242/fold.mp4) · [Before](../evidence/circuit/thigh-242/before.jpg) · [After](../evidence/circuit/thigh-242/after.jpg) · [Full WebGPU view](../evidence/circuit/thigh-242/flight.png)

The fold above the hock came to a point when the horse tucked over Athens Challenge 7. It stayed visible when the arena was removed and the lights were changed. In the comparison the previous version is on the left and 0.10.242 is on the right. The clip shows the near hind leg on the 205-joint bay from ticks 6845 to 6965 at five-tick intervals, played at half speed. Both views use the same WebGL 2 replay with compact scenery. The stills isolate the rig at tick 6845.

The new shape uses the existing rotation signal from the femur and tibia. Displacements and the change in surface normals are computed once during setup. The skin and the fine hairs follow the same field. The leg solver, toe targets, skeleton and replay data stay unchanged.

The fit uses 24 mirrored stations across the back of each thigh. It balances lifting the point against changes in edge length over 60 Balanced poses and 148 Performance poses per hind leg. Earlier trials also changed the lower leg or compressed an edge below 10% of its original length twice on the Performance mesh. The final version starts above 816 mm in rest space and keeps a wider strip clear on the coarser mesh.

## Checks

The [measurements](../evidence/circuit/thigh-242/measurements.json) compare the same input on builds 0.10.241 and 0.10.242. The three numbers for each region are counts above 150% and below 50% of rest length, followed by the root mean square fractional length error. Each edge is counted once per sampled pose. The schooling check includes both leads and two approaches. The second check covers nine Challenge efforts in Athens, Rome and London. These runs informed selection of the fit.

| Detail | Schooling poses | Schooling samples below 10% | Challenge poses | Challenge samples below 10% | Challenge stifle RMS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Cinematic | 132 | 22 → 16 | 198 | 39 → 34 | 17.53% → 17.23% |
| Balanced | 132 | 7 → 5 | 198 | 7 → 6 | 17.09% → 16.78% |
| Performance | 132 | 0 → 0 | 198 | 3 → 3 | 17.10% → 16.82% |

Stifle stretch and compression counts fell at every detail level across both runs. Lower hind counts and RMS stayed unchanged. With BASE pointing to the development server, run the following commands.

```
HAUNCH=1 node tests/strain.mjs > ../school.json
node tests/haunch.mjs > ../challenge.json
node tests/haunch-check.mjs ../school.json ../challenge.json
SUNLIT=1 OUT=../sun node tests/ionic-ride.mjs
SUNLIT=1 FULL=1 GPU=1 AT=36,61,86,111,136 OUT=../gpu node tests/ionic-ride.mjs
```

Type checking and the pelvis test passed. Both renderers ran on SwiftShader. The 25-frame WebGL sequence and five WebGPU samples check the pose and lighting. They do not establish live frame rate. The hip still has a pronounced shelf and the lower edge of the thigh looks bulky, particularly as the forefeet land. Check the silhouettes on other horses against the side view in horse1.mp4 around 5369–5371 seconds and the rear view in horse2.mp4 around 58–60 seconds.
