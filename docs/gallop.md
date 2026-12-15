# From canter into gallop · 0.10.115

[Watch the same inputs in Trackside](../evidence/circuit/gallop.mp4). On the left is 0.10.114. On the right, watch the poll between the ears descend as the leading foreleg receives the load, the nose extend and the rider close at the hip. The clip covers ticks 330 to 540 at six ticks per frame. It was assembled at 20 fps from the WebGL 2 Performance path with software rendering. We also checked ten individual Cinematic WebGPU views. The capture rate says nothing about live hardware performance.

The real competition approach in horse1.mp4 from 1h20m15s shows a rider shortening and giving the reins over successive beats before the water. The head lowers and reaches forward while the forehand carries the weight. The rear approach in horse2.mp4 around 11 seconds is useful for the rider's silhouette through a change of direction. These views guide timing and posture. The 9.5 m/s cross-country motion is an extrapolation.

## What to try

On the Attica cross-country course, use Trackside and accelerate from canter into gallop. Try changing lead on either side of that acceleration. Watch for abrupt changes in rein tension, a knee or shoe popping out, or the shoulder sinking just after the foot leaves the ground. On the jumping circuit, use the extended stride aid to see the beginning of the motion. The fourth gait is available on cross-country.

The gallop used to fade back to a simple head nod. It now continues the canter movement with a later downward reach, a more open jaw and quieter upper body. At speed the heel rolls around the front of the shoe. The estimate of shoulder reach now accounts for that pivot in ordinary cross-country strides. The rib cage also centres through suspension before a lead can change.

## Measurements

Run tests/gallop.mjs, tests/gallop-jump.mjs and tests/fast-ride.mjs with Node against Vite using BASE. The acceleration test and comparison clip move the gates in the simulation aside to isolate the straight. The clip retains the original scenery.

* On the first horse the low point shifted from 8% to 73% of the galloping stride, and the high point from 59% to 20%. The largest single-tick movement of the poll in the acceleration sample fell from 45.2 to 15.3 mm.
* Across both leads, six profiles and two detail settings, 72 full strides peaked over hind support and bottomed on the leading foreleg. Peak movements over one 120 Hz tick were 17.54 mm at the poll, 17.11 mm at the bit and 12.71 mm at the left hand. The lead change at tick 248 previously moved that hand up to 27.03 mm in the intermediate test. Centring the rib cage reduced that to 11.09 mm.
* In 210 Expert departure windows the 7,560 simulation and shoe samples had the same combined hash before and after. The 840 out-of-order seeks reproduced the measured hand and body transforms. Maximum hind support drift was 0.067 mm. Peak hand displacement on the takeoff tick increased from 12.61 to 13.45 mm. The largest single step of the hand over the entire departure window rose from 44.98 to 45.37 mm.

Watch the rapid hand movement early in flight and the return to a settled seat. The head and neck still move in linked rigid sections. The galloping legs need more varied recovery, and the open ground beyond the course still looks sparse. Live evaluation on a gaming GPU remains open.
