# The hind pair at the crest · 0.10.271

[Grey on sand, previous above and revised below](../evidence/circuit/hocks-271/hind.mp4) · [Bay on grass](../evidence/circuit/hocks-271/bay.mp4)

In the side views at 5493.24–5494.45 and 5567.68–5569.68 of horse1.mp4 the hocks stay distinct below the rump when the rider begins opening at the hip. In the lower shot at 5588.2–5589.7 the hind shoes trail the saddle as the rider starts to rise. The chase shot at 58.55–60.95 of horse2.mp4 shows the hind pair disappearing behind the tail in projection. The profile makes the angles easier to see.

The adjustment redistributes bend along the hind chain as the fetlock travels behind the hip. The stifle moves forward and the hock drops. The horse's lead sets which side opens farther. The adjustment fades out by 71.4% of flight and only acts over rails. A wider range pinched the stifle on shorter spans in Aachen and Doha. It now tapers between 88 and 71 cm of hip-to-fetlock reach. The simulation, ground contact, shoe targets and pole tests have not changed.

## Test rides

Compared [measurements from 0.10.270 and this build](../evidence/circuit/hocks-271/angles.json) using tests/gaskin.mjs on each Challenge route. We sampled both hind legs at 120 Hz from 26% to 94% of flight, alternating surfaces and detail levels across the ten venues. Counts are samples, so a single jump contributes many poses.

| Measure | Previous | Current |
| --- | ---: | ---: |
| Hind leg samples | 32,274 | 32,274 |
| Hock within 10 cm of hip height or higher | 5,933 | 5,454 |
| Hock angle below 90° | 3,712 | 3,657 |
| Hock angle below 75° | 568 | 568 |
| Hip-to-hock distance below 33 cm | 195 | 195 |
| Minimum distance | 28.45 cm | 28.45 cm |
| Largest change between consecutive hock displacements after 84% of flight | 7.94 mm | 7.94 mm |
| Toe target error | 0 | 0 |

The motion test now guards high hocks, angles under 90° and short spans. The six horse builds share the solve. One rejected trial left 1,345 high hock samples, but in Cinematic Challenge the number of lower leg edges compressed below half length rose from 1,826 to 2,634. The final version holds that count at 1,826 and brings root mean square strain at the stifle from 17.13% to 16.79%. The shorter release passed the original edge strain checks across 132 schooling and 198 Challenge poses at each of three detail levels. The tail-room check measured a 12 mm minimum against the leg envelopes over 526 poses per detail level. No strand entered a hoof interior. TypeScript and the simulation checks in tests/hock.ts passed.

## Visual review

The Cinematic replays show Athens Challenge 6 from takeoff +5 through +115 ticks, every ten ticks at half speed. WebGL 2 uses Trackside with compact scenery. WebGPU uses Portrait with full scenery. Both are offline SwiftShader captures. The rider and flag briefly obscure the leg. A sharp crease remains on the grey where the gaskin meets the thigh at full tuck. Inspect skin weights in that area and the spacing of the hind pair from behind. Hardware pacing and the extreme short-span poses still need review.
