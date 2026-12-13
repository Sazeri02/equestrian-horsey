# Motion and contact review · 0.9

For the new comparison of loaded shoes, rider joint lengths, tail and inward balance see [Turning and hoof contact](balance.md). The rest of this note records the earlier schooling and night studies through 0.8.1.

## Follow the first vertical

In the game, select **Replays → Clear schooling round**. Pause with Space, switch to Trackside with C and use the arrow keys to move by 1/120 second. In the source tree, run `npm run dev` and visit `/tests/lab.html`. Choose **Right pair** or **Left pair** to see the leg segments against a half-metre grid. Choose a moment to jump to a known pose. The markers and joint display can be turned off independently. The grid is a development surface.

| Tick | Look for |
| ---: | --- |
| 628 | The last preparation before the vertical |
| 645 | Hind push and rider closing at the hip |
| 675 | Folded forelegs and hands moving along the crest |
| 716 | The left fore takes weight on a right-lead approach |
| 723 | The right fore follows |
| 750 | Return to canter |

Extract the review archive and open `review/compare.html` in a browser to move through both builds together. Firefox 142 loaded all 36 images with the network disabled. The managed Chromium on the test machine blocks local file pages. In that situation use the preview, or serve the extracted review directory on localhost as for the game. The review archive includes matched views from two builds in `review/stride-<tick>-07.jpg` and `review/stride-<tick>-08.jpg`. Both use the same recorded controls and camera. The simulation, skin weights and posing differ. The 207 source frames for `motion/contacts.mp4` were rendered at five-tick intervals with Chromium WebGL 2. They play at normal speed and then quarter speed. The real-time recording is separate.

## Coordinate and rig contract

One unit is one metre. The model faces +X, +Y is up and +Z is the horse’s right. The simulation controls travel and heading. `web/pair.ts` maps venue (u,v) to (x,−z) and rotates around Y. The mesh and Rig root are siblings. The original 19 joints and the [two carpal joints added in 0.9.4](shoulder.md) use identity bind transforms and a common parent. Each final leg transform maps a bind segment into the posed model in one step. Looking up bones by name decouples the solver from GLB child order.

| Driver | Ownership |
| --- | --- |
| Spine | Carriage of the ribcage and pelvis, pitch, bank and respiratory motion of the trunk. The saddle follows this frame. |
| Neck, Poll | Neck pivot and head pivot. Attached procedural features handle the ears, lids, eyes, muzzle, face straps and mane. |
| LH, LF, RH, RF | Left hind, left fore, right hind, right fore in simulation contact order. Positive Z is the right side. |
| Upper, Lower, Cannon, Foot | Four suffixes per leg. Fore chains run shoulder → elbow → carpus → fetlock → sole. Hind chains run hip → stifle → hock → fetlock → sole. The terminal segment carries the hoof. |
| Seat and stirrups | A separate rider follows the saddle frame. The hip closes over the effort and reopens before landing. Elbows and knees have two-segment solves. The leather sections are built last, from the bit to the hand. |

The solver in `web/limb.ts` distributes shortening over three links. It slides the proximal attachment along the moving body, softens the approach to full extension, then solves the intermediate bends in a plane containing the two anchors. The rotations carry bind directions onto the solved directions. A forward X axis rotated towards +Y about +Z raises the nose. Ground pitch and bank are sampled from four points under the shoe. The nearest-neighbour weight smoothing in `tools/sculpt.py` is an authoring operation. The browser uses ordinary skin weights.

The inspector reports internal angles in degrees, with 180° straight. **Slide** is the distance from the neutral attachment on the moving trunk, followed by its engineering review threshold. **Length Δ** is the largest absolute change in segment length. Red measurements flag an excursion over 220 mm fore or 80 mm hind, or a length discrepancy above 0.01 mm. These are regression limits chosen for this model. They have no clinical meaning.

## Measurements

The earlier solver placed the two representations of an upper joint as much as 291 mm apart in the school and 490 mm apart on the sampled cross-country sector. These numbers describe reference points inside the skin. The current paired transforms and sole targets agree to within 0.01 mm in all six tests. A separate repeated-seek test measured a maximum 0.055 mm of planted drift and 0.407 mm of rein endpoint error in the 207 samples.

To isolate changes in shape, the fixture measures skinned edge lengths divided by bind lengths. It samples 35 frames at five-tick intervals from 595 to 765. It includes edges at least 9 mm long whose lower-index endpoint has height 0.13–1.38 m, |X| ≥ 0.29 m and |Z| ≥ 0.076 m. The region includes some body surface. An edge counts once when its ratio is below 0.5 or above 1.5. The reported fraction is the mean across the frames.

| Model | Edges per frame | Mean fraction in 0.7 | Mean fraction in 0.8 | Highest frame p99 ratio in 0.8 |
| --- | ---: | ---: | ---: | ---: |
| Full | 45,604 | 7.68% | 1.54% | 1.836 |
| Compact | 11,266 | 7.51% | 1.23% | 1.689 |

The first pass with the new legs still snapped the rider upright as the preparation signal cleared. Carrying preparation into the first part of flight reduced peak one-tick movement of a point at head height on the torso from 74.3 to 37.0 mm during the schooling round. It is measured in the horse’s frame before the final head adjustment. The hand follows the neck and keeps an arm reach limit.

The full schooling contact test sampled 5,750 ticks. The 95th and 99th percentile drift values were 0.003 mm and 0.004 mm, with a peak of 0.465 mm. This test includes contacts outside the shorter motion study.

## Night takeoff in 0.8.1

The ground limit at release worked for a hind leg near neutral. It immediately pulled a trailing foot forward when that foot started beyond the limit. At fence 4 on course C the left hind moved forward by 199.7 mm at tick 2,786 relative to the body. Revision 7 preserves the part of the excursion already present at takeoff, then fades that correction over the first eighth of the effort. The displacement at the same tick is now 6.2 mm. The peak one-tick rotation of an upper hind segment in the 2,200–4,000 window decreased from 16.94° to 5.11°.

The two-sided comparisons in review/compare.html show the earlier schooling change and this separate night change. Review/night-6-2785.jpg and night-7-2785.jpg show the last approach pose. Move to 2786 and 2787 to see how the white sock moves. Both versions use the same full-detail rendering, tracked camera and inputs. The first school jump is unchanged from 0.8. Its 171 sampled poses and 35 mesh measurements agree across those two versions.

The table gives the largest absolute change along the forward axis of either hind hoof at the instant of release, in the moving body frame. It is a continuity test for a single instant. Ground slip during stance is measured separately.

| Recorded ride | Takeoffs | Revision 6 | Revision 7 |
| --- | ---: | ---: | ---: |
| Clear school | 8 | 53.2 mm | 53.2 mm |
| Back rail | 8 | 53.2 mm | 53.2 mm |
| Night C | 14 | 200.2 mm | 52.7 mm |
| Cross-country | 35 | 258.0 mm | 84.3 mm |
| Cross-country with refusal and return | 35 | 250.7 mm | 82.2 mm |

The separate browser test runs the full model at all 100 recorded takeoffs. At each instant it measures the larger of the two upper hind rotations. The first-tick p95 decreased from 20.33° to 6.23°. Across the release and following 15 ticks, the largest single change decreased from 22.58° to 8.57°. See review/releases-6.json and review/releases-7.json for the individual efforts. These 100 observations include repeated routes and identical approaches.

## Known limits

The most extended fore attachment travels about 204 mm relative to neutral in these samples. Some compression remains in the tucked legs. The torso, neck and terminal hoof segments still combine structures that could move separately, including lumbar motion, neck curvature and fetlock compliance. The rider has a simplified spine and facial rig. The recordings do not establish anatomical fidelity, clearance of every body surface or the timing of a real horse. The next comparison should focus on tight turns on uneven ground.
