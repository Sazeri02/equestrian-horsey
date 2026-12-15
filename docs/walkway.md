# The press walkway

[See the two sides of the ring and the open gate](../evidence/circuit/walkway.jpg). The top row shows the earlier floor on WebGL 2. The next rows show the same views on WebGL 2 and WebGPU after the change. [Check the press positions and entrance](../evidence/circuit/walkway-gate.jpg). The left column faces the photographers and the right shows the gate. The first two rows use WebGL 2 and the last two use WebGPU. These are inspection cameras on the compact arena.

The pan across the stands around 1:20:25–27 in the competition upload shows the narrow band between the white fence and the printed panels, including the line of photographers. The previous walkway in the game was a single pale strip. The pavement now has expansion joints, a drainage strip and worn lanes. Sunlight projects the rails onto the paving on one side. On the other, the printed panels cast their own shadow beneath the stands. The pattern is an original treatment. The recording does not resolve individual paving joints.

The walkway uses one new mesh with ten triangles and a single colour map generated at course preparation. Four rows in the map correspond to the sides of the arena. The south row breaks at the entrance. The undersurface sits below it, leaving the cameras and their contact shadows above. Shadows on this strip are static and the moving fabric can drift away from its shadow. Lighting still differs between backends, particularly on sand.

## Verification

Use BASE for the development URL and OUT for a fresh directory. Run `node tests/walkway.mjs` and repeat with GPU=1. Both runs check normals, clear space and geometry count and inspect both sides and the gate at both venues. Use tests/rail-shadow.mjs for the previous camera positions. The shots are from software Chromium. The press and perimeter checks also cover 18 tracking lenses, the 5.6 m entrance, wind, the corner fastenings and the crowd response. Recheck shadow alignment from a moving rider camera, plus the material cost on physical GPUs.
