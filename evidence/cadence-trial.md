# Experimental stride timing after 0.9.22

Run `bash evidence/cadence-922.sh` from the repository root with the [build tools](../docs/release.md) available. The script builds a separate WebAssembly module and writes the sample data to `../review/adaptive922.json`. The shipped game and the three archives retain the original stride timing.

| Cross-country takeoffs with hind support at commitment | Ordinary cadence adjustment limit |
| --- | --- |
| 53 of 70 in the game | 0.075 |
| 69 of 70 with earlier planning and a revised phase target | 0.075 |
| 70 of 70 in this follow-up | 0.081 |

The [first experiment](../docs/push.md) moved the detection and planning distances and the phase target. This follow-up also raised the cadence adjustment limit on the field for assists other than level 2. The [output](cadence-922.txt) includes 107 and 109 events other than hoof contacts across the two field rides. Every one matched its original tick and payload. The final times and penalties matched as well.

The test checks the simulator’s contact flags on two recorded routes. It cannot establish visual or physical plausibility. The stadium C trace still has one unsupported takeoff. Before adopting the change, separate stride planning from fence selection, check replay compatibility, inspect planted hoof motion, and repeat with other horses, angles, speeds and assist levels.

## Keeping the rider's fence cues unchanged

Run `bash evidence/stride-preview.sh` in the 0.9.22 checkout with GNU patch and the same build tools. The [patch](stride-preview.patch) gives stride planning its own search out to 32 m. The game continues to use the existing fence selection code for the aiming cue, jump request and judgement. The patch is applied to a temporary copy in the review workspace.

The [comparison](stride-preview.ts) runs Guided on every single and linked field practice line, each available route, all three horses and three pace inputs. Over 459 rides the [record](stride-preview.txt) shows 581 of 738 takeoffs with hind support on 0.9.22 and 733 with the patch. No previously supported takeoff lost support. Fence selection and distance agreed for 1,147,525 ticks, where changing the detection range directly had produced 54,925 differing ticks. All compared non-hoof events, penalties and finish states matched.

Each Miss row identifies the practice course, zero-based horse index, pace input, alternative line, fence number, tick and contact mask. At three misses all four feet were airborne. At the other two only a forefoot had contact. All five occurred on linked lines. The test leaves manual and expert requests, the motion of the actual rendered shoes and compatibility with saved rides for review.
