# Looking ahead to the next fence · 0.10.22

[Compare three rider poses](../evidence/circuit/gaze.jpg)

The first row shows the rider still folded at tick 1706 in the Athens Challenge. The rider looks to the left toward the next fence. In rows two and three, at ticks 3648 and 10025, the horse is travelling almost straight while the rider looks right and then left. The left column uses only the horse’s turn. The right adds the next fence. The camera and blank background isolate the same live rig and light in both columns. The crop ends at the upper body.

The sight line uses the angle to the next marked gate. It fades near the posts, behind the shoulder and at low speed. The eyes move first. A damped response turns the helmet more slowly and allows the gaze to settle back on the centre line. The horse’s bend still contributes. The rider can look early on a long rollback, and the algorithm does not check whether a nearer wing obscures the target.

The simulation runs at 120 Hz. Five temporary values travel with the in-memory replay checkpoint so that scrubbing restores the correct eye and head turn. These values do not enter the save file or affect steering, penalties or time. This behaviour applies to show jumping and jump-offs. Dressage and cross-country keep their existing head tracking.

## Verification

* All ten Challenge tracks finished clear in the sight test. It checked 175,408 simulation steps and 985 backward seeks. The saved and replayed gaze matched at each seek.
* The largest additional head movement per step was 0.0142 radians, about 0.81°. This measures the gaze response alone, before applying the horse’s bend and the rider’s lean.
* The neck attachment check tested 2,328 poses across two detail settings. Its expected upper ring still used the previous jaw location. The current ring centre in `web/throat.ts` is at (−0.026, −0.024, 0) m, 6.08 mm from the former centre. The test now checks that position with the same tolerance, adds rotation to its replay comparison and passes both filtered gaze inputs to the rig. Maximum endpoint error was under 0.00008 mm. Recorded pose drift was zero.

With the Vite server on port 5330, repeat the checks from the repository root.

```sh
npx tsx tests/sight.ts
node tests/expression-motion.mjs
OUT=../gaze node tests/sight-views.mjs
```
