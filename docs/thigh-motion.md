# The fold above the hock · 0.10.259

[Compare the jump at half speed](../evidence/circuit/hip-259/fold.mp4) with 0.10.258 on the left and 0.10.259 on the right. Look at the bottom of the haunch above the folded hind leg. The difference at playing distance is slight. [Earlier close view](../evidence/circuit/hip-259/before.jpg) · [Current close view](../evidence/circuit/hip-259/after.jpg) · [Full WebGPU frame](../evidence/circuit/hip-259/flight.png).

The bay in horse1.mp4 at 5368.3–5370.7 seconds and 5493.35–5494.35 seconds shows how the curve of the thigh changes as the hind legs open and the forefeet take the load. The chase view in horse2.mp4 at 58–60.4 seconds shows the two legs together during recovery. These are visual guides. The camera cuts and obstacle wings make exact surface measurements impractical.

I refitted the 24 mirrored offsets of the [outer thigh](outer-thigh.md). The fit uses skin transforms in the horse’s local frame and gives extra weight to the shortest deformed edges on both hind legs. A stronger lift gave a sharper point just above the gaskin. Another trial reduced mean strain but increased severe compression in Balanced. The selected fit retains the same rig, angle driver, toe targets and guard hair deformation. It adds no work to the frame loop.

## Measurements

[Detailed counts](../evidence/circuit/hip-259/measurements.json) use the preceding thigh study’s after values as the starting point. The same bay, leads and jumps informed the fit and the checks. Each row covers 132 schooling poses and 198 poses over nine Challenge jumps in Athens, Rome and London. Severe compression counts edge samples below 10% of their rest length. RMS is the root mean square relative length error in the stifle region.

| Detail | Schooling severe | Challenge severe | Schooling RMS | Challenge RMS |
| --- | ---: | ---: | ---: | ---: |
| Cinematic | 16 → 12 | 34 → 32 | 14.10% → 13.95% | 17.23% → 17.13% |
| Balanced | 5 → 2 | 6 → 5 | 13.79% → 13.64% | 16.78% → 16.68% |
| Performance | 0 → 0 | 3 → 3 | 13.80% → 13.65% | 16.82% → 16.72% |

The lower hind leg measures stayed unchanged. Over the Challenge jumps, Cinematic samples below half length fell from 69,238 to 67,274. Samples over 150% rose from 230,465 to 230,679. Balanced gained one stretched sample. The crease remains visible and the hindquarters are still heavy at full tuck. Check the other mounts, a rear three-quarter camera and jumps outside the fit set.

## Reproduction

With BASE pointing at the source server, run the following commands. The Trackside clip uses Athens Challenge 7, ticks 6845 through 6965 at five-tick intervals, with the Cinematic horse and compact arena. All graphics checks here used Chromium software rendering. The captures give no hardware performance result.

```sh
HAUNCH=1 node tests/strain.mjs > ../school.json
node tests/haunch.mjs > ../challenge.json
node tests/haunch-check.mjs ../school.json ../challenge.json
node_modules/.bin/tsx tests/pelvis.ts
node_modules/.bin/tsc
SUNLIT=1 OUT=../sun node tests/ionic-ride.mjs
GPU=1 FULL=1 SUNLIT=1 AT=61,86,111,126,156 OUT=../gpu node tests/ionic-ride.mjs
```
