# Balance over the first forefoot · 0.10.55

[Compare the rider in Athens](../evidence/circuit/receiving.mp4). The previous rider is on the left, the new one on the right. Watch the relationship between the shoulder and the pommel, then look at the bend in the elbows. Both are cropped from the same Athens Challenge jump on Cinematic software WebGL 2 with compact scenery. The 14 poses are spaced 50 ms apart and play at half speed.

The riders in horse1.mp4 use different approaches. At 1:19:59.16–1:20:00.46 one opens early, takes the landing and folds forward again. At 1:24:19.05–1:24:20.45 the second stays closer to the neck as the bay comes over the forefeet. The horse in the game was pitching forward while the rider sat up almost straight, then closed the hip abruptly.

The rider now keeps more forward inclination through contact on longer and faster jumps. The response starts after the crest, stays steady across first support and eases away by 253 ms. Cross-country retains a smaller adjustment on banks. The elbow takes up some of the shoulder travel. In the first test the hand moved as much as 44 mm from the previous grip across four example jumps. The rider still needs a better response to very short impacts and a wider range of individual styles.

## Matched course runs

Four landings per Challenge course, ten venues, six mounts and both surfaces produced 3,840 paired samples. The input state, foot matrices, pelvis and boots gave matching hashes at every tick. The start and end of each window included 609 unchanged samples overall. Rewinding to five points per landing reproduced the recorded pose.

| Measure in the landing window | 0.10.54 | 0.10.55 |
| --- | ---: | ---: |
| RMS rotation speed of hip to face line, degrees/s | 120.95 | 93.97 |
| Peak rotation speed, degrees/s | 230.37 | 203.65 |
| RMS head acceleration, m/s² | 29.66 | 28.39 |
| RMS grip acceleration, m/s² | 34.03 | 33.17 |
| Peak head acceleration, m/s² | 80.09 | 80.73 |
| Peak grip acceleration, m/s² | 107.48 | 109.34 |

These are finite differences at 120 Hz in the travelling horse frame. They describe visual motion, not measured loads on the rider. The last two peaks increased. Inspect individual landing ticks and the next two strides on hardware. The hip to face line tilted forward an additional 7.26–9.94 degrees at first support. Grip position changed by at most 20.66 mm across these 40 landings. The elbow ranged from 83.11 to 132.06 degrees. Rein endpoints stayed within 0.001 mm of their targets. The coat hem probe found no thigh entries in 424 sampled poses.

Run the new scripts against each Vite build, using the same scripts for both. The fit and hem tests also exercise schooling, dressage and cross-country.

~~~sh
BASE=http://localhost:5354/ OUT=../before.json node tests/arrival-balance.mjs
BASE=http://localhost:5330/ OUT=../after.json node tests/arrival-balance.mjs
node tests/compare-receive.mjs ../before.json ../after.json
BASE=http://localhost:5330/ node tests/fit.mjs
BASE=http://localhost:5330/ node tests/hem.mjs
~~~
