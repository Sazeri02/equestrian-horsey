# Crossing the cut

[Compare the approach and turn](../evidence/circuit/mowing.mp4). The left half shows 0.10.73 and the right half shows 0.10.74. Look across the turf as the first blue fence gets closer, then follow the bands towards the rail. Each half is an 800 × 450 WebGL 2 render using Compact scenery. The two sequences run at 80% speed, with one frame every six simulation ticks at 16 fps. These are replay samples. They cannot establish performance in real time.

In the short upload at 21.5–23.5 seconds, wide lanes frame the approach as the rider turns. At 53:21–53:24 in the long competition recording the field looks much quieter behind and below the jumping pair. Those views informed the difference in contrast between the day and floodlit cuts. The source footage cannot tell us the dimensions of the machines or the precise angles of the passes.

## Grass

Each of the ten lawns now retains the previous rolling direction underneath the final cut. Athens has a 5.35 m pass across the 4.9 m finish. Wear flattens the effect around the perimeter and on busy lines, and small variations in the field break up the edges. Twin tyre depressions sit 27 cm in from the edges of the finish pass. These are colour variations only. The base texture filters them over distance and the existing WebGL 2 material still changes the shine as the camera turns. Floodlit fields retain 56% of the new contrast. No new textures are downloaded.

## Checks and next review

Run tests/turf-passes.mjs with BASE set to each Vite server URL including the trailing slash and OUT to two separate capture folders. The diagnostic bypasses the HUD so the timing board stays black in the film. In play the HUD updates that board. The scene uses the same triangle counts across all 46 pairs.

In the bottom 205 rows, the average absolute difference in the 8-bit green channel was 5.79 across 40 daylight pairs and 2.21 across three night pairs. In three sand pairs all pixels from row 62 down were identical. Across the top 62 rows only 68 pixels varied and by a single code value at most. tests/mowing.ts checks colour balance and attenuation on all ten plans.

The stripes hold together in these samples. Near the horse, individual bright and dark blades still sparkle at night. Review those under motion and check the full-size textures on a hardware renderer. The current machine fell back to WebGL 2.
