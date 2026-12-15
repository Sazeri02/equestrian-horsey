# Foreleg skin under load · 0.10.63

[Watch both versions together](../evidence/circuit/arm.mp4). Look at the lower edge of the chest as the forearm reaches out, and the crease that forms at the back of the elbow when the knee comes up. The diagnostic camera follows the Cinematic horse from the schooling approach through recovery, ticks 623–747 at four-tick intervals. Playback at 12 fps slows the action to 40%. The controlled lighting makes small changes easier to inspect. This is an isolated WebGL 2 comparison.

## What drives the shape

The angle of the upper arm relative to the chest and the angle between the upper arm and forearm come from the existing inverse kinematics solve. A new shape on each side redistributes the skin. The guard hairs follow the same displacement and the normal correction changes how the coat catches light. The two channels add no bones. The 205-joint skeleton and contact solver are unchanged. The correction fades out below the upper forearm, at the midline and before the girth.

The displacement uses 32 smooth regions per side. I fitted their vectors to edge lengths in 60 right-side poses from three schooling recordings, with extra weight on the forearm. The shape is mirrored across the horse. The earliest fit reduced compression at the elbow but stretched the forearm. The second pulled too hard the other way. The shipped fit reduces both counts at all three geometry settings.

## Matched motion checks

Each cell counts edges outside the interval from 50% to 150% of their own rest length. The same edge can contribute in multiple frames. These are geometry diagnostics. They include poses from the fitting lessons, so the scores do not measure independent generalisation.

| Detail | Elbow compressed | Elbow stretched | Forearm compressed | Forearm stretched |
| --- | ---: | ---: | ---: | ---: |
| Cinematic | 3,919 → 2,934 | 31,416 → 30,953 | 469 → 316 | 30,805 → 29,721 |
| Balanced | 751 → 507 | 7,102 → 6,958 | 74 → 37 | 7,326 → 7,046 |
| Performance | 137 → 110 | 1,065 → 1,048 | 12 → 7 | 1,295 → 1,243 |

The 44 poses per setting include schooling and cross-country. There is a trade-off near the back edge of the patch. The region classified as barrel gained 122 stretched edge samples on Cinematic, 44 on Balanced and 5 on Performance. The classifier uses the X coordinate 0.26 m to divide the regions. The correction ends at 0.225 m. Inspect that short overlap from below on a loaded stride. The number of edges contracted below 10% stayed at 36, 6 and 5 respectively.

On six builds at three resolutions the greatest displacement at full influence was 29.9 mm. At both extremes, affected triangle area stayed between 0.605 and 1.501 times rest and minimum face normal alignment exceeded 0.79. Over 1,311 consecutive poses, the maximum one-tick change in the elbow weight was 0.0763. Reverse seeks restored the same weights and the hair matched the skin.

## Reproduce

- Run tests/scapula.ts with tsx for the mirror, normal, hair-root and triangle checks.
- Serve the development build, set BASE to its URL and run tests/strain.mjs once with MUTE_ELBOW=1 and once without it.
- Run tests/blade-film.mjs with ELBOW=1 and OUT set to an empty capture folder. Omit ELBOW to check the independent shoulder motion.

The animated surface still creases in the tightest folds. Check both leads on uneven ground and collect hardware frame times. Two more relative position and normal targets increase memory use, particularly for the subdivided skin.
