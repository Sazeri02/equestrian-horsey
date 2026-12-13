# The landing stride

In **Ride → Guided → Start riding**, tap C three times for Trackside and press W three times. Let the aid choose the takeoff. In **Replays** compare that movement with the low effort in the schooling round with a penalty. The early descent of the haunches used to make both efforts look alike.

In the review archive open **review/compare.html#landing**. At **First contact** use **Side by side** and **Trackside**. The earlier version is on the left. Step through the next two frames, then try **Follow**. Each movie frame covers four simulation ticks. To inspect the exact second support, open **review/studio.html**, choose **Second support** and orbit the horse. The study runs locally. [The viewing log](reference-ledger.md) identifies the actual passages from both MP4 files used for timing and shape.

## What changed

The front legs reach for the ground before the hind legs start the next canter stride. In the earlier game, as soon as the horse came down on its forehand the airborne hind feet were already under the saddle. On a clean stadium jump the new simulation keeps the hocks high a little longer. The trailing soles separate slightly and one starts forward before the other, according to the lead. The back tips down towards the withers and the neck counterbalances. The tail lifts behind the movement of the dock. The rider and tack follow the same frame. A poor approach can still produce a low effort and a pole down. Fixed field obstacles keep their earlier trajectory.

### A single vertical

Both versions use the same recorded right-lead inputs and the same 80 cm pole. All 277 ticks from 564 to 840 have identical forefoot locations, support masks and main body trajectories. The change to the two hind-foot records spans 67 ticks.

| Tick | Phase | Previous mean hind height | New mean hind height | New fore/aft position relative to body |
| ---: | --- | ---: | ---: | ---: |
| 675 | Fold | 1.189 m | 1.189 m | −1.305 m |
| 708 | Forefeet extending | 0.829 m | 1.325 m | −1.421 m |
| 716 | First forefoot down | 0.389 m | 1.134 m | −1.577 m |
| 723 | Second forefoot down | 0.108 m | 0.930 m | −1.550 m |
| 736 | Recovery | 0.157 m | 0.415 m | −1.127 m |
| 760 | Following stride | 0.094 m | 0.094 m | −0.199 m |

The mean downward velocity on the two intervals either side of tick 723 used to jump from 3.31 m/s to about zero. It now goes from 3.07 to 4.08 m/s. I rejected a first version that appeared to hang, then a stronger tail swing that moved up to 124 mm per tick, and a steering-dependent variant at 118 mm. The largest measured tail step in the moving frame across 100 efforts is now 79.3 mm. The measured side-view gap between knee and bit never fell below 272 mm. The small positional discontinuities and the stiff tips of the mane and tail still need work. These checks cannot establish anatomical accuracy.

### Consequences for the ride

For five recorded rides, tests/follow-through.ts compares the 128 public values from the old and new simulations on each of 161,983 ticks. Only airborne hind fields changed, on 2,059 ticks in total. That includes zero changed ticks on both 35-effort field rides. The test also seeks backwards to 90 saved states and rides a fresh eight-effort school on each lead. First support switches forelegs. Both rides finish in 46.10 s. A separate 56-request test covers clean rails, rattles and falling rails. The short approach in the contact ride retains its original hind trajectory. A release at tick 1271 incurs its four faults at tick 1306.

A new ride uses simulation revision 8. Archived input for revisions 5–7 selects the earlier motion in the same module. Revision 4 uses its own module. The renderer is shared. I found a version check that rejected new best rides on the cross-country ghost, then reran the build and regression suite with the corrected range. The initial failure is in reports/test-initial914.log. The passing run is in reports/test914.log. The retained replay checks use hashes of the complete series of 512-byte states for each ride.

## Reproduce the measurements

Use the program and build commands in [the release notes](release.md). The source archive includes all tests and fixed inputs. The review archive includes studies/source-0.9.13.zip. Extract that source separately, install its dependencies and serve it with Vite on port 5203. Serve the current source on port 5173. Use Chromium with WebGL 2 and FFmpeg on PATH. From the current source root, with BASE unset except where specified, run the following.

    npx --no-install tsx tests/follow-through.ts --save
    npx --no-install tsx tests/backrail.ts
    npx --no-install tsx tests/roundtrip.ts
    node tests/releases.mjs
    BASE=http://127.0.0.1:5203/ REACH=../follow913 node tests/reach.mjs --film
    REACH=../follow914 node tests/reach.mjs --film --check
    node tests/landing-compare.mjs
    bash tests/reach-film.sh ../follow913 ../follow914
    VERSION=914 node tests/rig.mjs
    VERSION=914 node tests/landings.mjs --check
    node tests/fit.mjs
    VERSION=914 REQUIRE_CLEAR=1 node tests/strap.mjs
    BASE=http://localhost:5173/ VERSION=914 CLEAR=1 DENSE=1 node tests/hem.mjs
    node tools/studio.mjs
    cp ../review/studio.html ../staged914/kit/
    VERSION=kick7-old node tests/foreleg.mjs --legacy
    VERSION=kick7 node tests/foreleg.mjs
    STUDY=http://localhost:4204/kit/studio.html node tests/studio.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers xvfb-run -a -s '-screen 0 1320x860x24' node tests/studio.mjs --firefox

For reference generation I also ran ARCHIVED_V7=../verify913/the-last-stride-source/public/ride.wasm npx --no-install tsx tests/roundtrip.ts against the previously extracted build. Keep the archived digests intact during routine testing. Compare review/follow913.json and review/follow914.json to reports/landing-compare914.log. The initial browser comparison was run from the source servers. Its silent replay is fixed at 30 fps. The three continuous recordings were made with the ordinary keyboard controls on the staged production build. Their frame delays appear in the performance table.
