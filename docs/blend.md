# The first instant of lift · 0.9.51

Open **Replays → The last stride**. Choose **Moments → Before lift**, select **0.05×** and press Play. Pause with Space, then use the arrow keys to move by single simulation ticks. With the Balanced approach the horse takes off at tick 781. Deep takes off at tick 784, 15 cm closer. The Late request arrives after a refusal. Switching approaches retains the clock and playback rate.

## What changed

The display used to switch straight to the first flight fraction before the simulation clock had visibly advanced. That could move a glove by 17.54 mm in zero displayed time. Now the display starts at zero flight progress, carries the approaching stride phase across the wrap and uses the last preparation value to blend the shoulder and hand targets. A late request can leave this preparation at zero. The change affects the interval between the two poses. Whole ticks, scoring, timing and foot support decisions remain with the simulation.

The comparison on the workspace review page shows the two representations of the same instant followed by four equal steps through one 120 Hz interval. Toggle the build while looking at the cuff or switch to the full frame. The values under the slider measure one glove in the moving horse frame. Each image comes from the game's Grandstand camera using WebGL 2 at full detail on Chromium with SwiftShader. The three decision views below it come from the playable replay at tick 784. The continuous schooling video records a separate live ride at normal speed.

## Boundary check

The table gives the largest distance in millimetres between two representations of the same instant in 0.9.50. Each row includes both arms at full and reduced detail. In 0.9.51 all these distances measured 0.00 mm to two decimals.

| Group | Starts per setting | Glove | Elbow | Shoulder | Bit |
| --- | ---: | ---: | ---: | ---: | ---: |
| Stadium | 30 | 16.28 | 14.50 | 3.82 | 10.39 |
| Field | 70 | 13.20 | 18.57 | 5.43 | 4.94 |
| Balanced | 1 | 17.54 | 13.33 | 1.23 | 10.28 |
| Deep | 1 | 13.25 | 10.85 | 2.94 | 11.17 |

All 204 starts reproduced the halfway pose after a backward seek. The complete simulation state and whole poses matched the previous build. All 1,020 sets of hoof matrices and the associated support masks matched across builds. The mask can change at the start of a step while the displayed feet are still moving into place. Field grades in the sample ranged from about −6.2% to +6.4%.

The hand now travels farther in some quarter steps because its movement is spread across the interval. The largest sampled glove step in the stadium was 4.24 mm. This test covers Thalia, the two stored lesson approaches and the five course traces. It does not establish that every mount, gait change or landing is continuous. At 0.05× the replay advances six simulation ticks per real second. The number of visible frames still depends on rendering speed. At normal speed the difference may be difficult to see.

## Reproduce

Serve the 0.9.50 source with Vite on 127.0.0.1 port 5371 and 0.9.51 on localhost port 5330. Run the following commands from the current source with Playwright, Chromium, Python and NumPy available. The views command writes its frame log into evidence/checks. Create that directory when using the source archive.

    mkdir -p evidence/checks
    BASE=http://127.0.0.1:5371/ VERSION=prior951 node tests/transition.mjs
    BASE=http://localhost:5330/ VERSION=blend951 node tests/transition.mjs
    python tests/transition-check.py
    node tests/blend-views.mjs
    BASE=http://127.0.0.1:4376/game/ node tests/slow-game.mjs
    node tests/blend-page.mjs

The last two tests use the staged game and the workspace review page. See the [release report](release.md) for the extracted archive command and the [reference ledger](reference-ledger.md) for the two moving sequences used for the preceding takeoff study. Neither reference resolves submillimetre motion. This check measures the game's own interpolation.
