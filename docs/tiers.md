# Through the turn

Watch the seats as Thalia bends right towards fence four. Then follow her over the first vertical from Trackside. In the local review, select **Through the turn → Stands** to magnify the rows. Step across the camera change with **−** and **+**. The counter shows the scene’s total triangle count at the current simulation tick.

## What changes

Performance mode draws fewer faces on distant spectators viewed from the front. At the back of a block, shallow angles, close range or high magnification, the camera needs the original detail. The renderer checks the angle and the projected size of a metre at the block centre every time it draws. It selects the shorter index range when the front-facing dot product exceeds 0.67, distance exceeds 24 metres and the projected scale falls below 16 pixels per metre. This works when zooming on a paused replay and when the camera has a parent. Full detail is unchanged.

The two ranges share positions, colour and normals. A block of eight people in the front rows uses 202 triangles at distance and 562 nearby. In the rear rows the counts are 112 and 312. The people stay in their seats. Both presets counted 2,973 spectators for schooling, 618 for dressage and 4,351 for course C. These numbers describe the game. The occupied seats, roofs and open aisles remain an interpretation of the venue.

## Replay checks

The camera follows the turn from ticks 1660 to 1955 and returns to Trackside for ticks 466 to 761. Each sequence has 60 samples at five-tick intervals. The two builds matched at all 120 samples and nine additional views on the recorded fields except triangle count and time. This includes the 32-bit motion fingerprint and draw call count. The digest covers the horse, rider, reins and listener. A separate test checks rail reactions, return to rest and seeking in both presets.

Before video compression, a mean of 2,187 of 261,120 pixels changed per film frame. The largest difference involved 6,153 pixels. The mean absolute channel difference was 0.156 on a scale from 0 to 255. The 24 fps comparison plays renders of recorded states. Use the separate [live timing](release.md) to judge the pace of play.

## Completed render times in milliseconds

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2 and ANGLE SwiftShader with a 680 × 384 canvas. Both versions ran on the same machine with no other capture job. Each row pairs 0.9.31 with 0.9.32 in that order. Each camera used two sets of 16 renders per version, alternating versions in the order old, new, new, old. Each sample includes a synchronous pixel read. No screenshots were taken during timing.

| Scene | Mean triangles | Median | 95th percentile | Slowest |
| --- | ---: | ---: | ---: | ---: |
| Approach | 227,062 → 207,879 | 118.4 → 101.2 | 154.6 → 121.1 | 159.4 → 138.0 |
| Turn | 142,310 → 126,069 | 95.9 → 94.6 | 143.8 → 178.5 | 204.6 → 181.8 |
| Landing | 130,534 → 127,706 | 100.2 → 96.1 | 121.0 → 162.8 | 178.5 → 235.7 |
| All 96 | 166,636 → 153,885 | 106.4 → 97.8 | 143.8 → 138.0 | 204.6 → 235.7 |

The clearest improvement was on approach. The turn and landing had slower 95th percentiles. The worst landing took 235.7 ms. A separate run with competing CPU work reduced the combined median from 107.7 to 103.0 ms and increased the 95th percentile. The small samples and variation leave smooth frame delivery unresolved. No physical GPU results are available.

## Reproduce

Serve the previous source from studies/source-0.9.31.zip in the review archive and the current source with Vite on ports 5351 and 5330 respectively. Install each with npm ci. Run these from the current source with Chromium available.

    npx --no-install tsx tests/tier-range.ts
    BASE=http://localhost:5330/ VERSION=932 node tests/terrace.mjs
    BASE=http://localhost:5330/ VERSION=932 node tests/rail-crowd.mjs
    BASE=http://localhost:5330/ BEFORE=http://localhost:5351/ node tests/stands-cost.mjs
    BASE=http://localhost:5351/ VERSION=film932-5351 node tests/pace.mjs --film
    BASE=http://localhost:5330/ VERSION=film932-5330 node tests/pace.mjs --film

The review archive includes both sets of frame records under review/movie932-*.json, raw timings in review/stands932.json and review/concurrent932.json, paired images in screens/stands931 and screens/stands932 and the comparison in motion/tiers932.mp4.
