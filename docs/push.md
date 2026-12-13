# The first lift · 0.9.22

Choose **Training → Cross-country school → Western banks → Fence 20**. Select **Guided** and start riding. Press **C** three times and tap **W** four times to gallop past the camera. The new motion appears at fast cross-country takeoffs. The separate schooling vertical remains unchanged.

Open **review/compare.html#push** in the extracted review. Select **Rein hand** and step through **Gather**, **Release** and **Lift**. The camera labelled Trackside shows the full body and Follow shows the approach from behind. The 60-frame film plays a half-second of the full course at quarter speed. Under **#fieldRide922** the continuous recording with game audio uses the shorter practice approach. The practice line has a different lead-in and speed.

## Why the hand moved abruptly

As the horse rose at fence 20, the trailing forefoot briefly pulled the shoulder towards its extension limit. The old shoulder correction ended while the chest was still rising. The grip moved 15.7, 31.9, 51.3 and 58.5 mm on the four ticks ending at 39953. Over those ticks the ground slope changed less than 0.02 degrees. The corresponding steps on the new build are 29.1, 36.0, 38.6 and 41.0 mm.

Removing the reach correction altogether let the foreleg attachment move 235.8 mm from its bind position on the return route. This exceeded the existing 220 mm rig limit. The new pose uses an eased adjustment over the first 16 percent of flight. Its strength increases between 6 and 9 m/s. At full load it keeps 15 percent of the instantaneous correction and adds 0.027 radians of pitch with the corresponding chest drop. The same tick always produces the same result, without filtering a history of past frames.

## Measured in the game

The two recorded field routes include 35 takeoffs apiece. With both mesh densities, each build covered 140 windows of 32 ticks, 4,480 poses and 560 out-of-order seeks. The test includes both hands and both forelegs. The distance travelled by a glove or a joint is measured in the horse’s moving frame, which includes the lift above local ground and excludes movement along the route.

| Maximum over these windows | 0.9.21 | 0.9.22 |
| --- | ---: | ---: |
| Glove movement per tick | 58.46 mm | 49.19 mm |
| Change in glove displacement between consecutive steps after the first two takeoff ticks | 25.17 mm | 9.22 mm |
| Foreleg attachment movement per tick | 74.90 mm | 71.89 mm |
| Foreleg attachment distance from bind point | 204.75 mm | 206.93 mm |

The larger distance from the bind point is a tradeoff. The new maximum remains below the rig limit. A tick lasts 1/120 s. The second row measures a change in displacement vectors. It excludes initial commitment and does not establish comfort or anatomical accuracy.

The checksums of all 128 simulation values and all four shoe transforms agree across every sampled tick. Both hands and the trunk also matched before commitment and beyond 16 percent of flight in these windows. The broader test in reports/seat922.log covers 35,110 poses from 200 jump windows. Reports/water922.log records clear keyboard rides at both water entries on the development server.

The movement is still authored. The first instant of lift, the hind legs leaving the turf and the hinge at the waist deserve further review. See the [moving reference ledger](reference-ledger.md) for observations and limitations.

## Reproduce

From the review archive extract studies/source-0.9.21.zip separately. Install both sets of dependencies and start the previous source with npm run dev -- --port 5221. Start the present source with npm run dev on port 5173. From the present source run the following commands with Chromium and FFmpeg available.

    node tests/field-push.mjs
    node tests/field-film.mjs
    export BASE=http://localhost:5173/ VERSION=922
    CLEAR=1 DENSE=1 node tests/hem.mjs
    node tests/rig.mjs
    node tests/fit.mjs
    REQUIRE_CLEAR=1 node tests/strap.mjs
    node tests/canter-leads.mjs
    node tests/seat.mjs
    node tests/carriage.mjs
    node tests/balance.mjs
    node tests/crossing.mjs

Measurements are in review/field-push922.json and reports/compare922.log. The record of the film is reports/film922.log. Playback in the extracted review is tested with PAGE=http://127.0.0.1:4283/review/compare.html#push node tests/push-page.mjs on a local server. See [release](release.md) for the four wall-clock recordings and timing results.

## Open problem with hind support

The contact diagnostic confirmed the concern in the film. At fence 20 both hind toes were clear of the ground by about 133 and 265 mm at the commitment tick. The last recorded hind support was 29 ticks earlier. The 0.9.22 pose change preserves this timing. Of 70 field commitments, 53 had a hind hoof in support and 14 had no hoof support. The other three had only forefoot support. The two schooling rides had hind support at all 16 commitments and the championship ride had it at 13 of 14.

For a separate experiment I allowed the simulation to look for a field obstacle up to 34 m away, start adjusting stride cadence within 32 m and aim for phase 0.22. The trial had support at 69 of 70 field commitments. The field routes finished on the same ticks with the same time and penalties. All 107 and 109 non-footfall events matched, respectively. The trial still missed the last effort on the return line. Changing cadence also affects the feet in older replays, so the trial lives in the test folder only. A production revision would need versioned playback, tests of competing nearby lines and fresh checks of the limb and rein paths.

With Emscripten active, run the following from the source directory.

    node --import tsx tests/launch-support.ts
    bash tests/phase-trial.sh

See reports/support922.log and reports/trial922.log, with the measured toe heights under review/launch-support922.json and review/trial-support922.json. The first command diagnoses the problem in the shipping development build. The second compiles a temporary WebAssembly module outside the distribution.
