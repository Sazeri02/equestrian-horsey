# Skin over the stifle

[Watch the hindquarters in slow motion](../evidence/circuit/haunch.mp4). Left is 0.10.98 and right is 0.10.99. The change is subtle. Watch how the fold under the rump opens as the leg starts to trail. The tightest bend still produces a deep hollow.

This close-up uses the same clear Athens replay as [the hock comparison](gaskin.md). It follows the Cinematic rig in studio lighting on WebGL 2, sampling every fifth simulation tick from 777 to 867 and showing 12 frames per second. It isolates the surface. The camera, lighting and playback speed differ from live riding.

## Fitting the outer thigh

Three sets of weights control how each point follows the trunk, femur and tibia. The new fit redistributes their existing total between the same joints before the extra muscle drivers are attached. Its 25 stations vary with height and distance along the horse, each sampled at two depths. The weight change tapers out at the inner crease, belly, loin and lower leg. The same field applies on both sides.

The fit uses 30 schooling poses and 78 additional poses from approaches and landings at Aachen, Monaco and Geneva. Each step of the fit compares the lengths of 10,759 edges in a patch of the Balanced mesh with their rest lengths. The first broad correction helped on the schooling poses and increased compression on a separate set of challenge jumps. The more localized version keeps the change outside the inner seam and fades it out below the upper thigh. It does not change the solver or scoring.

## Nine other jumps

Run `node tests/haunch.mjs` with BASE pointing at each development build. It measures 198 poses per detail level, sampling nine efforts at Athens, Rome and London. Both versions use Thalia. The counts below include repeat observations of an edge as the horse moves. They are relative to the mounted mesh in its rest pose. The last column includes all rear regions.

| Profile | Stifle edges above 150% | Stifle edges below 50% | Stifle RMS length error | Rear edges below 10% |
| --- | ---: | ---: | ---: | ---: |
| Cinematic | 243,434 → 238,287 | 86,999 → 79,698 | 17.98% → 17.78% | 112 → 53 |
| Balanced | 54,866 → 53,478 | 19,791 → 17,790 | 17.55% → 17.35% | 21 → 7 |
| Performance | 11,967 → 11,996 | 5,334 → 4,792 | 17.52% → 17.33% | 7 → 3 |

The sampled lower leg and barrel retain the same counts and RMS errors. Performance has 29 additional overextended edge samples. The test set informed the choice between fits. Other mounts, cross-country, very tight combinations and the crease under prolonged load still need inspection. Use tests/gaskin-views.mjs for the visual study and tests/rig-motion.mjs and tests/rig-surface.ts for the skeleton and mesh checks.
