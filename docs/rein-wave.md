# Slack leather on landing

[Inspect rein movement](../evidence/circuit/rein-wave.mp4) on the Athens Challenge. The upper view is the previous movement, with the revised movement below. Both use the Cinematic horse. A 40 fps sequence at riding speed is followed by a slower repeat. The inspection lens follows the line between the rider's near hand and the bit.

In horse1.mp4 at 54:03.9–54:08.6, the pair turns in, jumps the aqueduct, lands and turns again. The rider stays low as the neck reaches, then recovers. The source supports the timing of that recovery. The thin strap and the amount of slack cannot be measured precisely at this distance.

The earlier landing curve moved as one arc. A damped motion now travels along the rein as the horse takes weight. It fades at the hand and mouth and vanishes on a tight rein. The two ends of the loop move in opposite directions to limit the variation in strap length. It starts 50 ms before the landing marker and is gone by 520 ms after it. The effect is an approximation driven by the replay clock. It cannot feed force back to the bit or hand. Dressage, cross-country and the salute are unchanged.

## Checks

On 22 landings from two recorded courses, each of the three detail levels supplied 4,972 arm samples. The largest local vertical change was 6.83 mm. Visible length differed from the earlier shape by at most 1.06 mm. Endpoint error stayed under 0.001 mm. Four out-of-order seeks per window reproduced the original poses. The maximum full step in visible length, including the arm and neck movement, was 11.54 mm.

The first trial added up to 13.63 mm in the synthetic strap cases. The revised shape keeps that under 4.1 mm. Check for contact with the mane and saddle during sharp turns, brief overlap at the glove and aliasing when the camera pulls back. This motion is easy to miss at normal follow distance.

Run npm test and serve the source with Vite on port 5330. Then use the following commands.

```
node tests/rein-wave.mjs
OUT=../side node tests/rein-views.mjs
```
