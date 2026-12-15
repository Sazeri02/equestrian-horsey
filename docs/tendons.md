# Leg contours in motion · 0.10.53

[Compare the Paris oxer](../evidence/circuit/tendons.mp4). The left view is 0.10.52 and the right view is 0.10.53. Look between the front knee and fetlock as the hoof folds under the chest, then up the back leg as the hock extends. These are matching low camera crops from Challenge fence three, ticks 904 through 964 every four ticks. Playback runs at one third speed. The captures use Cinematic skinning with compact scenery on software WebGL 2.

The long competition recording at 1:24:16.5–1:24:20.8 follows a bay past the white wings, over the blue gate and onto the landing stride. The forearm narrows distinctly into a dark lower leg. The source resolves the outline better than individual tendons. The second recording at 0:36–0:39 shows a grey from behind crossing the water between planters. Check that the lower legs stay distinct as the hind pair separate.

The mesh now has relief along the extensor and flexor masses, a narrower pastern, a raised point behind the knee and a cord separating from the taper of the gaskin. The coat darkens in the channels. The sculpt runs in bind space on each mount, ahead of the fine coat detail. It leaves the skeleton, weights, hoof anchors and stride timing unchanged.

## Checks and limits

* Early passes folded a narrow facet near the elbow or compressed the fetlock and hock too much. Relief now fades at those hinges. Across six mounts and three detail levels, tests/tendons.ts checked 668,737 affected triangles at rest. Minimum normal alignment was 0.848, area ratios ranged from 0.738 to 1.456 and peak displacement was 12.17 mm.
* tests/strain.mjs now measures edges from the fitted rest skin. Running that same probe on both versions gave 29,568,000 edge observations per version across 44 poses at each of three detail levels. Cinematic forearm stretches over 1.5 times rest fell from 32,468 to 30,805. Fore pastern compressions below half length fell from 2,386 to 2,252.
* Some creases got worse. Cinematic compression counts rose from 435 to 459 around the knee, 3,895 to 3,919 around the elbow, 456 to 496 in the lower hind region and 12,083 to 12,221 higher up the hind leg. The next correction needs to respond to joint angle and restore volume under load.
* Checked landings in Athens, Rome, Geneva and Paris, plus reverse seeks. Software capture cannot establish hardware frame pacing, WebGPU appearance or equivalent quality through a full live round.
