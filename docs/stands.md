# Along the grandstand

In **review/compare.html#stands**, choose **Both** and play **Right turn**. At the board, look at the empty seats around the light stairway to the left. Then choose **Over the rail**. Switch between the versions with the film paused. The bright shirts under the roof have moved into shadow. The empty seats form patches across several rows. Use the ten camera views for a larger comparison and the two images of the spectators to check the reaction when a pole leaves its cups.

The [viewing record](reference-ledger.md) identifies the moving sequences in horse1.mp4 and horse2.mp4 used for this pass. The scale of the seating bays, the arrangement of the crowd and the shadows under the roof are interpretations. These totals describe the game only.

## What changed

- **web/seating.ts** keeps the attendance already assigned to each bay. It ranks groups of places using five overlapping areas, short groups in a row and an individual term. The score selects a fixed number of places. The seed and seat order are independent of the camera, game clock and detail setting.
- **web/venue.ts** puts each spectator on the seat, varies offset, size and lean, and shades the rows by depth and distance from the edge of the roof. A small cluster in one open section wears warmer colours. The program selects shirts independently of skin tone.
- **web/terrace.ts** gives distant spectators different shoulder heights, inclinations, arms, hats and props. Some hold a camera, some read a programme and some rest their hands in their lap. Near the rail, animated parts replace each block and the front rows follow the horse. The simpler bodies reappear as the horse moves away.
- **web/batches.ts** shapes and shades the seat shells. On software WebGL the existing static grouping is retained. The state of the horse, the judge, clock, course and replay controls are unchanged.

## Checks

The 384 layouts in **reports/places918.log** are synthetic. They use 64 seeds and six occupancies in a 14 × 15 grid. Each requested count, seat index, unique allocation and exact regeneration is checked. At 126 places occupied, adjacent places had the same occupied or empty status 78.74% of the time across a row and 68.78% between rows. There were 779 empty 3 × 3 windows across the 64 layouts. Windows can overlap.

At 143 points on the field in each of six configurations the test counted the near and distant models. The total stayed at 2,973 in daytime schooling, 4,351 at night and 618 in the dressage venue, at both detail levels. Returning to the starting point and tick restored the same transforms. In the full model ten sections reacted at tick 1350, then the response subsided. The earlier pose returned on a reverse seek. See **reports/standtier918.log**, **reports/rail-crowd918.log** and **review/tier-918.json**. The first rows, roof and distant rows are also available as native views.

Both films were sampled every five simulation ticks. In the full version the first 96 frames begin at tick 1660 and cover a 93.35° turn. The next 48 begin at tick 514 at the first fence. The compact version cuts after 60 frames and samples 60 frames from tick 466. The difference in cuts is intentional. Compare each version with its partner in the same film. All 144 full pairs and 120 compact pairs had matching state, pose and camera fingerprints. The renderer is WebGL 2 on SwiftShader. **reports/match918.log** and **reports/matchcompact918.log** include the ten full and nine compact still comparisons.

| Comparison | Mean calls before | After | Mean triangles before | After | School geometry change |
| --- | ---: | ---: | ---: | ---: | ---: |
| 960 × 540 full | 169.97 | 170.18 | 586,567 | 580,280 | −464,212 bytes |
| 680 × 384 compact | 135.59 | 135.54 | 131,107 | 136,117 | +1,620,380 bytes |

The compact mesh has more detail in the distant figures. The full mesh saves some triangles in the arms. The changes vary by viewpoint. The complete schooling scene uses 53,427,064 geometry bytes with full meshes or 20,360,912 with compact meshes. These estimates exclude driver overhead. See [release](release.md) for the live timings and the differences between the two types of recording.

## Live motion

For the earlier recording use motion/live-stadium917.mp4 from 16.96 to 60.96 s. For the new ride use motion/live-stadium918.mp4 from 16.52 to 60.52 s. The 25 fps recording repeats images. The centre of the picture changed in about 334 of 1,100 frame comparisons over 44 seconds. The median browser interval was 133.3 ms on this software renderer. The recording includes pauses between visible poses. The count in 0.9.17 was 327. The longest spacing between counted changes in 0.9.18 was 9 recorded frames. The counts are sensitive to the video encoder, the recorder and small movements. The captures are independent real-time rides, so these two counts alone cannot identify a cause.

The [recording method](flow.md) checks the centre of the camera view, outside the HUD. **reports/change918.log** includes four thresholds and **review/stands-live918.json** the detailed measurements. The reported count uses a threshold of one greyscale level on average. Run from the current source on the original filenames with the two films present.

    python tests/flow-live.py ../before918/live-stadium917.mp4 ../footage/live-stadium.mp4

The review archive contains these two films in motion/ with the second named live-stadium918.mp4. The script writes ../review/flow-live.json. The newer result has been renamed in the archive to preserve the previous run.

## Reproduce

Use the 0.9.17 source in **studies/source-0.9.17.zip** and the current source archive. Install the locked dependencies in both folders. Start the older server with the first command in its own shell, and use the second command in the current source folder. The tests run from the current source in a third shell. They use Chromium and FFmpeg. The script writes its results to the sibling review folder.

    npm run dev -- --port 5187 --strictPort
    npm run dev

    npx --no-install tsx tests/reservations.ts
    for rev in 917 918; do
      port=5173
      if [ "$rev" = "917" ]; then port=5187; fi
      BASE=http://localhost:$port/ VERSION=$rev node tests/terrace.mjs
      BASE=http://localhost:$port/ VERSION=$rev node tests/pace.mjs --stadium
      BASE=http://localhost:$port/ VERSION=$rev node tests/pace.mjs --stadium --film
      BASE=http://localhost:$port/ VERSION=$rev node tests/pace.mjs
      BASE=http://localhost:$port/ VERSION=$rev node tests/pace.mjs --film
    done
    VERSION=918 node tests/rail-crowd.mjs
    node tests/stadium-compare.mjs 917 918 --join
    node tests/pace-compare.mjs 917 918 --join

## Open review

The figures still reuse eight main shapes. The change between animated and distant models can be abrupt. Heads and expressions repeat too often in the front row, where the programme and camera variations are easiest to see. The pale steps and panels are clean and regular compared with the broadcast. The shading uses the fixed roof coverage. The game does not model a moving sun or individual audience shadows. The behind-horse view on this software renderer still misses too many intermediate poses during the approach.
