# After the ditch

Open **review/compare.html#gatherRide**. Select **Side by side** and **Hind hooves**. Compare **Suspension**, **Hind contact**, **Takeoff** and **Release**. Choose **Trackside** for the whole pair and **Follow** for the line through the flags.

To ride the question choose **Training → Cross-country school → Ditch and fork**. Choose the linked line, Sienna and Expert. Gallop towards the ditch and use Space for each effort. Aim for the wider second set of flags. The recorded trial uses a steering trace, a pace input of −0.32 inside 21 metres of the selected fence and a manual request inside 6.8 metres. The separate real-time keyboard recording with game sound is at **#fieldRide926** on fence 20.

## What changed

On the Expert cross-country approach, the planner targets 0.20 cycles after the outside hind strike. The tempo adjustment can reach 8.8%, below the 9% limit in Club and Guided. It changes by at most 0.62 per second. A penalty on changes from the present tempo favours keeping a rhythm through the turn. The earlier planner targeted 0.23 cycles and allowed 7.5% correction.

When the rider asks at a gallop, the horse can bring the hind swing forward or extend support in the last half stride. The shift is at most 0.058 of a cycle, about 31 ms at 1.86 strides per second. It fades in over 0.21 seconds after the request and falls away when two candidate strides are equally close. A loaded hoof retains its ground anchor and reach limit. The horse still needs a request in Expert. Scoring, course layout and the committed flight rules are unchanged. New rides use revision 12. Saved rides keep their original simulation revision.

## Results

In the paired test, **825 rides** covered 1,936,671 ticks in each version. All 720 rides with requests finished. The other 105 withheld the request and met the same refusal. Fence selection, approach distance, offset, request timer, non-hoof events, penalty and time agreed. Hoof sounds and footfall times can change. The test includes all three horses, direct and wide approaches and changes of pace. On the 1,185 takeoffs, hind contact at commitment rose from 1,178 to 1,185. These counts use the simulation contact mask.

| Horse | Fence | Line | Pace input | Tick | Previous clearance of lower hind hoof |
| --- | --- | --- | ---: | ---: | ---: |
| Sienna | 5 | Wide | −0.32 inside 21 m | 1209 | 95.5 mm |
| Sienna | 5 | Wide | −0.18 throughout | 1206 | 15.4 mm |
| Orion | 5 | Wide | steady | 1073 | 57.3 mm |
| Thalia | 5 | Direct | +0.32 inside 21 m | 1062 | 107.0 mm |
| Orion | 5 | Direct | −0.32 inside 21 m | 1097 | 79.3 mm |
| Orion | 33 | Direct | +0.32 inside 21 m | 675 | 54.1 mm |
| Sienna | 33 | Direct | +0.32 inside 21 m | 711 | 85.3 mm |

Each now reads 0.0 mm to one decimal place at commitment. In the first ride the left hind lands at 1202, remains planted through 1212 and releases at 1213. At 1209 the stride changes from 4.45 m × 1.87 cycles/s to 4.47 m × 1.86 cycles/s. Both produce the same speed before rounding.

The two mesh detail levels gave 14 windows of 96 frames per version. In revision 12 the maximum loaded hind sole gap was 0.497 mm. Maximum horizontal movement of the sole origin while loaded was 0.020 mm. The test checks the simulated sole centre and rendered transform, leaving rim movement for visual review. All 56 reverse seeks per version reproduced the recorded poses. Peak shoulder attachment separation rose from 202 to 215 mm and maximum hand movement rose from 43.9 to 45.7 mm per tick. Those remain concerns.

## Varying the rider's timing

A separate sweep changed the pace request at 10, 12, 14, 16, 18, 20, 22, 24, 26 or 28 metres. The 900 paired trials covered both directions of pace change, the wide and direct lines at 5 and the direct line at 33. Of these, 870 reached a jump at the test fence. The remaining 30 did not enter the takeoff counts. No launch or refusal timing changed during the measured approaches.

| Jump request inside | Takeoffs | Previously without hind support | Now without hind support |
| --- | ---: | ---: | ---: |
| 7.2 m | 180 | 24 | 1 |
| 6.8 m | 180 | 24 | 1 |
| 5.2 m | 180 | 24 | 5 |
| 4.6 m | 180 | 24 | 7 |
| 4.0 m | 150 | 19 | 6 |

All 755 previously supported approaches retained a hind contact. Another 95 gained one. Of the 20 still missing hind support, 11 had all four feet in the air. One remaining failure is Sienna on the wide line at 5 with a reduction at 20 m. Peak fore-aft motion of a hind foot relative to the horse within the last eight metres increased from 91.4 to 94.3 mm per tick. The shortest repeat between strikes of one foot remained 49 ticks.

## Run the comparisons

From a built checkout, run the first three commands in Node. Serve the project with npm run dev for the last two. The movie uses two cameras, two revisions, ticks 1165–1260 and a 30 fps playback rate for the 120 Hz simulation.

    node --import tsx tests/expert.ts --gather
    node --import tsx tests/gather-late.ts
    node --import tsx tests/gather-trace.ts
    node tests/gather-shoes.mjs
    node tests/gather-film.mjs

See reports/approach926.log, reports/late926.log, reports/trace926.log, reports/shoes926.log, review/gather926.json and review/gather-shoes926.json. The reference ledger records the two uploaded clips used to compare the motion.
