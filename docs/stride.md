# The last ground stride · 0.9.23

For the new ride, open **Training → Cross-country school → Western banks → Fence 20**. Choose Guided, start, press C three times for Trackside, and tap W four times. Watch the hind feet come forward under the body as the forelegs lift.

Open **review/compare.html#hindPush** from the review ZIP. Choose **Hind hooves** and **Side by side**. Step through **First hind**, **Both hinds**, **Takeoff** and **Release**. The full course has a different approach from the short practice ride. The silent comparison samples all 96 ticks from 39902 to 39997 at 30 frames per second, quarter speed. The separate keyboard recording uses game sound and shows real browser timing.

## What changed

At fence 20, Thalia used to reach the takeoff point in suspension. The last hind contact was 29 ticks earlier. The lower hind hoof was 133.1 mm above the local trail. With the same controls, the left hind now plants at 39930. The right hind joins at 39943, bears weight alone at 39946 and releases at 39952. The simulated takeoff time, score and position agree. The contact sequence comes from the simulated feet. The two uploaded movies give qualitative timing and posture references, with no scale for measuring this gap.

The field planner now looks up to 33 m ahead for the next numbered obstacle, considering both alternatives. A separate search keeps that early estimate out of the aiming indicator and judge. The approach estimate fits a circular arc tangent to the horse’s heading. Its endpoint lies within the central 40 percent of the opening. From 16 to 6 m the estimate blends back into the measured intersection with the front plane. This lets a bent approach become a straight finish. Obstacles on a sharp reversal can fall outside the search.

The planner favours a launch near phase 0.22 after the outside hind lands. It compares whole cycles and the remaining partial cycle, favouring candidates close to the current rhythm. The maximum tempo change is 9 percent in Guided and Club and 3.2 percent in Expert. Its rate of change is capped at 0.46 per second. As cadence changes, the stride length compensates at the speed chosen by the rider. The stadium retains its earlier timing. The existing jumping judge and flight path stay in control of the effort.

## Does a hind foot support the takeoff?

| Sample | Revision 8 | Revision 9 |
| --- | ---: | ---: |
| 459 Guided practice rides across all three horses, each available route and three pace inputs | 581 / 738 | 738 / 738 |
| Two recorded field routes, including a refusal and a return | 53 / 70 | 70 / 70 |
| Club requests from 6 and 7.5 metres | 28 / 42 | 42 / 42 |
| Expert requests at those distances | 28 / 42 | 28 / 42 |

The Guided test compared 1,147,525 pairs of ticks. Fence index, distance, offset, request timer and finish status agreed. Events other than hoof contacts also agreed across these rides and on both field recordings. The latter retained 107 and 109 events respectively. Both manual profiles completed 42 requests each, and all 21 approaches without a request per profile ended in a refusal. The Expert budget still leaves 14 unsupported departures. A deliberately late request, a sudden lead change and a very oblique approach can alter the support sequence. The tests sample fixed inputs and do not certify every possible approach.

### Model checks

The browser measured the hind shoe transforms on both model densities over 140 takeoff windows, 4,480 poses and 560 reverse or out-of-order seeks per revision. It sampled the centre of each loaded shoe against analytical terrain from two ticks before takeoff through 29 ticks after. The maximum absolute vertical difference was 0.276 mm and the largest horizontal movement relative to the first loaded sample was 0.067 mm. These figures exclude approach strides outside the window. They cannot establish whether the entire rim meets the visible terrain mesh.

The widest change in upper hind segment orientation per tick during the 100-effort study increased from 8.62 to 9.55 degrees. The largest glove movement on the field was 49.4 mm in a tick, previously 49.2 mm. These remain visible risks. At the same time maximum foreleg attachment offset from bind fell from 207 to 108 mm. Repeated movement, anatomical deformation, takeoff and landing transitions and performance remain under review.

### Repeat the study

Install dependencies and compile as described in [release.md](release.md). Start the development server on port 5173. The two simulation revisions are both in the current module. Use a second terminal in the project root.

    node --import tsx tests/field-strides.ts --record
    node --import tsx tests/roundtrip.ts
    node tests/releases.mjs
    node tests/stride-shoes.mjs
    VERSION=923 node tests/seat.mjs
    node tests/stride-film.mjs

The review includes reports/stride923.log, reports/shoes923.log, reports/roundtrip923.log, reports/releases923.log, reports/seat923.log, review/stride923.json, review/field-push923.json and motion/stride923.mp4. To reproduce the archived revision 8 hashes, extract studies/source-0.9.22.zip separately and set ARCHIVED_V8 to the absolute path to its public/ride.wasm before running tests/roundtrip.ts. That mode regenerates tests/traces/revision-eight.json.
