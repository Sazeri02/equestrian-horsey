# The Cinematic horse · 0.9.54

For the latest 205-joint horse and gait audio see [build 0.10.10](masters.md). The measurements below describe the earlier build.

Choose **Settings → Picture & sound → Graphics → Cinematic**. In Replays, open **The last stride** and use Grandstand to inspect the fold. Switch to Follow for the rear view. For riding on the cloud machine choose Performance. All three mounts use the same surface construction.

| Graphics | Weighted joints | Body vertices | Body triangles | Median render and readback |
| --- | ---: | ---: | ---: | ---: |
| Performance | 21 | 9,002 | 18,000 | 76.6 ms |
| Balanced | 21 | 40,002 | 80,000 | 502.4 ms |
| Cinematic | 100 | 175,002 | 350,000 | 932.2 ms |

The last column uses a fixed 640 × 360 canvas in Chromium with SwiftShader, five warmup frames, then 25 draws including a synchronous pixel readback for each preset. The course, view and ticks are matched. The numbers include the rest of the scene, GPU synchronization and software rasterization. They cannot predict hardware frame rate. The live Auto round in [release notes](release.md) measures a different workload. On SwiftShader a Cinematic ride timed out waiting for the course clock. A repeat at 512 × 320 showed a right-lead canter followed by the display interruption pause before the start. A frame delay over three seconds holds the clock. Use Settings in the pause menu to change to Performance and continue.

## Geometry

The 21 primary joints in thalia.glb remain the drivers. The first switch to Cinematic derives a cached template from that asset, so offline play needs no extra model request. Edge midpoints project partway onto both tangent planes. A second pass selects 15,000 interior edges by length, normal change and region, then splits both incident faces. The mesh has 525,000 edges, each traversed once in either direction. This closed surface has Euler characteristic two, so the 350,000 triangles imply 175,002 shared vertices. This leaves the skinned body 24,998 short of the 200,000 vertex target.

The separate mane, ears, nostril assemblies, four feet with shoes, and tail add 35,482 vertex records and 59,712 triangles on Thalia in the jumping test. The resulting subtotal is 210,484 vertices and 409,712 triangles. This is a count of render buffers, including seams. It excludes eyes, forelock, bridle, saddle, reins, rider and scenery. See the individual figures in the motion report.

## Motion and limitations

The 79 extra joints redistribute weight around the working joints. The chest follows respiration, the shoulders and hindquarters follow relative leg rotation, and the brow and nostril follow blink and breathing signals. Limb drivers use the existing IK chain. Each vertex has at most four influences. Existing secondary weights under 0.9% may be reassigned where the slots are full. The new joints provide localized displacement, without a volumetric muscle simulation.

The bind check measures a minimum face area of 0.183 mm². All joints have nonzero weights. The motion test evaluates 44 poses across the balanced and deep lessons and cross-country, including 15.4 million deformed triangles. Every corrective joint moved relative to its driver. The smallest peak individual weighted displacement was 0.292 mm. Shoe and primary joint matrices were identical across Balanced and Cinematic. The maximum glove to rein endpoint distance was zero at these samples. This compares the rigs and does not independently measure ground penetration.

The smallest posed triangle measured 0.024 mm². At the apex, tick 833, 2.645% of sampled edges exceeded 1.5 times their resting length or compressed below half. The sample uses the final edge of each indexed triangle, with repeats possible. Area and edge length checks do not rule out foldovers or self-intersection. The surface changes are subtle at riding distance. Skin deformation around flexed joints, tail recoil, the rider's upright recovery and playback on real hardware need further review.

## Reproduce

From the repository root, start the development server with npm run dev -- --port 5330. With Chromium available run the following in a second terminal.

    npx --no-install tsx tests/rig-surface.ts
    node tests/rig-motion.mjs
    node tests/rig-views.mjs

The final command writes the matched captures and timing samples to ../rig954. With the staged web game served as described in [release notes](release.md), test the graphics selector during a ride.

    BASE=http://127.0.0.1:4385/game/ node tests/rig-game.mjs
