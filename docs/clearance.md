# Tail clearance over the double · 0.10.72

[Watch the jump from two angles](../evidence/circuit/clearance.mp4). Left is 0.10.71. Right is 0.10.72. The top camera follows the horse directly from behind. The lower camera looks along its left flank. These are diagnostic views of the Cinematic horse in the compact Athens night arena, sampled every fourth tick from 560 through 624. Playback at 12 fps gives 40% speed. The camera angle matters. At tick 748 the near leg appears to intersect the tail from the side but the probes measured positive clearance.

The jump behaviour takes its cues from the tail rising, curling and then streaming behind the horse on the line at 3240–3242 seconds in horse1.mp4 and from the side-to-side movement of the tail in the rear view at 21.5–23.5 in horse2.mp4. The original strands kept moving through the horse when the hind feet swung up. The new shape reads the two solved hind legs in the back's coordinate frame. Six tapered sections guide the loose hair inwards as each hind foot moves up beside it. Only the locks approaching a leg change direction. Their radii, the dock, the IK targets and the footfall audio are unchanged.

## What was checked

In the first two jumps of a clear Athens night ride, the test inspects the rendered vertices on every simulation tick from 400 to 925. One check measures distance to the three moving axes of each hind leg, with tapered radii. A second checks a smaller volume inside each hoof wall, in the actual hoof coordinate frame.

| Geometry | Ticks inside a leg envelope before | Ticks inside a hoof before | After, either check |
| --- | ---: | ---: | ---: |
| Compact | 73 | 14 | 0 |
| Regular | 80 | 32 | 0 |
| Cinematic | 80 | 32 | 0 |

Minimum measured clearance from the leg envelopes after the change was 12 mm rounded. The separate hair test covered 2,012 poses from schooling, contact, night jumping, cross-country and dressage recordings. Minimum cross section was 115.95 mm. Largest tip movement in a tick was 65.4 mm. Backward seeks reproduced the same buffers.

Run tests/tail-room.mjs against the current Vite BASE, or add --baseline against 0.10.71. Run tests/hair.mjs with --check for the other rides. The clip uses tests/hind-views.mjs with separate OUT folders for each build. These are sampled vertex checks against simplified volumes. They cannot rule out every triangle intersection with the leg surface. The hair can still appear too stiff in a bundle. Check the whole jump at playing speed, all mounts, water landings and tight turns on hardware.
