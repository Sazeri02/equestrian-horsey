# Following the neck on descent · 0.10.80

[Compare the two landing poses in motion](../evidence/circuit/follow.mp4). The left column is 0.10.79 and the right is 0.10.80. Watch the helmet and the bend of the near arm. The two cameras track the saddle from the side and front quarter at number eight in Attica Marathon. These are 31 recorded poses at three-tick spacing, played at half speed under fixed study lights. The diagnostic cameras omit the stadium. The live performance issue in [the previous ride](pulse.md) is still open.

## Posture

At 1:19:59.3–1:20:00.65 in horse1.mp4 one competitor opens at the hip before landing and closes again over the forehand. At 1:24:19.12–1:24:20.55 a rider stays closer to the horse's neck for longer, then gradually stands over the stirrups. The upper body in the game was returning upright particularly quickly over the aqueduct. The rear view in horse2.mp4 at 21.5–23.5 seconds is helpful for checking symmetry in the next canter stride but hides the torso angle.

The correction depends on flight duration and launch speed. It builds through the descent, holds through first forefoot contact and eases out by 253 ms. Flights of 815 ms or less and cross-country retain their previous adjustment. In the recorded Athens jump the hip-to-face line leaned forward 25.0° from vertical on the first supporting tick. It now leans 28.6°. These are animation choices, not calibrated measurements from the broadcast.

## Checks

Four landings per Challenge round covered all ten courses and 3,840 matched poses. The same inputs produced identical hashes for simulation state, hoof transforms, seat and boot positions. The 609 samples outside the correction matched in full. The greatest hand shift was 10.04 mm. The elbow ranged from 83.1° to 132.0°. Rein endpoints stayed within 0.001 mm of the grips. The hip-to-face angle increased by 2.69° to 4.88° at first contact.

| Measure | Previous | Current |
| --- | ---: | ---: |
| RMS hip-to-face rotation, degrees/s | 93.97 | 83.31 |
| Peak rotation, degrees/s | 203.65 | 193.38 |
| RMS head acceleration, m/s² | 28.39 | 28.13 |
| RMS hand acceleration, m/s² | 33.17 | 32.97 |
| Peak head acceleration, m/s² | 80.73 | 81.06 |
| Peak hand acceleration, m/s² | 109.34 | 109.97 |

The finite differences use 120 Hz positions in the travelling horse frame. Both acceleration peaks rose slightly. The shoulders still look stiff from the front and the rider needs more variation in how she absorbs successive jumps. Check seat contact, jacket folds and elbows in close views on a fast display.

Run tests/arrival-balance.mjs against each build with BASE set to the Vite server and OUT set to a separate JSON file. Run tests/compare-follow.mjs with the two files in chronological order. Use tests/follow-views.mjs with separate OUT directories for the study cameras. The tests/receive.ts checks cover the old angle bound for the short flights and the extended range for the higher efforts.
