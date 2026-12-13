# Ground in view · 0.9.36

Open [the comparison](http://127.0.0.1:8008/kit/#drawRide) after [restoring the review](../evidence/README.md), or open review/compare.html in the review download. The counter below the clip reports triangles submitted for each frame. Choose Hooves to magnify the ground or use the frame controls to pause on the bank. The clips play at simulation speed with cuts at frames 40 and 80. [The live ride](http://127.0.0.1:8008/kit/#arenaRide936) preserves the timing and audio from the recorded browser session.

## What changed

On software WebGL in Performance mode, including automatic selection, the renderer now checks small groups of ground triangles against the camera frustum. It skips groups entirely outside the view and submits surviving triangles in their original order. Checks are limited to marked, unrotated, translated ground grids that do not cast shadows. Changes to the field update the bounds. Sand uses the original floor indices to cover places that can be temporarily replaced with individual hoof impressions. Each draw restores the full meshes, including when the render throws. The riding model, controls, camera paths and sound are unchanged.

## Frame comparisons

Each row covers 40 consecutive frames at 24 fps sampled every five simulation ticks. Counts include the entire rendered view, including the horse, rider and scenery.

| View | First tick | 0.9.35 triangles | 0.9.36 triangles | Reduction |
|---|---:|---:|---:|---:|
| Trackside schooling | 605 | 5,076,100 | 4,710,000 | 7.2% |
| Dressage, following | 4,030 | 5,736,730 | 4,843,870 | 15.6% |
| Water entry, following | 21,255 | 7,582,826 | 6,394,126 | 15.7% |
| All frames | | 18,395,656 | 15,947,996 | 13.3% |

All 120 pairs matched on PNG SHA-256 before video encoding, state and pose hash, contact mask and sand mark count. The court reached 48 active marks. Nine further views including night, bridle and bank also matched byte for byte. These samples constrain regressions without establishing full visual accuracy. The [reference ledger](reference-ledger.md) separates observations from the uploaded films and the game checks.

The geometry test checked 33 configurations. It examined 1,780,508 omitted triangles and 733,084 retained triangles, including changes in detail, aspect ratio, ditch visibility and temporary sand holes. Every omitted triangle had zero area or lay outside the frustum. This test includes fully hidden tiles that Three.js could already skip. The table above uses actual renderer counts.

## Timing

Chromium 156 on Linux x86-64 used SwiftShader, WebGL 2 and a 680 × 384 canvas. Each scene has 32 measured draws per build in two passes. The order was previous, current, current, previous. Synchronous pixel readback completes the draw before measurement ends. Timings are milliseconds. Lower values mean shorter waits.

| Scene | Prior median | New median | Prior p95 | New p95 |
|---|---:|---:|---:|---:|
| Approach | 110.6 | 111.7 | 129.5 | 154.4 |
| Turn | 87.9 | 92.1 | 101.4 | 107.2 |
| Landing | 103.1 | 93.7 | 155.3 | 113.2 |
| Sand | 91.8 | 86.1 | 107.7 | 189.2 |
| Bank | 92.4 | 89.5 | 148.7 | 133.8 |
| Water | 128.2 | 121.2 | 170.9 | 192.2 |

Across 96 draws of the three schooling scenes the median went from 101.3 to 99.1 ms. The 96 sand and field draws went from 96.4 to 94.9 ms. The slowest schooling draw increased from 189.4 to 318.3 ms. The approach and turn were slower and several tail times increased. The additional CPU work and machine load may affect these short runs. The measured geometry reduction does not establish a reliable frame rate gain. See [the release record](release.md) for real-time play. Hardware GPU results remain unverified.

## Reproduce

Use the two source trees from the current source ZIP and studies/source-0.9.35.zip inside the review ZIP. Run npm ci in each tree and serve Vite on localhost ports 5355 for 0.9.35 and 5330 for 0.9.36. Use separate terminals. From the new tree, with Chromium and FFmpeg available, run

    npx --no-install tsx tests/surface-view.ts
    node tests/draw-film.mjs
    node tests/draw-cost.mjs
    node tests/draw-cost.mjs --field
    BASE=http://localhost:5355/ VERSION=935 node tests/pace.mjs
    BASE=http://localhost:5330/ VERSION=936 node tests/pace.mjs
    for file in ../review/pace-936/*.png; do cmp "$file" "../review/pace-935/$(basename "$file")" || exit 1; done

The review ZIP contains per-frame readings and four pairs of original images in review/draw936, the film in motion/draw936.mp4, timing records in review/draw936.json and review/field936.json, and the nine additional image pairs in screens/draw935 and screens/draw936. Regenerating the film writes all 240 images. Exact images and timings can vary with driver and machine.
