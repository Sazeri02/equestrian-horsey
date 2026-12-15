# Markopoulo and the horse in motion · 0.10.1

[Press stand and officials](../evidence/circuit/athens.jpg) · [Six coats](../evidence/circuit/horses.jpg) · [Grass and sand](../evidence/circuit/footing.jpg) · [Foreleg sequence](../evidence/circuit/reach.jpg)

## Watching the films

I reviewed these additional passages directly from the uploaded video streams at the sampling rates below. [Earlier observations](grand-prix.md#competition-film-study) cover the rest of the timeline at wider intervals. This is selective motion analysis. The recordings and broadcast audio are excluded from the distribution.

| Reference | Frames requested per second | Observation and effect on the game |
| --- | ---: | --- |
| horse1 · 1:08:16–1:08:24 | 1 | The camera follows a bay past the seats, then a canopy with long inclined struts. The taller structure belongs behind the crowd. |
| horse1 · 1:27:55–1:28:06 | 1, then 2 at 1:28:00–02 | The grey horse turns in full sun, clears the blue waves and enters deep shade. The wide view shows the stepped blue seating, gallery, palms and flag line together. This guided the new east-side structure and the extent of shade at the opposite rail. |
| horse1 · 1:28:06.3–1:28:13.2 | 1.8 | The collecting end has a glazed booth, flags, a large screen and a passage beside the rails. The closer rail stays shaded after the landing. The game has a separate officials’ booth. Matching the screens, access points, dressing and sight lines still needs work. |
| horse1 · 1:43:58.6–1:44:00.7 | 4 | Under lights, the forelimbs reach then take the weight as the hindquarters clear the first fence. The next effort follows quickly. I checked both the unsupported and loaded elbow across four in-game approaches. |
| horse1 · 1:48:57.8–1:49:02 | 3 | A red-coated rider stays forward on landing past the miniature facades. The dark tail lifts above the croup and settles as the horse reaches forward. Further work includes the rider’s release, crowd density and ornamental fence wings. |
| horse2 · 00:18–00:20.5 | 4 | From the pursuit camera, the grey’s tail sweeps across the hind legs. A dark bay tail on Selene obscured the colour transition. The new plume starts darker at the dock and lightens toward the tips. |

## Venue and horse changes

The Athens press stand now sits behind the tiers, with two floors, a trussed roof, angled columns, desks, monitor backs, balcony glazing and a break in the flag line. The south end uses a smaller officials’ building with steps. Front tents obscure the lower level in low shots. The ten stops still share this officials’ module, a 90 × 120 m footprint and the lower bowl. The arena dimensions and shadows are artistic estimates.

Each site has a ground lighting function sampled by grass, individual blades and sand. Raised sand prints inherit the floor's interpolated intensity. The Paris truss pattern, Geneva light pools and outdoor roof shade are baked into these samples. The tracked directional shadow still follows the horse. Ground patterns do not occlude all riders or props. More work is needed on transitions into shade, reflected light and distant materials.

Each horse now uses its own mane, forelock, ear and tail palette. Selene has less regular dapples, Sienna has chestnut hair and Vesper has dark hair and lighter hoof walls under all four socks. WebGL 2 draws a star on Thalia, a narrowing blaze on Sienna and a snip on Vesper. WebGPU retains the geometry colours and lacks this shader detail. The six mounts share a skeleton, three motion profiles and one body shape.

## Elbow deformation

The breastbone now carries a wider band of the lower chest, tapering toward the shoulders. The left and right forearm contributions change more gradually across the midline. This changes skinning in the rest pose. Joint positions, IK, reins, collision rules and recorded inputs are unchanged.

In the [paired measurements](../evidence/circuit/strain.json), an outlier is an edge shorter than half or longer than one and a half times its rest length. The same edge can count in multiple poses. Both leads are pooled. The baseline is 9ce2e49. The [previous study](elbow.md) gives region bounds, tick ranges and the contact procedure.

| Detail | Whole body, 44 poses | Forequarter, 308 poses | Compressed elbow edges before contact | Compressed elbow edges under load |
| --- | ---: | ---: | ---: | ---: |
| Cinematic | 173,482 → 172,650 | 949,023 → 939,259 | 83,070 → 78,545 | 17,434 → 16,444 |
| Balanced | 37,308 → 37,127 | 223,917 → 220,615 | 22,904 → 20,561 | 4,043 → 3,715 |
| Performance | 7,166 → 7,165 | 37,513 → 36,996 | 4,831 → 4,310 | 784 → 756 |

The Performance whole-body change is negligible. Edges below 10% length in the Performance landing sample rose from 29 to 44. Maximum stretch in Cinematic rose from 4.80× to 5.20×, and Balanced rose from 3.75× to 3.81×. The compressed edge count is a proxy for pinching. Folds and intersections still require close inspection.

The closed Cinematic skin has 175,002 vertices, 350,000 triangles and 100 weighted joints. The 21 main joints drive 79 local corrections. Adding the measured mane, ears, nose, feet and tail gives 203,505 vertices and 398,032 triangles. The two geometry targets refer to different totals. Across the 44 sampled poses the minimum triangle area was 0.0418 mm² and the rein endpoint gap was zero. Main joint and hoof matrices matched the Balanced rig.

## Verification

The release build and npm suite passed, including all 840 valid entry combinations, ten distinct lighting patterns, six tail palettes, model validation and save restoration. In the compiled browser test, Paris retained its grass override when returning from the round summary. The rider reached right-lead canter on Vesper in Monaco. The saved 1.71-second attempt reopened in Trackside after a reload. This short test covers retirement and replay. It does not establish a full completed Grand Prix round.

The paired footing sheet uses grass on the left and sand on the right. Athens through Rome use Performance for grass and Cinematic for sand. Paris through London reverse the detail levels. The horse portraits use Cinematic. The elbow sheet shows Deep at ticks 860, 868, 874 and 889. First contact was tick 871. A hard crease is still visible during maximum reach.

## Reproduction

Use Chromium with the Vite server on port 5330. Install dependencies as described in the [release instructions](release.md). Run the production interface check with the built dist folder served separately on 53915. The two visual sweeps use the same reference pose across the mounts to isolate visible differences. The preview cameras include fixed inspection angles outside the normal camera cycle.

    npm run build
    npm test
    npx --no-install tsx tests/rig-surface.ts
    node tests/rig-motion.mjs
    BASE=http://localhost:5330/ OUT=../performance node tests/circuit.mjs
    BASE=http://localhost:5330/ OUT=../cinematic SWAP=1 RICH=1 node tests/circuit.mjs
    OUT=../foreleg node tests/elbow-views.mjs
    BASE=http://127.0.0.1:53915/?graphics=gl node tests/circuit-ui.mjs
    bash tests/circuit-sheets.sh # requires ImageMagick and DejaVu Sans
    node tools/quality.mjs

For the paired JSON follow [the foreleg study](elbow.md#reproduce-from-git) using 9ce2e49 for the prior version. The quality command verifies the manifest and reports seven unresolved art groups with exit status 1. All browser captures here use Chromium software WebGL 2. Hardware performance and WebGPU parity remain unverified.
