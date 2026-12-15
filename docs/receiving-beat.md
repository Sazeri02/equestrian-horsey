# The first forefoot takes weight · 0.10.108

[Compare both descents at quarter speed](../evidence/circuit/receiving-beat.mp4) · [Measurements from all ten courses](../evidence/circuit/receiving-beat.json)

Watch the top of the shoulder as the lead leg stretches forward. The upper row shows the previous pose. The lower row carries the croup a little higher while the forehand takes the load. The two rows sample the same Athens Challenge effort at 60 Hz from ticks 792 to 878, played back at 15 fps. The neutral setting uses the Cinematic mesh and WebGL software rendering to isolate the change.

In the competition recording around 1:20:45.6–1:20:46.9, the croup remains high while the forelegs open. The horse continues down onto the forefeet and the rider starts to come back. At 29–32.5 seconds the rear view in the second recording shows why the relationship between the back and the feet is harder to judge from the riding camera. The recordings guide the timing and shape. The angles below come from the game.

## Landing timing

The simulated flight ends on a whole tick. Depending on the flight duration, the previous tick can land almost anywhere in the last 8.33 ms of the arc. When the first canter beat began, the withers briefly reversed direction. I sampled the vertical path either side of contact and blended two displacement curves according to the fraction left over. The correction rotates the trunk, allows a little travel through the knee and poll, and keeps inverse kinematics tied to the existing hoof positions. A separate adjustment lets the hindquarters stay higher over a rail. The water jump keeps the lower trajectory. These are animation changes. The collision, scoring and replay input data are unchanged.

I sampled 11,316 poses from 216 landings on ten clear Challenge rides, alternating ground and detail setting. For each landing the test takes the largest change of vertical velocity between consecutive simulation ticks within 50 ms of contact, in metres per second. The table reports the median and maximum of those peaks.

| Point | Prior median | Current median | Prior maximum | Current maximum |
| --- | ---: | ---: | ---: | ---: |
| Withers | 2.552 | 0.282 | 3.551 | 0.614 |
| Croup | 0.378 | 0.113 | 0.579 | 0.512 |
| Poll | 1.618 | 0.425 | 2.860 | 0.901 |
| Seat | 0.265 | 0.277 | 0.521 | 0.522 |

The withers rose briefly in all 216 prior windows and none of the new ones. The head can still start to come back near the end of the window. The rider’s median rose slightly. The median downhill angle from croup to withers at contact increased from 23.2° to 25.7°. Both the sole anchor error and segment length change stayed below a micrometre. Check unassisted short approaches, partial strides and tight turns. Those can produce different contacts than the clear rides used here.

Set BASE to Vite. Use `node tests/descent.mjs` for the landing summary or set RAW=1 for every pose. Set BASELINE=1 to measure the old game without applying the new thresholds. Use `DESCENT=1 OUT=../study node tests/gaskin-views.mjs` to reproduce one row of the movie.

## Tail and joint checks

The hock check covered 32,274 samples with no hock reaching hip height. The current `tests/landing-tail.mjs` passed 216 jumps over 25,970 frames. The maximum movement of any sampled tip was 103.4 mm per tick. The first lock reached its high point 92–125 ms after landing. The separate `tests/hair.mjs --check` also passed both mesh settings.

An older optional check, `tests/landings.mjs --check`, still fails on the previous and revised builds. It requires the tip to remain at least 75 mm below the dock and peak strictly after tick 12. The [later tail animation](carriage-flight.md) deliberately lets the hair lift above the dock. Both versions exceed the old height bound on 47 of 100 landings. Eight earlier peaks and ten revised peaks occur at tick 12. Four peaks move earlier by one tick. The largest sampled movement in this older study is unchanged at 57.1 mm. I left the historical limits intact. Inspect the two newly early peaks in trace c at ticks 5166 and 7288.
