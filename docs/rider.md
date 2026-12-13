# The rider over the first vertical · 0.9.2

## Watching the change

Open review/compare.html from the extracted review archive. Over the saddle has twelve paired views. In Side view, follow the rider’s back to the saddle and down the thigh. Select Elbow and hand to see the release, then Boot and tread to check the near stirrup as the horse comes down. The last pair uses Performance. All other pairs use the full model. Each comparison uses matching revision 7 inputs, tick, camera offset and browser size. The cameras follow the new or old joint positions, so the framing shifts slightly as the body moves.

In motion/rider.mp4 the same two seconds play three times. The side, front quarter and rear quarter cameras follow the pair from ticks 555 to 790, sampled every five ticks of the 120 Hz simulation. Each pass has 48 frames. The film is silent, at 800 × 450 and 24 fps. The camera study uses the browser renderer, with no HUD. To see live delays on the software renderer watch motion/live.mp4.

In the game choose Replays → The last stride → Balanced, select Trackside using C and play at quarter speed. Use Moments to return to the decision point. Compare Deep and Late on the same approach. In training the first water crossing shows the lighter gallop seat. The dressage court uses longer stirrups.

## Body and clothing

The old jumping pose left the leg nearly straight at the apex. Shortening the stirrups raises the boot anchor by 86 mm in stadium jumping and 138 mm in cross-country. The dressage anchor rises 24 mm. The jumping seat rises less and travels less far back. The gaze stays nearer to horizontal through the fold. The simulation, scoring, input format, horse GLBs and rider segment lengths are unchanged.

web/apparel.ts builds each sleeve and leg along the solved joints. The tangent to a curved centreline defines the cross-sectional frame across the elbow or knee. Wrinkles respond to flexion. Thin glove cuffs meet the wrists. Each boot has a shaped upper, sole, heel and curved iron. The stirrup leather meets the top loop. The hem yields as the hip closes and the dressage coat has longer tails. The helmet, straps, hair, face surface, orbital contours and eye surfaces are in web/portrait.ts. The material details and original rider design are artistic interpretations.

## What was measured

The table uses the right side of the full-detail schooling replay. Angles are interior angles at the joint. Pelvis height is the rider’s seat reference measured above the top of the saddle’s centre pad in the back frame. It includes the offset between the pelvis and clothing. It cannot measure actual weight carried through the seat.

| Moment | Tick | Earlier knee | New knee | Earlier elbow | New elbow | New pelvis height | New grip to bit |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Halt | 0 | 112.1° | 96.2° | 125.3° | 125.3° | 60 mm | 989 mm |
| Working canter | 433 | 112.3° | 96.3° | 103.9° | 103.9° | 61 mm | 987 mm |
| Compression | 625 | 118.6° | 101.5° | 101.7° | 101.7° | 91 mm | 994 mm |
| Apex | 675 | 139.4° | 110.7° | 132.6° | 117.4° | 139 mm | 894 mm |
| Fore landing | 716 | 115.2° | 98.0° | 139.1° | 136.3° | 71 mm | 993 mm |
| Recovery | 723 | 112.1° | 96.2° | 108.3° | 108.3° | 60 mm | 990 mm |

The earlier apex pelvis reference was 167 mm above the pad. The revised height is 139 mm. The hand-to-bit measure is a straight-line distance between the grip and the first point on the primary rein. The rein itself curves.

tests/fit.ts casts paired rays at nine positions on each tread, measuring the actual underside of the sole and top of the iron in local space. The earlier mesh ranged from 3.763 mm of penetration to 2.303 mm of gap. The revised contact plane was within 0.01 mm at all 18 positions in each case. The boot and iron share a rigid transform. This keeps their separation fixed through landing. The fit at these points is a geometric constraint, without flexible leather, independent tread motion or pressure simulation.

The fixture sampled 19,340 poses in six windows covering the full and compact school round, the separate back-rail ride, dressage, night and water. At 30 bookmarks it checked exact reproduction of the helmet and torso origins and all sleeve, breech and boot-shaft vertices after seeking backwards. The largest single-tick movement among these cloth vertices in horse-local coordinates was 45.1 mm in the night segment. The fixture separately tracked both stirrup leather endpoints throughout. Review fit-091.json and fit-current.json in the review folder. The earlier build had no continuous garment surfaces, so its cloth motion value is unused.

## Limitations

The riding posture is a constrained animation. Hand and gaze placement, wrist rotation, folds and stirrup lengths have yet to be validated against external kinematic measurements. Elbow and knee folds still look smooth in tight bends. The face lacks expressive movement beyond the eyes and the head pose. Fingers hold a fixed grip. Some clothing, strap and saddle intersections remain possible. Full pressure transfer, flexible tack, dynamic wrinkles and body-wide contact volumes remain open. The rear hem and the shoulders are especially worth watching as the rider sits again after a large effort.
