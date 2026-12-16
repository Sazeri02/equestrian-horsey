# Lifting into the blue gate

[Watch the takeoff](../evidence/circuit/hind-push.mp4) over fence 11 in the Athens Challenge. These 23 WebGL 2 replay frames span ticks 13133–13177 in steps of two, played at one third speed. The clip shows the loaded hind legs driving up beneath the rider. Compare the approach and rise in horse1.mp4 at 5175.2–5177.65 seconds and the combination from 5181–5186 seconds.

The previous animation held the trunk at its initial height and pitch through the first tick of flight. The next step lifted the poll abruptly. A small portion of the rise now starts during the final support phase of prepared arena jumps. The rider follows through the seat and wrists. The scored flight path and the foot targets are unchanged.

## Measurements

Serve the development build and run `BASE=http://localhost:5173/ node tests/launch-rise.mjs`. The test samples 28 poses around each of 21 clear takeoffs in one guided Athens Challenge ride. The table gives the largest absolute change in vertical travel between successive 120 Hz steps in millimetres per tick squared. Lower values here indicate less abrupt changes in upward speed.

| Landmark | 0.10.222 | 0.10.223 |
| --- | ---: | ---: |
| Poll | 56.15 | 21.56 |
| Bit | 57.91 | 22.41 |
| Croup | 23.00 | 13.93 |
| Withers | 45.50 | 17.44 |
| Rider face | 25.70 | 18.81 |
| Wrist | 14.30 | 12.07 |

The four rigid shoes stayed within 0.0001 mm of the simulation anchors. The skin near the pastern flexed up to 15.1 mm. The rig motion and takeoff checks also passed, including 277 paired poses and 30 replay seeks.

A keyboard ride cleared the first schooling fence in 3.67 seconds on both WebGL 2 and WebGPU. Both used software graphics. The live capture submitted fewer than two distinct frames per second on WebGL 2, so the slow replay cannot establish live fluidity. Check hardware performance, late jump aids and refusals separately. The old optional landing tail limits still need review against the competition footage.
