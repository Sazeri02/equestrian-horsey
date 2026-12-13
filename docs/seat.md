# Over the saddle · 0.9.16

In **Ride → Guided** start riding and tap **W** through walk, trot and canter. Tap **C** three times to watch from Trackside. On the descent, watch the hands go down the crest while the horse unfolds its forelegs. In **Replays** try the same line from Follow, where the change in the space between the rider’s shoulders and saddle is easier to see.

In the review archive open **review/compare.html#seat** at **Open**. Change between the earlier and revised ride, or set them side by side. The blue trace is 0.9.15 and the gold trace is 0.9.16. The shaded area ends one simulation tick after the second forefoot takes weight. To see that exact contact at tick 723, open **review/studio.html**, select **Rider and reins**, then **Second support**. Drag to orbit. The readout reports forward lean from vertical and the interior angle at the right elbow. Choose **Fold → Play ¼×** to see the sequence. The studio has neutral lighting and centres the subject for inspection.

## Reference and limits

The [viewing record](reference-ledger.md) gives the passages from both uploaded videos. The side view informed the order of hip opening and the second bend as the hindquarters come down. The moving rear view informed the timing of the shoulders coming back above the saddle. All reported distances and angles are from the game. The broadcast shows a higher effort, with different proportions, lens, speed and direction. The comparison does not estimate joint angles of the athlete in the broadcast.

The earlier upper body began to straighten too soon and changed direction at the second forefoot strike. In web/pair.ts the seat still follows the moving saddle. A separate inclination curve now connects the approach to the fold and receiving posture. Time in flight controls the amplitude. The slope contributes to the orientation. After touchdown the real landing event controls how the hip yields and returns to the canter beat. A short adjustment of up to 24 mm lets the pelvis continue down while the saddle slows. The hands receive a smaller share. The existing elbow and knee solver keeps the limb lengths and the reins terminate at the grips. All added terms can be evaluated in any tick order, including a reverse seek.

| Tick | Moment | Previous lean | Revised lean |
| ---: | --- | ---: | ---: |
| 675 | At the crest | 60.85° | 64.97° |
| 695 | Forelegs start to open | 42.04° | 53.06° |
| 700 | Opening | 35.14° | 46.51° |
| 716 | First forefoot | 29.16° | 28.16° |
| 723 | Second forefoot | 24.71° | 25.61° |
| 748 | Weight returns over the stirrups | 26.19° | 34.64° |
| 760 | Recovering | 17.78° | 27.72° |
| 784 | Canter | 9.22° | 9.22° |

## Tests and revisions

For each build tests/seat.mjs recorded 35,110 poses. It ran 100 efforts in five input streams at each of two mesh densities. It returned to four ticks in each of the resulting 200 windows and required exact reproduction. The revised full and compact rider samples agree. The sampled left upper arm and forearm measured 304 mm and 284 mm throughout. The 277 ticks of the first vertical in tests/reach.mjs also matched across revisions for the complete simulation array and the sampled neck, leg and tail measurements.

The speed check takes the difference between consecutive torso angles and multiplies by 120. To test for a sudden reversal, it measures how much that speed changes from one tick to the next. The touchdown test uses the landing tick and the two following ticks. Elbow movement uses successive positions in the frame that moves with the horse. Head and grip coordinates include the vertical path of the jump. See reports/seat-compare916.log, reports/seat915.log and reports/seat916.log.

| Largest observed value | Stadium before | Stadium after | Field before | Field after |
| --- | ---: | ---: | ---: | ---: |
| Opening speed, °/s | 190.53 | 161.69 | 181.42 | 156.59 |
| Speed change on touchdown, °/s per tick | 132.10 | 13.94 | 111.03 | 12.90 |
| Speed change through the whole effort, °/s per tick | 132.10 | 26.57 | 111.03 | 46.36 |
| Elbow travel, mm per tick | 37.77 | 36.16 | 44.05 | 39.05 |

The first trial improved the descent but raised the maximum torso speed at the first fence to 215.09°/s. The second reduced that speed and held the rider forward for longer. It also made the elbow move 43.31 mm in one tick on the faulted second effort. At tick 1293 it stopped moving almost instantaneously with the saddle. I introduced the small allowance for the pelvis and hands and measured 36.00 mm on that same tick. The largest stadium step now occurs on a different effort. See studies/seat-trialA.ts and studies/seat-trialB.ts and the trial logs.

The very first comparison marked a change in the last decimal places of a pre-jump elbow coordinate. Reordering the arithmetic changed the last few bits. I retained exact comparisons for simulation and same-build seeks. The cross-build check on the resting rider now reports the largest absolute error and requires it below 1e−10. It was 1.07e−14. See reports/compare-roundoff-initial916.log.

The seam and rein probes did not detect the sampled hem points inside the thighs or the sampled rein centres within the horse. These checks cannot exclude contact between samples or at the outside of the leather. The shoulder shape, gloved fingers, jacket folds, saddle compression and elbow silhouette still need review. The grip can travel about 58 mm per tick on the field. The model uses authored timing. It does not solve the rider’s balance dynamically. The live timings in [release.md](release.md) are essential when assessing fluidity.

## Reproduce

Use the previous source from studies/source-0.9.15.zip in a separate directory. Start its Vite server with npm run dev -- --port 5196 --strictPort. Serve this source on 5173 and run the following commands from the current source. The five recorded input streams live in tests/traces. The same scripts run against the two trees. The 0.9.15 output from tests/reach.mjs was retained from the previous run on 5173. The address below keeps the two servers separate for a new comparison.

    BASE=http://localhost:5196/ VERSION=915 node tests/seat.mjs
    BASE=http://localhost:5196/ VERSION=line915 node tests/seat.mjs --line
    BASE=http://localhost:5196/ REACH=../follow915 node tests/reach.mjs --check --film
    VERSION=916 node tests/seat.mjs
    VERSION=line916 node tests/seat.mjs --line
    REACH=../follow916 node tests/reach.mjs --check --film
    node tests/seat-compare.mjs
    bash tests/reach-film.sh ../follow915 ../follow916
    VERSION=916 node tests/rig.mjs
    VERSION=916 node tests/hair.mjs --check
    VERSION=916 node tests/landings.mjs --check
    VERSION=916 REQUIRE_CLEAR=1 node tests/strap.mjs
    BASE=http://localhost:5173/ VERSION=916 DENSE=1 CLEAR=1 node tests/hem.mjs
    node tests/fit.mjs
    node tools/studio.mjs

The studio build writes ../review/studio.html. For the following checks this file was staged in kit beside the comparison. The offline Firefox test opens the self-contained studio from disk. Chromium here blocked navigation to the local file, so the Chromium checks used localhost. The live game requires an HTTP server. See README for local serving and the optional offline installation.

    STUDY=http://localhost:4206/kit/studio.html node tests/studio.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers xvfb-run -a -s '-screen 0 1320x860x24' node tests/studio.mjs --firefox
    PAGE=http://localhost:4206/kit/#seat node tests/seat-page.mjs
    PAGE=http://127.0.0.1:4281/review/compare.html#seat node tests/seat-page.mjs
    PAGE=http://localhost:3000/kit/#seat node tests/seat-page.mjs
