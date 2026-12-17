# Watching from the upper rows

The flags at 5403–5407 seconds in horse1.mp4 are surrounded by people wearing sunglasses, pale sun hats and peak caps. As the camera returns to the field at 5411–5418 seconds, the people behind the horse blur into groups of colour. In horse2.mp4 at 62–64 seconds the crowd is small behind the grey. The main payoff here is at replay zoom.

[Before](../evidence/circuit/faces-247/before.jpg) · [After](../evidence/circuit/faces-247/after.jpg) · [Watch the stand](../evidence/circuit/faces-247/faces.mp4) · [Compact WebGPU](../evidence/circuit/faces-247/compact.jpg) · [Trackside](../evidence/circuit/faces-247/jump.jpg)

The 7° inspection lens points at the Athens supporters during schooling ticks 870–960. The WebGL clip samples every six ticks with the rest of the replay advancing. The compact WebGPU check used four poses 30 ticks apart. In these close views the upper bodies still look rigid. Camera operators have thin arms at compact detail and the hands need more structure.

The full tier meshes now have an eight-sided cheek and temple section. The compact tier keeps six sides and matches the distance to the front of the face at the chin and cheeks. The narrow jaws, eye height, smile and nose vary with the patron. Sunglasses wrap around the temples and a curved peak meets the cap. Close articulated front-row models still use their own geometry.

## Checks

The WebGPU test initially lost head movement after a development reload. A new copy of the module held an empty lookup table, so the node material was never attached. A clean launch worked. The live target now belongs to the scene. The test imports the tier builder with a separate URL and verifies that WebGPU installed the material. Turning the target changed 7,349 and 6,729 pixels on compact and full WebGL, and 7,348 and 6,730 on WebGPU. Neither the lower 135 rows nor the rewound image changed on either renderer.

The audience fixture grew from 26,156 to 29,070 triangles on full and from 17,156 to 17,614 on compact at close range. Six WebGL schooling poses at 720 × 405 used the same draw calls before and after. The table gives additional submitted triangles per frame.

| Tick | Camera | Full | Compact |
| --- | --- | --- | --- |
| 525 | 0 | 25,904 | 1,266 |
| 1745 | 0 | 0 | 0 |
| 678 | 3 | 15,388 | 1,938 |
| 960 | 1 | 16,498 | 1,154 |
| 840 | 7 | 11,380 | 2,048 |
| 840 | 8 | 11,358 | 1,808 |

Peak increases were 1.41% and 0.80% respectively. The measurements and close captures preceded the change to where the scene stores its target. The final revision passed TypeScript, both renderer attention tests, audience, tier range, press, spectator and reservation checks. These software runs leave physical frame times and full-round visual acceptance open.

The full npm test run on the preceding 0.10.246 build also passed before integration.
