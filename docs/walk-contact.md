# The reins at a walk · 0.10.49

In horse1.mp4 at 1:24:43–1:24:48.5 the bay walks through the shadow, drops the head and then raises it. A distinct curve hangs below the bit as the rider changes contact. This inspired a looser walk. The footage gives no physical scale for the loop. The Athens game footage in horse2.mp4 is useful for camera motion but too distant for measuring the straps.

[Watch the same two seconds at 12 samples per second](../evidence/circuit/walk-contact.mp4). The old walk is above the new one. This is a side camera set up for inspection, using the Athens course, live pose code, Cinematic pair and compact stadium on software WebGL 2. The old walk held a constant 68 mm of vertical sag even as the bit travelled 139 mm vertically. The revised strap bends as the horse nods. The leather available between hand and bit decreases from 1.084 m to 1.016 m as the rider collects. These are tuning values. The solver rounds the limits as it approaches a straight line, keeping both anchors in place. The effect blends in from halt and out towards trot. Dressage retains its double rein contact.

## Measurements

Five seconds of the first horse on the Athens Challenge track, ticks 151–750. Each number is measured from the centres of the six vertices of each strap section. The length is the sum of all 20 spans. Sag is the vertical separation of the middle section from the line between bit and hand.

| Measurement in mm | Left | Right |
| --- | ---: | ---: |
| Previous length range at 1.5 m/s | 20.73 | 20.38 |
| Revised length range at 1.5 m/s | 0.68 | 0.68 |
| Revised sag at 1.5 m/s | 140.33–174.47 | 141.42–174.56 |
| Length range holding full collection for 196 ticks | 0.45 | 0.33 |
| Largest sag step including the aid | 3.08 | 2.91 |

Every sampled bit and grip position was unchanged on the free walk. The largest combined endpoint error at either strap was below 0.08 micrometres in model space. The first collected prototype limited sag too early, which left up to 16.94 mm of length variation. The revised limit gives room to follow the nod.

Use tests/walk-length.ts for 5,040 synthetic positions. With Vite running, use BASE=http://localhost:5330/ OUT=../walk node tests/walk-contact.mjs, then use another output directory and set COLLECT=1. MEASURE=1 skips the pictures. BASELINE=1 skips the new thresholds for comparison against 0.10.48. The checks include backwards seeks and held collection. No scores or physical steering parameters changed.

The curve still uses a fixed lateral bow. It has no inertia or collision solver against the neck. Check different neck widths and rein clearance on turns, gait transitions and when backing up. The straps look thick at close range and the gloves need a better fit. WebGPU and performance on native graphics hardware remain unverified.
