# Hock clearance in flight

[Watch the Athens jump from Trackside](../evidence/circuit/gaskin-ride.mp4) · [Follow the hind leg in close-up](../evidence/circuit/gaskin.mp4)

In each clip the previous version is above, the new one below. Look for the bend immediately behind the rump when the rider starts to sit up. The two clips show the same clear Athens Challenge effort, first in the arena and then against a plain background. Both run at half speed. Each frame advances the replay by five ticks at 120 Hz, played back at 12 fps. The close view follows the midpoint between hip and hock, so the crop can shift slightly.

The competition upload around 1:19:58.5 to 1:20:00.4 shows the hind legs trailing the rump as the forelegs extend. The view from behind in the second upload around 46–49 seconds shows how the legs separate below the tail as the horse turns. The wings and tail obscure some of the motion. The following measurements describe the game's skeleton.

## Inverse kinematics

The stifle now stays farther forward when the fetlock trails high behind the quarters. The adjustment depends on the direction of the leg, its span and the remaining room to bend. It transfers some flexion from the hock to the stifle. No change to either endpoint, lower leg length, pole checks or saved controls. The rider still follows the same back.

The table covers both hind legs between 26% and 94% of flight, across one clear Challenge ride per venue. Tests alternate detail and surfaces. A row counts individual poses of a leg, so successive samples can describe the same jump.

| Check | Previous | Revised |
| --- | ---: | ---: |
| Leg samples | 32,274 | 32,274 |
| Hock level with hip or above | 139 | 0 |
| Hock within 100 mm of hip height or above | 9,072 | 5,933 |
| Included hock angle below 90° | 5,863 | 3,714 |
| Included hock angle below 75° | 569 | 568 |
| Hip to hock span below 330 mm | 194 | 194 |
| Peak change in displacement per tick in the sample | 7.26 mm | 7.14 mm |
| Peak change in displacement after 84% through end of flight | 7.98 mm | 8.03 mm |

A broader adjustment increased the short spans to 196 and raised that last peak to 8.42 mm. The narrower adjustment keeps the original minimum span of 285 mm. Segment length and toe target errors stay below a micrometre. Hocks can still fold sharply and the skin creases where the thigh meets the flank. These thresholds help compare versions, and do not establish anatomical correctness.

## Recheck

Point BASE at the development server and run `node tests/gaskin.mjs`. Set BASELINE=1 against 0.10.97. The rig checks in tests/rig-motion.mjs also cover 44 poses, all 184 corrective drivers and hand and shoe alignment. Use separate OUT folders with tests/gaskin-views.mjs and tests/flight-ride.mjs for the two recordings. The edited clips use software WebGL 2 with the Cinematic pair. Hardware timing, player-controlled approaches and the full range of lateral views still need review.
