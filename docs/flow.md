# Rendering the stadium · 0.9.17

In the review archive open **review/compare.html#flow**. Choose **Right turn**, then switch versions. Watch the background sweep from right to left in the space between two canter strides. To see the takeoff itself, pick **Approach**. To compare the rider over the same part of the fence, use the two fixed-time views in **motion/flow917.mp4**. The live first-fence movies with audio are **motion/live917.mp4** and **motion/live-trackside917.mp4**. The [reference ledger](reference-ledger.md) identifies the specific passages watched in both uploads.

### Visible movement

Both full rides use the Guided line, three presses of W with a short walk before canter, then X for the left lead. Both clear eight efforts in 46.10 s. Independent keyboard timing, startup, the browser and video recording affect the elapsed times. Switching the recording in the player keeps time relative to the end of the file. It can put the horse a little ahead or behind. The recordings preserve repeated frames. Audio was captured on the browser output bus and aligned by end time. The alignment is approximate.

I measured 16.72–60.72 s in motion/live-stadium916.mp4 and 16.96–60.96 s in motion/live-stadium917.mp4. The camera region changed in 248 and 327 of 1,100 successive frame comparisons, respectively. The median interval between browser callbacks during the full ride fell from 183.3 ms to 133.4 ms. On this computer it still takes several frames of the recording to display a new pose.

A camera-region check measures change from one encoded image to the next. It uses the central 480 × 320 pixels starting at (240, 80), avoiding the four HUD panels. FFmpeg reduces the area to 120 × 80 greyscale samples. A mean absolute difference above 1 on the 0–255 scale counts as a changed frame. This estimate is sensitive to compression, small motion and the recorder. A moving image can be counted twice or missed. See reports/flow-live917.log for the same test at 0.5, 1, 1.5 and 2 and review/flow-live.json for every measured difference. The [release report](release.md) gives independent callback intervals, launch times and results.

### Identical inputs

For the isolated test I kept a tab open for each source release in Chromium 156.0.8078.79 under Linux x86-64 on ANGLE SwiftShader. Each used WebGL 2 with a 680 × 384 canvas, the Performance meshes, the same school input log, hoofprints and scoreboard. One tab rendered at a time. Each section starts with four untimed draws, then 16 draws five simulation ticks apart. I ran 0.9.16, 0.9.17, 0.9.17 and 0.9.16 in that order. Each time includes stepping, pose, board update, rendering and a one-pixel synchronous readback. These data are from the development server. No screenshots or video recording ran in the measurement loop.

| Section and ticks | View | 0.9.16 median | 0.9.17 median | 0.9.16 p95 | 0.9.17 p95 |
| --- | --- | ---: | ---: | ---: | ---: |
| First approach, 525–600 | Follow | 182.0 ms | 108.0 ms | 216.7 ms | 137.3 ms |
| Right turn, 1745–1820 | Follow | 144.1 ms | 95.1 ms | 167.9 ms | 106.9 ms |
| Landing, 678–753 | Trackside | 115.6 ms | 99.5 ms | 138.9 ms | 114.5 ms |
| All 96 draws per build | Both | 142.4 ms | 99.5 ms | 211.6 ms | 115.3 ms |

The combined median fell by 30.1%. The mean fell from 148.0 to 101.1 ms. The p99 and maximum went from 235.0 to 144.3 ms. These samples cover short, repeated pieces of the ride on one shared software renderer. The 30 and 60 fps hardware targets remain unverified. Warm ride samples omit cold shader compilation.

### Trade-offs

The high cost of thousands of very small instances was most visible on the stadium approach. On software WebGL the seat and tree buffers are built once per spatial block. Turf, pressed marks and torn soil use a reusable buffer for each material. Only the live portion is updated when a transform, colour or count changes. Normal directions use the inverse transpose for rotation with positive scale. The renderer retains the original material, UVs on mapped marks, colours, windings, lighting, shadow flags and static culling bounds. Hardware rendering retains instancing. The field has its own vegetation system.

| Schooling geometry | 0.9.16 bytes | 0.9.17 bytes |
| --- | ---: | ---: |
| Compact | 12,938,148 | 18,740,532 |
| Full | 29,253,780 | 53,891,276 |

These figures count backing buffers reachable from the render scene. Data retained by the simulation, original instance arrays used by the turf, transient buffers, the render target and driver allocations are outside these counts. The compact difference is 5.8 MB. The full difference is 24.6 MB. A close-up on the full version uses more memory. Profile sustained memory use on constrained devices before extending this change.

### What stayed the same

- The ordered corner test compares 2,742 submitted vertices. It checks position, transformed normal, colour, UV where sampled, culling bounds and buffer reuse, including a drop to zero and restoring a larger count.
- The 120 paired movie captures in motion/flow917.mp4 use 0.9.16 on the left and 0.9.17 on the right. The first 60 frames use Follow over ticks 1660 to 1955. The second 60 use Trackside over ticks 466 to 761 with an offset of −0.095 rad. There is one cut at 2.5 s. The comparison is silent, with 24 samples per second. Native timing of the live ride is separate.
- The simulation, joints, torso, hands, feet, rein endpoints and camera listener produced the same 32-bit fingerprints at every matched tick. Average submissions stayed at 135.59 calls and 131,106.72 triangles. The comparison checks the listed values and has the limitations of any finite hash.
- All 60 turn images were identical before video encoding. In five Trackside images, seven pixels in total changed by one level in at least one colour channel. Matching PNGs from eight further cameras were identical. In the remaining approach, 125 pixels out of 261,120 differed below the horse, within x 319–357 and y 296–337. The maximum difference was nine levels. The review archive includes all 18 additional PNGs, the two camera logs, the paired movie and per-frame comparison results. Rerun the capture scripts to obtain the 240 original movie PNGs.

### Reproduce

Use the source archive and **studies/source-0.9.16.zip** in the review archive. Run npm ci in each checkout. Serve the previous release with the first command and this one with the second, in separate shells. Run the remaining commands in the current checkout. The script defaults assume the system Chromium at /usr/bin/chromium. The Python image check uses Pillow and NumPy. Movie and recording analysis also use FFmpeg and ffprobe.

    npm run dev -- --port 5186 --strictPort
    npm run dev
    npx --no-install tsx tests/blocks.ts
    BASE=http://localhost:5186/ VERSION=916 node tests/pace.mjs
    VERSION=917 node tests/pace.mjs
    BASE=http://localhost:5186/ VERSION=916 node tests/pace.mjs --film
    BASE=http://localhost:5173/ VERSION=917 node tests/pace.mjs --film
    node tests/pace-compare.mjs 916 917 --join
    python tests/flow-pixels.py 916 917
    node tests/flow.mjs

With the review archive extracted next to the source folder, the recording check is as follows.

    python tests/flow-live.py ../the-last-stride-review/motion/live-stadium916.mp4 ../the-last-stride-review/motion/live-stadium917.mp4

For the live capture recipe see [release](release.md). The captured footage and reports come from the game browser. No user footage was embedded in the package.
