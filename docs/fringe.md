# Breaking up the ends of the tail

[Watch the 49 matched frames](../evidence/circuit/fringe.mp4) of the previous and revised tail, left and right. In this WebGL 2 side study the arena is partly hidden and the highest flick leaves the crop. [See the whole horse on WebGPU](../evidence/circuit/fringe.jpg) at 60, 97, 122 and 155 ticks after takeoff. This is the guided Athens Challenge replay at fence seven, captured with software rendering. Six simulation ticks per frame give the comparison its 20 fps playback cadence. Live frame rate remains a separate question.

The horse in the uploaded long competition fans its tail out as it leaves the blue gate around 1h24m28s–1h24m31s. Later it flicks to one side behind the rails. The earlier game tail read as a heavy solid brush from the side, with most of the locks ending together. The new cut varies through the last third. Smaller locks bend away from the core and taper more steeply. The root, middle and centre guide retain their trajectories.

## Checks

* Run `npx tsx tests/silk.ts` across six coats at both detail settings. For the first full detail coat, measure arc length from section 13 to the tip relative to the centre lock. The lower and upper quartiles went from 94% and 101% to 71% and 88%. The centre stayed at 518 mm. The compact version measures from section eight.
* With BASE pointing to the dev server, run `node tests/tail-room.mjs` and `node tests/hair.mjs --check`. All three settings kept 12 mm minimum clearance from the leg envelopes over 526 frames each. The hair test’s minimum cross section was 129.79 mm. Collision volumes approximate the leg. Some oblique views still hide a hoof.
* `node tests/landing-tail.mjs` passed all ten Challenge routes, 216 jumps and 25,970 samples. Peak lift comes 92–125 ms after contact. Maximum endpoint travel over a single tick fell from 111.84 to 108.00 mm compared with the earlier published sweep. The highest lock reached 465 mm above the dock.
* The [previous 100-landing check](stream.md) flagged 48 high flicks and eight early peaks. This change preserves the centre guide used by `node tests/landings.mjs --check`. Its stricter height and timing limits remain unresolved. Continue reviewing the highest flicks against the reference at 1h20m12s–1h20m14s and the following recovery stride.
