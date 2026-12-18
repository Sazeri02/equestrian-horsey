# Tail update cost · 0.10.303

The profile of each lock stays fixed between frames. The groom now stores the spread from the dock, two wave factors, the taper at the base and the weights for wisps and spray. Each moving pose still evaluates the live wind, stride phase, turn, flight, landing and leg constraints. The update skips the lateral squeeze calculation when there is no launch weight. The helper continues to use Three.js for normals.

## Verification

- A paired comparison against the prior implementation checked 90 different poses on each of six mounts at both densities. All position and normal arrays were identical in 1,080 comparisons.
- Run `npx tsx tests/lock-shading.ts` to check shared normals across the opaque locks and the transparent fringe against an independent geometry normal calculation. All 132 poses passed, including the tapered tips.
- A local Node test alternated the two versions, 120 updates per interval for Selene at 6 m/s on a turn. After two warm-up pairs the median CPU time over eight pairs fell from 1.284 to 1.114 ms at compact density, and 4.613 to 4.165 ms at full density. Wall time on a busy machine can vary. These measurements exclude rendering, other body parts and the simulation. The cached profile adds six numbers per section, about 123 kB of raw double values at full density before runtime overhead.

All 14 uncompressed frames of [the night turn](leaves.md) matched the 0.10.301 run on each renderer at full detail. The first comparison sampled every other pose, which changed the shutter history after the first frame. The repeat used the same camera history and all 14 original ticks, 2028 to 2184. The shared normal check is now part of the regular suite.
