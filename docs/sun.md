# First contact

Open **First contact** in the local review. Choose **Hooves** and select **Left fore**. Step back one tick. The left forefoot is 5 mm above the grass and the right is 386 mm above it. Step forward. The left lands as the right comes down to 335 mm. Seven ticks later both are on the ground. The two panels share the same timing and pose.

This comparison uses ticks 656–775 from Thalia’s schooling ride. It shows one second of simulation at one fifth speed. The lower readout uses the simulation’s shoe centres and contact mask. It does not measure ground reaction forces. The live ride with game sound is a separate capture.

## Why the fence shadow moved

The sun follows a point five metres ahead of the horse. The earlier build moved it in steps of 62.5 mm along the world axes. The light looks diagonally across those axes. As the horse moved, a static rail shifted by a fraction of a texel in the shadow map. Repeated changes in the sampled edge made the shadow flicker.

The new projection works in the two axes of the light’s image plane. It rounds the target to the nearest texel on each axis, then moves the light by the same amount to hold the direction constant. The calculation uses the current map size, zoom and coverage and needs no prior frame. Changing the coverage itself can still change the image.

On Performance turf under WebGL, four depth comparisons give a bilinearly filtered edge. The previous three-texel filter spanned about 164 mm on the 28 m map, wider than the shoe. Other materials keep the standard filter. The narrow contact shade uses each shoe’s height above local terrain. It fades to zero by 165 mm. The body shade fades out by 650 mm of lift. The directional shadow remains during flight.

## Image checks

The fixed-camera test hides the horse and holds time and scenery steady at the first blue vertical. It shifts the light target by following 32 positions 50 mm apart. For each consecutive pair it counts pixels whose summed absolute change in red, green and blue is at least 6, before video encoding. Both captures use the same 680 × 384 view on software WebGL 2. The test isolates shadow stability. It does not estimate the number of changed pixels during a real ride.

| Measurement | 0.9.32 | 0.9.33 |
| --- | ---: | ---: |
| Mean changed pixels across 31 pairs | 23,185.65 | 0.87 |
| Largest fractional shift on the rail in texels | 0.42552 | < 0.0000001 |

The separate moving test uses revision 15 in both builds. All 120 hashes matched on the simulation state, joints, rider, shoes, rein ends and listener. The left and right forefeet landed at ticks 716 and 723. In the side view they still briefly overlap. The sharper turf shadow can show stepped edges, especially on thin poles. The sloping ground and deformed sand need further inspection at close range.

## Timing

Chromium 156.0.8078.79 on Linux x86-64, WebGL 2 on ANGLE SwiftShader, 680 × 384. The benchmark repeats the same archived schooling trace as the [previous study](tiers.md), revision 8. Only the new film selects revision 15 explicitly. Each entry compares the prior build with the current one in milliseconds. The isolated timed sections include a synchronous pixel read and exclude screenshots.

| Segment | Median | 95th percentile | Slowest |
| --- | ---: | ---: | ---: |
| Approach | 112.0 → 101.2 | 136.6 → 127.5 | 144.1 → 132.5 |
| Turn | 91.4 → 85.6 | 102.3 → 98.2 | 109.7 → 102.1 |
| Landing | 96.4 → 96.7 | 130.3 → 114.9 | 142.3 → 122.8 |
| All 96 samples | 98.0 → 96.3 | 130.3 → 116.4 | 144.1 → 132.5 |

The landing median barely changed. In a separate run that overlapped another benchmark at startup, overall median went from 108.4 to 105.5 ms and p95 rose from 185.9 to 246.5 ms. The slowest new landing there was 331.1 ms. Measurements are too variable to claim a consistent speedup. Both runs are included.

## Reproduce

Extract studies/source-0.9.32.zip from the review archive and the current source ZIP. Run npm ci in each and start the two Vite servers with npm run dev -- --port 5352 and npm run dev -- --port 5330 respectively. Run from the current source with Chromium and FFmpeg installed.

    npx --no-install tsx tests/sun.ts
    BEFORE=http://localhost:5352/ BASE=http://localhost:5330/ node tests/stands-cost.mjs --sun
    BEFORE=http://localhost:5352/ BASE=http://localhost:5330/ node tests/sun-film.mjs
    BASE=http://localhost:5330/ VERSION=933 node tests/pace.mjs

The uncompressed rail frames and recorded heights are in review/sun933/prior and review/sun933/now in the review archive. The film is motion/sun933.mp4. The timing records are review/sun933.json and review/concurrent933.json. Reports include exploratory runs with features isolated. Those diagnostic runs are separate from the benchmark.
