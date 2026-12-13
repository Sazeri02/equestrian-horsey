# Folding over the timber

Choose **Training → Cross-country school → Western banks → Fence 20**, Thalia and Expert. Press C three times for Trackside and tap W four times to gallop. Ask with Space about four seconds into the timed section. The timing depends on your horse and pace.

Open **review/compare.html#foldRide** in the review archive. Select **Side by side** and **Forelegs**. Step through **Takeoff**, **Release** and **Knees**. In 0.9.24 the front feet drop behind the shoulder and the legs straighten a second time. In 0.9.25 the feet rise with the chest. Choose **Trackside** for the rider's hip angle and **Follow** for the line over the timber. The separate live keyboard ride under **#fieldRide925** includes game sound.

## What moves

Both legs use the actual position and orientation of the hoof at commitment. In revision 11 each free front foot follows an arc from this point under the chest. Its toe starts rotating while the shoulder rises. The normal flight curve takes over between 14.8% and 29% of the flight. A front hoof still on the ground keeps its original anchor and release. In an early trial lifting a loaded forefoot on the wide line out of the ditch changed the contact mask. The release rule protects that contact. The judge reads the same hoof trajectory that drives the model.

The rider rotates forward around the pelvis earlier. Extra inclination peaks at 13.7% of the flight and fades by 48.7%. The existing seat path, stirrups and rein targets remain in place. The rider animation also appears on old replays. Their saved simulation revision still determines hoof motion, judging and time.

## Reading the comparison

The carpal angle is measured between elbow, knee and fetlock in the animated skeleton. A straight leg reads 180°. Rider lean is rotation about the torso's local Z axis relative to an upright pose. These are measurements of the game model. Neither reference film supplies calibrated joint angles.

| Fence 20 | Tick | Left knee before | Left knee now | Rider lean before | Rider lean now |
| --- | ---: | ---: | ---: | ---: | ---: |
| Commitment | 873 | 149.7° | 151.2° | 16.8° | 16.9° |
| Last hind support | 878 | 153.6° | 138.9° | 18.5° | 21.2° |
| Release | 879 | 155.5° | 135.6° | 19.3° | 22.8° |
| Knees | 886 | 136.3° | 95.0° | 28.2° | 35.4° |
| Lift | 896 | 58.1° | 55.2° | 41.9° | 47.8° |

At the Knees marker the left toe is about 31.5 cm higher in the new flight. Both runs used the same 6.8 m manual request threshold and retained the same hind contacts. At tick 916 both pairs show a left knee angle of 39.7°.

## Measurements and limitations

For each of three horses I checked all 35 individual field fences at neutral pace, both details, 96 poses per effort and four independent seeks. Each build contributed 20,160 poses and 840 seeks. The test compared the hind feet, rider seat, boots and state outside the front feet throughout. It also compared the sampled bone matrices, rider angles and hands before launch and after the changed interval. It did not measure cloth or skin compression.

For each of 210 front legs at full detail the test took the largest absolute angle difference over the 31 ticks starting at commitment. That peak was smaller for all 210 legs. The median fell from 8.74° to 7.42° per tick, the 95th percentile from 12.63° to 7.78° and the largest from 12.89° to 8.06°. The largest single knee displacement relative to the horse fell from 101.0 to 73.9 mm. The largest glove displacement remained 49.6 mm. All 210 windows per build had hind support at commitment and the peak horizontal drift of a loaded hind shoe centre was under 0.08 mm.

The shoulder attachment still moved by up to 57.2 mm in one tick, up from 56.5 mm. Peak torso rotation rose from 1.56° to 1.99° per tick. These are tradeoffs to review at full speed. The straight practice sample does not cover arbitrary late changes of pace. The seven unsupported Expert efforts in the [previous study](expert.md) remain.

The 825 paired Expert rides matched across 1,936,671 ticks outside the early forefoot change. Event sequences, including hoof strikes, matched. The separate seven-route test included a flying change to the left lead, a clean school, a four-penalty school, the night round, two field routes and dressage. Across 184,220 ticks and 108 efforts only airborne forefoot fields changed on 3,088 ticks. The judge, contact events and dressage score agreed. New rides use revision 11. Revisions 5–10 reproduced archived state digests across six routes each. Revision 4 uses its own module.

## Reproduce the measurements

Use the current source and **studies/source-0.9.24.zip** from the review archive. Install the dependencies in each checkout. Serve the old checkout with `npm run dev -- --port 5224 --strictPort` and the new one with `npm run dev` on port 5173. From the new checkout run the following commands.

    node --import tsx tests/expert.ts --fold
    node --import tsx tests/fold-events.ts
    node --import tsx tests/roundtrip.ts
    node tests/fold.mjs
    node tests/fold-film.mjs

See **reports/approach925.log**, **reports/events925.log**, **reports/fold925.log**, **reports/legacy925.log** and **review/fold925.json**. The comparison film uses the original 0.9.24 capture on the left and the 0.9.25 replay on the right. The film command can render both from scratch. The review loop plays 120 Hz browser frames at 30 fps and shows 0.8 seconds of the approach and takeoff over 3.2 seconds. Use the live recording to evaluate real-time performance.
