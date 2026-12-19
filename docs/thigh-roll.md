# The hindquarters in motion · 0.10.359

[Sienna on grass](../evidence/circuit/thigh-roll-359/day.mp4) · [Three close views](../evidence/circuit/thigh-roll-359/day.jpg) · [Selene under floodlights](../evidence/circuit/thigh-roll-359/night.mp4) · [Three close views](../evidence/circuit/thigh-roll-359/night.jpg) · [Matched samples](../evidence/circuit/thigh-roll-359/captures.json)

Watch the back edge of the thigh as the hock comes forward before takeoff and again as the horse gathers after landing. The chestnut in horse1.mp4 at 6052.5–6055.6 seconds and the bay clearing the rails at 6207.62–6210 show the lower muscle drawing up with the stride. The rear view in horse2.mp4 at 54.55–58.55 helps separate the timing of the two legs.

Each side now follows its own femur relative to the spine. Folding the lower leg alone no longer has to stand in for this motion. On Balanced and Cinematic a pair of additional shape targets moves the lower edge of the muscle up to 52 mm forward and 15 mm up. Skin normals turn with the surface and the fine coat moves with its roots. The outline stays round with the legs stretched behind the body. Performance keeps the previous mesh. The joint positions, shoe targets, simulation and recordings are unchanged.

The movies show build 358 on the left and 359 on the right. Each uses 13 Trackside samples from a clear Athens Challenge ride at fence 12. The interval is 18 simulation ticks, or 150 ms. The close views use a separate side camera. All are Balanced at 720 × 405 with software rendering. Sienna uses WebGL2 by day and Selene uses WebGPU on sand at night. Timing, heading, hind landmarks in millimetres, scores, draw calls and triangle counts matched across builds. The samples show the motion at its intended speed. They cannot establish hardware frame rates. The black flicker on the grey's belly appears in both builds and needs a separate lighting fix.

## Checks

Run `npx tsx tests/hamstring.ts` for both detailed meshes of all six mounts. The check covers motion on both sides, the boundary of the correction, normals, triangle orientation and alignment of hair roots. Use `MOUNT=2 OUT=../review/sienna node tests/hind-profile.mjs` and `MOUNT=3 GPU=1 OUT=../review/selene node tests/hind-profile.mjs` with the [source server](HANDOFF.md#repeat-the-checks) for lossless frames.

The [strain checks](tuck.md) compare 358 with 359. The first column of counts covers all sampled rear edges. The others cover the stifle region. Each observation compares length in the pose with length at rest. Repeated observations count separately. The first two sets informed the adjustment. The seven additional venues test it on 28 further efforts.

| Test set | Detail | Below 10% | Below half | Above 150% |
| --- | --- | ---: | ---: | ---: |
| 132 Schooling poses | Cinematic | 4 → 4 | 14,406 → 14,324 | 19,323 → 12,515 |
| 132 Schooling poses | Balanced | 0 → 0 | 3,226 → 3,184 | 3,928 → 2,399 |
| 132 Schooling poses | Performance | 0 → 0 | 1,072 → 1,072 | 896 → 896 |
| 198 Challenge poses | Cinematic | 23 → 16 | 48,807 → 48,778 | 210,072 → 199,867 |
| 198 Challenge poses | Balanced | 4 → 4 | 10,625 → 10,613 | 46,761 → 44,565 |
| 198 Challenge poses | Performance | 0 → 0 | 3,426 → 3,426 | 10,877 → 10,877 |
| 616 further poses | Cinematic | 50 → 45 | 155,715 → 155,752 | 689,823 → 657,617 |
| 616 further poses | Balanced | 11 → 10 | 34,121 → 34,108 | 153,286 → 146,199 |
| 616 further poses | Performance | 1 → 1 | 10,873 → 10,873 | 35,473 → 35,473 |

The extra Cinematic poses have 32,206 fewer observations above 150% and 37 more below half. Severe compression remains on some poses. Lower hind leg stretch counts, compression counts and root mean square strain match 358 throughout. Review the extended leg, hindquarters at full tuck, and memory and frame time on physical graphics hardware.
