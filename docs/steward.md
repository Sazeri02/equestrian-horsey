# A signal from the gate · 0.10.69

[Five stages of the signal](../evidence/circuit/gate-signal.jpg) show the full model above and the compact version below, using a fixed inspection camera. The steward at the entrance wears a collared shirt, a pass, a radio and a peaked cap. The pose now has separate transforms for the hips and legs, upper body, head, upper arm, forearm and hand. The steward looks towards the horse, makes a single opening signal and settles back. Only the upper body turns. The feet stay planted.

The release follows the first two seconds of the simulation. The gate opens from its existing position trigger. Schooling starts inside the arena, so the hand is visible behind the rider in forward-facing portraits. The signal has no effect on starts, timing or faults. It is an original animation. It needs a more natural bend at the relaxed elbow, better skin and cloth and more than one uniform across the tour.

The geometry tests count 4,204 compact and 13,084 regular triangles in six parts, check both sides of the gaze, bound the fingertips and check a return to tick 86. Peak measured fingertip speed was 1.78 m/s in the stationary test. The script tests/gate-views.mjs also compares images at tick zero before and after a seek from tick 245.

## Follow camera cost

After the [live introductory run](eyeline.md), a separate [compact renderer profile](../evidence/circuit/follow-cost.json) used the schooling course in Chromium on SwiftShader. The profile variant of tests/track-profile.mjs reset the camera and run to tick 520 before each group, used a 518 × 292 viewport, camera 0, two warmups and eight measured draws, each finished with a pixel readback. A simulation test suite shared the machine.

| Draw | Median elapsed |
| --- | ---: |
| Complete, first group | 425.4 ms |
| Hold the shadow map | 364.6 ms |
| Only horse and rider, held shadow map | 70.0 ms |
| Only venue, held shadow map | 289.6 ms |
| Half width and height | 224.0 ms |
| Complete, last group | 377.3 ms |

These numbers isolate potential costs under load. The first draw's rear and front spectator tiers submitted 137,036 triangles between them. Reduce work on the distant stands, check thin rails and faces in moving views, and repeat the live ride. The profile is too slow for responsive jumping. No sustained hardware frame rate has been established.
