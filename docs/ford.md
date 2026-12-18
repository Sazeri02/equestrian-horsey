# Attica in the water

The competition recording at 5250.75–5252.45 shows the low angle of the light off the water jump. The shorter riding video at 37.3–38.8 shows how quickly the water leaves the frame from Follow. The wide, shallow cross-country entries give the player longer to see the change from blue sky to the colour of the banks.

Each of the two 14 m entries uses its own copy of the daylight environment. The canopy and trunk silhouettes come from the same trees as the course, projected from the centre of the crossing. Two wind patterns turn the surface normals. The waterline, hoof contact timing and height of the ground stay fixed. Ripples and spray from individual hoof strikes are separate.

* [Low camera at fence 11](../evidence/circuit/ford-290/bank.mp4) follows the change in reflection as the horse passes through it.
* [Follow at fence 11](../evidence/circuit/ford-290/follow.mp4) uses WebGL2 Cinematic.
* [Trackside at fence 26](../evidence/circuit/ford-290/gpu.mp4) uses WebGPU Performance.

The two gameplay cameras sample every 30 ticks and the fixed inspection camera every 45 ticks. Playback preserves elapsed time. These are software renders. After initial processing of the reflection map, nine of nine matched Follow samples had identical draw and triangle counts to 0.10.289. The first frame's renderer counters reset during preparation and are excluded. The new maps require memory and prefiltering at first use. Target hardware timing is still open.

The deterministic fixture changes 985 and 1,001 texels respectively on an all-white test sky. It also checks the western seam, unit normals, fixed surface positions and reverse seeks. The maps omit passing riders, spectators and signs. The reflected viewpoint stays at the centre of each pool. Check the near bank for parallax errors before using the same approach on wider water.
