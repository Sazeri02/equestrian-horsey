# Expert approach distance study after 0.9.23

The Expert assist limits automatic cadence changes to 3.2 percent. In the seven-fence manual fixture at neutral pace all 14 unsupported takeoffs were on the first horse. A longer planning distance could let the horse start making smaller changes earlier.

Run `bash evidence/expert-horizon.sh` at the repository root with the 0.9.23 source, dependencies and Emscripten available. The [script](expert-horizon.sh) compiles separate temporary modules. The [test](expert-horizon.ts) repeats each of 35 straight practice lines with all three horses at three pace inputs. Each case includes manual requests from 6 m and 7.5 m and a third ride without an effort request. See the [observed results](expert-horizon.txt). The published game keeps 33 m.

| Planning distance | Neutral pace | Longer stride input | Shorter stride input | Hind support across 630 requests | Previously supported efforts lost |
| --- | ---: | ---: | ---: | ---: | ---: |
| 33 m | 140 | 170 | 140 | 450 | 0 |
| 42 m | 146 | 210 | 204 | 560 | 0 |
| 48 m | 198 | 206 | 206 | 610 | 0 |
| 54 m | 210 | 188 | 146 | 544 | 0 |
| 60 m | 210 | 154 | 164 | 528 | 16 |

The wider searches allow up to 23 whole cycles in the candidate set to cover the extra distance. The 33 m control with that same candidate count reproduces the original totals. All 630 requests per variant finished, and all 315 withheld requests produced refusals. Non-hoof events and results matched. The comparison checks fence cues and request timing over 1,171,518 tick pairs for each variant.

The best of these fixed ranges was 48 m. Extending to 54 m looked better on the smaller neutral sample, then lost ground on the other paces. This study covers only straight entries. A choice for competitive riding should also consider changes of pace during the final approach, alternative lines, closely spaced obstacles, visual clearance and replay compatibility.
