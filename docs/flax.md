# The grey under the lights · 0.10.297

The grey in horse1.mp4 at 5769.5–5770.5 s and 5774.8–5777.8 s has a pale, warm tail that stays full as it lifts. At 29.2–32.3 s in horse2.mp4 the root stays dark against the hindquarters from behind. The first version of the turn in 0.10.296 showed wide gaps and dark lines between bright tips on the same grey.

Selene keeps her darker root. Past the middle of the tail, broader locks overlap and a denser fringe covers the gaps between them. The vertex colours approximate the light scattered inside the hair. There is no extra material, draw or texture. The existing fibres still taper to points.

- [WebGL2 Trackside comparison](../evidence/circuit/flax-297/side-comparison.mp4) shows the earlier version on the left and the new one on the right.
- [WebGPU Trackside](../evidence/circuit/flax-297/gpu.mp4) shows the whole horse under the Athens lights.
- [WebGL2 Follow](../evidence/circuit/flax-297/chase.mp4) checks the silhouette in daylight.

These clips cover the same turn on Athens Challenge in 14 samples, ticks 2028–2184 at half speed. Cinematic horse, reduced scenery on WebGL2 and full scenery on WebGPU. The Trackside WebGL2 draws match the earlier version at every sample. In the leftmost 220 pixels of each frame, pixels whose Rec. 709 weighted display value changed by more than three levels averaged 17–20 levels brighter on a 255-point scale. This measures the change in this shot only.

## Clearance

With BASE set to the local development server, use `node tests/tail-room.mjs --turn` to inspect the hind legs and hoof interiors on the bend. The original test without that option covers the first jump. The bend check sampled every tick from 2016 through 2328. Across the three models, no sampled strand vertices entered the test volumes. The closest gap was 47 mm in Compact and 52 mm in Regular and Cinematic. These are distances to the test volumes, not a full skin collision solver. The canter crest and rewind checks and TypeScript passed.

Watch the fringe against bright boards and check cost at native resolution on hardware. The hair still uses grouped strands and approximate light transport.
