# The outer thigh · 0.10.358

[Hind leg placement before and after](../evidence/circuit/thigh-line-358/stance.jpg) · [Profile](../evidence/circuit/thigh-line-358/profile.jpg) · [Canter and landing](../evidence/circuit/thigh-line-358/align.jpg) · [Day on grass](../evidence/circuit/thigh-line-358/playgl.mp4) · [Night on sand](../evidence/circuit/thigh-line-358/playgpu.mp4)

In the final turn and departure in horse1.mp4 at 6174.12–6180.62 seconds, the outer thigh flows into the muscle above the hock as the leg opens. In the [previous profile](hind-support.md), a dark V cuts across that muscle. Lifting the underside of the rump directly increased skin compression in flight. The shipped change keeps the outline of the standing mesh.

At model setup, the normals on the outside of each thigh blend toward a sloping curve across the crease. The same falloff reduces the amount of baked shadow inside that patch. The central channel and lower leg keep their original normals. Guard hairs and coat lighting use the revised surface. The separate skin correction uses the existing joint angles with twelve additional samples, each limited to 1.8 mm per axis at unit activation. Only Cinematic and Balanced use these extra samples. Simulation, bone transforms and recorded inputs are unchanged.

The standing comparison shows 355 and 358. The profile shows 357 above and 358 below. The four side views and the two movies show 357 on the left and 358 on the right. The camera and sampling times follow [the hind support comparison](hind-support.md). All captures use software rendering. The 15 samples in each movie matched for heading, score, draw and triangle counts. The side views also matched each hind joint to the millimetre. The change covers about 0.6% of the frame at riding distance. The moving patch reads slightly darker on average at night, even though the crease at halt in daylight is lighter.

## Checks

The new test in `tests/thigh.ts` checks the blend on both sides of all six mounts across all three detail settings. Outside the patch, normals calculated from the mesh are preserved. Within the patch the smallest dot product between the original and adjusted normals exceeded 0.80. The other three channels of the coat mask stayed identical.

The [strain commands](tuck.md) use the same recorded ticks and rest edges for 357 and 358. The first column of counts covers all sampled rear edges, including the lower leg. The last two report the stifle region only. Each count is a number of edge observations over the full set of poses. Repeated observations of the same edge count separately. The seven additional courses cover 28 efforts with the live shoe orientation.

| Test set | Detail | Below 10% | Below half | Above 150% |
| --- | --- | ---: | ---: | ---: |
| 132 Schooling poses | Cinematic | 5 → 4 | 14,504 → 14,406 | 19,363 → 19,323 |
| 132 Schooling poses | Balanced | 0 → 0 | 3,230 → 3,226 | 3,947 → 3,928 |
| 132 Schooling poses | Performance | 0 → 0 | 1,072 → 1,072 | 896 → 896 |
| 198 Challenge poses | Cinematic | 26 → 23 | 49,121 → 48,807 | 210,588 → 210,072 |
| 198 Challenge poses | Balanced | 4 → 4 | 10,649 → 10,625 | 46,940 → 46,761 |
| 198 Challenge poses | Performance | 0 → 0 | 3,426 → 3,426 | 10,877 → 10,877 |
| 616 further poses | Cinematic | 61 → 50 | 156,705 → 155,715 | 691,222 → 689,823 |
| 616 further poses | Balanced | 13 → 11 | 34,167 → 34,121 | 153,683 → 153,286 |
| 616 further poses | Performance | 1 → 1 | 10,873 → 10,873 | 35,473 → 35,473 |

These are fitting data. A stronger correction cut the Cinematic Challenge count below 10% from 26 to 13 but also increased observations above 150% from 210,588 to 212,433. The smaller correction improves both measures. The lower hind leg retained identical stretch counts, compression counts and root mean square strain throughout. Some severe folds remain. Review other horses in motion, especially near maximum tuck, and check rendering speed on physical hardware.
