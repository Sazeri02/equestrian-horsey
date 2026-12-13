# Riding the canter · 0.9.21

Choose **Ride → Guided → Start riding**. Press **C** three times for Trackside, then tap **W** three times. Watch the rider’s belt above the saddle as the horse takes weight on the leading foreleg. The elbow opens and closes while the upper body stays quieter. Use Follow to see the shift towards the leading side.

In the extracted review, open **review/compare.html#hips** and switch between **Hind beat** and **Overlap**. The same input drives both versions. Each camera shows 70 frames from a WebGL 2 replay at full detail with one frame every four simulation ticks. **#ride921** shows the actual pace of live play with sound.

## What moves

The hips used to rise and fall over a single point in the saddle. Now the hip centre rolls forward through diagonal support and comes back into suspension. The leading hip comes forward and the line through the hip joints tilts as the legs take weight. The upper body turns slightly the other way. Both knees are solved back to the original stirrup positions. No changes were made to the competition simulation.

The direction follows the selected lead. The lateral movement and its first derivative go to zero where the simulation switches leads. As in the previous poll study the effect fades out towards gallop, leaves formal dressage alone, eases away through the first 23.2 percent of flight and returns over 0.42 seconds after contact. These are authored trajectories. The pelvis has no independent dynamic mass, and the jacket still bends mostly at its hem.

## Measurements

These are game coordinates for the first complete stride over ticks 394–467 at 6 m/s. Hip travel is measured in the saddle frame. Shoulder and head travel use the horse’s moving origin and level axes. All distances are peak to peak. They are useful for comparing the two builds, not for estimating anatomical distances from a broadcast.

| Landmark and direction | 0.9.20 | 0.9.21 |
| --- | ---: | ---: |
| Hip centre, forward | 0 mm | 44.00 mm |
| Hip centre, lateral | 0 mm | 9.00 mm |
| Hip centre, vertical | 60.00 mm | 61.56 mm |
| Shoulder centre, forward | 53.94 mm | 12.00 mm |
| Shoulder centre, lateral | 0 mm | 3.72 mm |
| Head, forward | 60.61 mm | 21.95 mm |
| Head, lateral | 0 mm | 1.43 mm |

A change requested at tick 305 took effect at tick 320. Across 1,144 poses on both leads and both detail levels, leg and arm segment lengths stayed constant. The heels retained their saddle coordinates. The lateral displacement and hip rotation reversed with the lead. A separate comparison over ticks 344–830 reproduced all 487 simulation states, poll and shoe positions and 22 out-of-order seeks. The hands matched up to and including the landing. The arm reach limit moved the grips by up to 0.438 mm on ticks 724–732. The maximum occurred at tick 730. All compared landmarks matched over ticks 652–723.

The broader seat test included 200 jump windows across five rides and two mesh densities, 35,110 sampled poses and 800 reverse seeks. The clothing test checked 2,080 poses. No tested hem vertex or triangle centre entered the thigh. The strap test checked 17,316 points along the rein centrelines. A further 6,000 steady turn samples on the flat and across a slope showed average rider lean towards the inside of each turn. The flat turns averaged 8.04° of body roll with about 4.03° of rider lean. The largest rim shift was 10.4 mm. These are sampled checks with gaps between poses. The largest hand step on the cross-country line occurred seven ticks after takeoff. Between ticks 39952 and 39953 the glove travelled 58.4 mm in the moving horse frame. The next pass should examine the slope and shoulder movement at that fence.

## Reproduce

Install the current source and the earlier copy from studies/source-0.9.20.zip in separate directories. Serve the earlier checkout with npm run dev -- --port 5220 and serve the current one on 5173. From the current directory with Chromium and FFmpeg available, run the following.

    BASE=http://localhost:5220/ node tests/hips.mjs --baseline
    node tests/hips.mjs
    node tests/seat-path.mjs
    VERSION=921 node tests/canter-leads.mjs
    VERSION=921 node tests/seat.mjs
    VERSION=921 node tests/rig.mjs
    VERSION=921 node tests/balance.mjs
    VERSION=921 node tests/carriage.mjs
    VERSION=921 REQUIRE_CLEAR=1 node tests/strap.mjs
    BASE=http://localhost:5173/ VERSION=921 CLEAR=1 DENSE=1 node tests/hem.mjs
    node tests/fit.mjs
    BASE=http://localhost:5220/ REACH=../approach920 node tests/canter.mjs --film --check
    REACH=../approach921 node tests/canter.mjs --film --check
    bash tests/reach-film.sh ../approach920 ../approach921

The close-up crops the side frame to 320 × 180 pixels for each rider. The review archive includes review/hips-920.json, review/hips-921.json, review/seat-path921.json, reports/path921.log and motion/hips921.mp4. The previous canter study covers the neck movement. See the [reference ledger](reference-ledger.md) for the exact moving sequences inspected.
