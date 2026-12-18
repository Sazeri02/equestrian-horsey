# The tail after a bigger fence

At 5741.5–5742.7 in horse1.mp4, the bay comes down over the village fence. The ends of the tail are still travelling upward when the front legs take the weight. The tail folds, then falls and streams behind. The shorter chase recording at 55.6–58.6 helps check how much of the rider the movement covers from behind.

The delay now varies down the length of each bundle. The middle changes direction before the ends and the outer hairs spread as they rise. The effect scales with flight duration, speed and the individual horse's carriage. It fades as the horse gathers for another jump. This is a pose calculated from replay time. There is no hair simulation between frames.

[Trackside comparison on grass](../evidence/circuit/crest-289/track.mp4) shows 0.10.288 above and 0.10.289 below. [Follow on sand](../evidence/circuit/crest-289/follow.mp4) shows the new movement from behind. Both use Thalia at Athens Challenge 12 under floodlights, taking one sample every ten ticks and playing at half speed. The WebGL2 comparison uses compact scenery and the WebGPU view uses full scenery. The twelve WebGL2 draw counts match the earlier build. Both renderers run in software here.

## Vertical position of the first long lock relative to its root

| Milliseconds from contact | Before, mm | After, mm |
| ---: | ---: | ---: |
| −165 | −590 | −587 |
| 0 | 23 | 127 |
| 125 | 244 | 630 |
| 250 | −132 | 197 |
| 458 | −994 | −994 |

These measurements come from the regular game rig. Perspective and motion blur limit what can be inferred from the competition footage. The compact and regular rigs reproduce the same respective heights on reverse seek in tests/tail-crest.mjs.

The landing regression sampled 25,970 frames over 216 jumps on ten courses. The largest single tick of tip travel was 117.3 mm. The lift peaked between 125 and 158 ms after touchdown. This check caught abrupt settling when the next gathering aid arrived during the landing stride. The ends now coast through that change.
