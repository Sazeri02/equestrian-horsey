# Thalia over the first vertical · 0.9.4

Start with **Replays → Clear schooling round**. The last hind foot comes off the ground at tick 631. At tick 675 the rider has folded forward and the two forearms are close to the chest. By 695 the near knee is opening. The trailing front foot meets the grass at 716. The leading one follows at 723. Their separation is 7/120 s.

Extract the review ZIP and open **review/compare.html**. The first slider compares the same camera and tick in 0.9.3 and 0.9.4. The links under the slider open the originals. All twelve pairs come from the Chromium WebGL 2 renderer. The 960 × 540 captures use full detail except the Performance pair. Use **When the hoofbeats stop** to see the whole animal and to step between changes of support. In **Three views of one jump** the camera follows the rider more closely and the lower legs sometimes leave the frame. The film samples 48 poses in each of three views and plays them at simulation speed.

The current comparison page now opens with the 0.9.5 coat study and compares the 0.9.3 jump to 0.9.5. The original 0.9.4 images are retained as shoulder-094-*.jpg, with numerical files surface-094.json and rig-094-*.json. See [the new measurements](coat.md) for the revised results.

## Where to find the joints

The simulation owns the trajectory. Root motion uses venue (u,v) mapped to world (u, ground, −v) with positive Y up. Local X points forward and local Z to the right. The body adds breathing, balance, pitch and vertical motion. The feet have their own trajectories and are never translated a second time by the spine. See web/pair.ts and web/limb.ts.

| Anatomy | Animation driver | Remaining simplification |
| --- | --- | --- |
| Pelvis, lumbar back, rib cage and withers | Spine | Common transform. The back cannot flex between vertebrae. |
| Base of neck and head | Neck and Poll, with procedural bend and twist | Single neck link. Jaw follows the head. |
| Eyes, ears, lids, muzzle | Head group, paired mesh and curve controls in web/features.ts and web/pair.ts | Procedural blinking and breathing. |
| Shoulder and upper foreleg | LFUpper and RFUpper, with sliding proximal anchors | No separate moving scapula mesh. |
| Forearm and cannon | LFLower and RFLower, LFCannon and RFCannon | Segment rotations solve to fixed lengths. |
| Fore knee | LFCarpus and RFCarpus | Each interpolates halfway between the adjacent rotations about their shared centre. |
| Hip, thigh, stifle, gaskin, hock and hind cannon | LHUpper and RHUpper, LHLower and RHLower, LHCannon and RHCannon | Rotation about solved endpoints, without a separately skinned patella. |
| Fetlocks, pasterns and feet | LFFoot, RFFoot, LHFoot and RHFoot, plus rigid sole groups | Distal flexion and pitch coupled. |
| Tail | Separate procedural guides and hair strips | Shape responds to motion, with no hair collision solve. |

All 21 GLB skin joints have a common Rig parent and identity inverse binds. Named lookup leaves child order free. The simulation has retained its LH, LF, RH, RF event order. The two extra joints affect skinning only. tools/audit.mjs checks the names, parent set, transforms, triangle counts, weights, bounds and withers. tools/neutral.py checks independent import in Blender. The asset build used single-threaded OpenBLAS and reproduced both files exactly on this machine.

## What changed

The earlier foreleg raised a sharp ridge into the chest as the head tipped down. The revised animation delays the forward pitch of the thorax over the middle of flight. Between 49.4% and 94% of flight, a smooth envelope adds up to 0.182 radians of pitch and returns up to 67 mm of body height. Rider, neck and saddle follow the same pose. The simulation, timing and rail judge are unchanged.

At authoring time tools/forehand.py uses 14 pose examples and four offsets between the two forelegs. It penalizes changes in the skin weights that would pull the ends of an edge apart under these transformations. A second pass transfers part of the forearm and cannon influence to the new knee pivots. Each vertex retains at most four influences. This is an approximation based on authored joint ranges. It has no measured tissue elasticity or muscle collision model.

## Where it improves and where it regresses

tests/surface.mjs samples posed triangles on both forelegs. Each cell below is the mean percentage of triangles whose area falls below half or rises above 1.5 times the rest area. The arrow runs from 0.9.3 to 0.9.4. Each frame counts equally.

| Passage and ticks | Full chest | Full knee | Compact chest | Compact knee |
| --- | ---: | ---: | ---: | ---: |
| First vertical 595–765 | 7.59 → 4.11 | 3.95 → 1.01 | 6.11 → 3.36 | 4.24 → 2.42 |
| Back rail 1240–1350 | 11.69 → 6.10 | 3.59 → 1.27 | 9.41 → 4.91 | 3.86 → 3.34 |
| Course C 2700–2900 | 9.04 → 5.16 | 3.73 → 2.06 | 7.14 → 4.24 | 3.98 → 3.73 |
| First water 21310–21480 | 8.80 → 4.59 | 4.69 → 1.56 | 7.14 → 3.93 | 5.04 → 3.36 |
| Dressage 4060–4240 | 5.67 → 3.39 | 0.04 → 0.14 | 4.32 → 2.97 | 0.15 → 1.15 |

The first two windows use five-tick spacing. The other three use ten. Triangle selection uses rest centroids forward of x = 0.25 m, split at y = 0.66 m over the range [0.39, 1.395) m. Triangles of area at most 0.0000125 m² are excluded. Chest includes the upper leg. Full detail samples 15,885 and 2,700 triangles and Performance samples 3,270 and 649. This metric misses some inversions, contour errors, intersections and severe directional stretch. Some sharply compressed triangles remain. The worst single compact knee reading on course C increased from 13.10% to 13.71%.

A separate leg-edge measurement from tests/rig.mjs considers the fore and hind limbs together. The highest share of lengths outside the same ratio limits in 35 first-jump samples fell from 3.83% to 3.04% at full detail and from 2.91% to 2.35% at compact detail. At tick 675 the full-detail figure increased from 0.65% to 1.26%. The crease is still visible. At 695 the figure fell from 3.83% to 2.57%. Inspect the transition instead of relying on a single photograph.

Across 232 paired samples, all 928 shoe matrices matched numerically. The greatest distance between a knee pivot and its adjacent segment endpoint was below 10⁻¹⁵ m. These checks detect a broken chain. They do not prove natural movement. See reports/surface94.log, review/surface-094.json, review/surface-093.json and both sets of rig reports. Set REFERENCE to the extracted surface-093.json when running the comparison on another machine.

## Reading the motion export

tests/signals.mjs writes six losslessly compressed CSVs in review/stride-*.csv.gz. Open with gzip or a spreadsheet after decompression. Each row represents a simulation tick. Time is tick divided by 120, measured from the start of the recording. The competition clock starts separately. The first clip covers the complete schooling ride. The change clip requests the opposite lead at tick 300. The new lead takes effect at 320. The remaining four are contact, night, field and dressage windows.

- u and v give the venue position in metres. Yaw is in radians. Speed is in metres per second. Stride is nominal forward travel per cycle. Hz is the commanded gait frequency. When frequency is zero the declared stride is zero.
- Gait 0–4 means halt, walk, trot, canter or gallop. Phase is in cycles. Lead +1 means right and −1 means left. Only asymmetric gaits show it in the chart. Lift is in metres. Flight is negative on the flat and otherwise normalized from 0 to 1.
- Each mask uses bits 1, 2, 4 and 8 for LH, LF, RH and RF. Support is a binary solver decision. Down marks a new support, release indicates lift-off and beat is the callback sent to the sound system. Release is a timing cue for breakover. No continuous contact-confidence or measured toe-pressure channel exists.
- X, Y, Z are the world-space shoe centre in metres. Flex is in radians. Drift measures distance in millimetres to the centre at the start of uninterrupted support. Its value during swing is zero by convention and excluded from the distributions.
- All six CSVs are round-tripped through gzip. tests/signals.mjs checks event masks, finite values, stride frequency, phase, continuity and a 20 mm maximum centre drift. The 5,931 supported schooling samples have median 0.00065 mm, 99th percentile 0.00359 mm and maximum 0.46545 mm. This is the numerical precision of a constrained point. Rim displacement can still reach about a centimetre in a turn.

The chart shows seven 296-tick windows. Only the first includes photographs. Each photograph comes from the actual 800 × 450 WebGL 2 game renderer with a separate side camera. The chart matches a requested tick to the nearest saved image in the same uninterrupted support interval. The caption identifies its tick. The timeline reads exact contact bits at every tick and rounds the other display values. See contact-frames.json and contact-timeline.json for the samples.
