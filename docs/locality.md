# Three views of Thalia · 0.9.47

In the comparison, watch the forelegs unfold before the first landing, the hind feet place new prints on sand and the tail clear the log at the water. Both sides play the same recorded controls at 24 fps. The second movie records an uninterrupted Guided ride with sound at its actual presentation speed.

## What changed

Adjacent faces now share more vertices in the order the browser receives them. meshoptimizer 0.22.0 by Arseny Kapoulkine (MIT) runs when preparing the models. It has no role during a ride. The script inverts the suggested vertex remapping, retaining the original vertex IDs and attributes. It compares the sorted lists of ordered triplets with duplicates, then verifies the digest of the whole file. There are still 18,000 and 80,000 triangles and 21 joints per horse.

One measure of reuse is the sum of distinct vertex IDs in consecutive blocks of 32 triangles. The compact model moved from 35,016 to 14,212 and the detailed model from 115,094 to 63,420. Actual GPU cache behaviour varies. The payload byte count is unchanged. The sum of gzip estimates rose by 30,219 bytes.

## Image comparison

Of 120 pairs, 119 matched on the complete PNG digest. At tick 670, one pixel differed by one level in two 8-bit colour channels. All pose, simulation, foot support, print count and geometry comparisons matched. This covers the compact model at 680 × 384. The detailed model passed the same triangle and attribute checks during conversion.

## Matched draw times

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2 through ANGLE SwiftShader at 680 × 384. Two Vite pages rendered in alternating order, old then new then new then old. Each view had four warm-up frames and 16 measured frames per pass. The timed loop advances five ticks, updates the scene and forces completion by reading one pixel. It excludes recording and initial loading. Values show 0.9.46 → 0.9.47 in milliseconds. Draw counts and triangle counts matched for all 224 paired samples.

| View | Median | p95 | Worst |
|---|---:|---:|---:|
| Approach | 118.6 → 104.5 | 144.4 → 129.8 | 274.4 → 133.6 |
| Turn | 94.1 → 87.1 | 108.6 → 101.8 | 111.7 → 102.0 |
| Landing | 101.8 → 95.6 | 139.8 → 109.5 | 258.4 → 271.3 |
| Grandstand | 92.6 → 85.2 | 109.6 → 96.7 | 112.2 → 99.9 |
| Dressage | 84.1 → 83.4 | 117.0 → 110.9 | 254.3 → 211.8 |
| Bank | 95.5 → 88.6 | 246.1 → 211.8 | 642.3 → 380.1 |
| Water | 111.5 → 117.4 | 217.8 → 136.2 | 252.1 → 141.6 |

At the water the median rose. Landing had a longer worst frame. The combined stadium sample had a median of 91.1 ms and p99 of 133.6 ms. These timings cover only a software device. The [release report](release.md) gives the wall-clock results.

## Reproduce

Start Vite on ports 5366 and 5330 for 0.9.46 and 0.9.47 respectively. For each checkout use npm ci followed by npm run dev -- --port PORT --strictPort. From 0.9.47 use the commands below. The pixel comparison requires NumPy and Pillow. Intermediate data goes in ../review.

    node tools/locality.mjs
    BASE=http://localhost:5366/ VERSION=track947 node tests/track-profile.mjs grandstand
    node tests/track-cost.mjs
    node tests/track-cost.mjs --field
    node tests/track-film.mjs
    python3 tests/track-pixels.py

To repeat the model conversion, copy the two original GLBs from the previous source into a separate folder and run MODELS=path/to/copies node tools/locality.mjs --write. The version check protects other sculptures. Both files produced from the 0.9.46 assets matched the shipped copies byte for byte.
