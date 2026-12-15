# The pastern under load

A rigid transform used to carry both the shoe and the fetlock. The new rig lets the pastern rotate back as the body passes over a planted foot. The leg IK solves to that moving joint. The rigid shoe stays on its existing support, including the toe pivot on cross-country ground. This is an estimate of loading from reach, clearance and speed. It does not compute tendon forces.

![The earlier and revised loading above, followed by Footwork below](../evidence/circuit/pastern.jpg)

The first two rows follow the leading forefoot at ticks 723, 734 and 742 in a diagnostic WebGL 2 close-up. The lower row uses the WebGPU Footwork camera at the same ticks. Both are Cinematic Athens Schooling replays on SwiftShader. Watch the joint travel down and back over the fixed shoe. The hard boundary between the hair and horn is still visible.

The two front feet meet the surface in sequence. During the first, shorter support, advance the peak of the response and let it release as the next foot takes the weight. In the first pass the largest change in the local vertical displacement was 4.88 mm in one tick. The revised transfer reduced this to 2.43 mm.

| Motion | Front drop in mm | Hind drop in mm |
|---|---:|---:|
| Walk | 4.41 | 3.25 |
| Trot | 5.88 | 4.33 |
| Canter | 10.49 | 7.68 |
| Cross-country gallop | 11.73 | 8.56 |
| First schooling effort | 10.50 | 7.67 |

With BASE pointing at the development server, run `node tests/pastern.mjs`. The maxima above are measured in shoe space, sampling 250 ticks at each gait and 280 around the first vertical, on both Cinematic and Performance. The test checks the simulation gait, alignment of the cannon with the pastern, and the shoe position including heel roll. The extra deflection vanishes beyond 50 mm clearance in the sampled runs.

`node tests/stance-shoes.mjs` retained support in all 20 revision 14 takeoffs. Among 728 anchor samples the largest vertical gap was 0.465 mm and the largest horizontal slide 0.002 mm. All 100 reverse seeks matched. `FAST=1 node tests/gallop.mjs` checked six full strides on the compact model with and without a flying change. Check the angle and the silhouette around the hoof wall on steep ground, tight turns, dressage movements and off-centre landings.
