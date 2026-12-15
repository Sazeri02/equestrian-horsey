# Opening the hip over a fence · 0.10.33

[Watch the side-by-side jump at half speed](../evidence/circuit/opening.mp4)

The rider on the left is from 0.10.32. Watch the space between the visor and the horse’s mane on the right just as the saddle crosses the red and white rails. The difference is small. The rider begins to rise sooner and has less distance to cover in the last quarter of flight.

In horse1.mp4 at 1:19:58.96–1:20:00.38, the rider begins to open as the horse reaches down and stays looking forward through contact. In horse2.mp4 at 0:13.1–0:14.9 the jacket recovers its vertical silhouette as the grey lands. These passages inform the timing. All angles here refer to the game.

The change starts at 44.8% of flight. A quadratic curve starts the rotation, and a cubic segment meets the previous position and speed at 84.8%. The right panel uses a development render of this curve. The shipping calculation preserves the previous arithmetic order on the remaining flight interval to avoid even a rounding difference on landing. Both views use 20 frames from the Athens Challenge trackside camera, sampled at 24 Hz and played at 12 Hz. The video is silent. The software renderer uses the lighter scenery setting.

## Checks

For each replay the table shows the largest speed of rotation from halfway through flight to the last airborne tick, in degrees per second.

| Replay and landing tick | Earlier | Revised |
| --- | ---: | ---: |
| Schooling 723 | 209.15 | 181.51 |
| Contact 1293 | 196.99 | 170.13 |
| Cross-country 17339 | 202.21 | 175.53 |
| Cross-country 19063 | 196.90 | 170.97 |

Across 576 poses the largest change was 3.92° of torso pitch and 24.8 mm of hand travel between versions. The recorded simulation and shoe hashes and seat positions matched. All measured values outside the edited portion of flight matched. A different trial increased the peak acceleration of the elbow at tick 1293. That version was discarded. There is still a rapid change in the elbow around first contact, and the chest still rises very quickly at the end of recovery.

Run the new scripts from the source directory with the previous version on port 5373 and the new one on 5330. Both runs use the new probe.

```sh
npx --no-install tsx tests/opening.ts
BASE=http://127.0.0.1:5373/ VERSION=prior node tests/settle.mjs --opening
BASE=http://localhost:5330/ VERSION=next node tests/settle.mjs --opening
node tests/compare-opening.mjs ../review/receive-prior.json ../review/receive-next.json
TAIL=1 OUT=../flight node tests/flight-ride.mjs
```

The comparison uses the first 20 frames of camera 3. Hardware performance and native WebGPU remain unverified.
