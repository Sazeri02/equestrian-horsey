# Grass under the moving horse

[Before](../evidence/circuit/blades-230/before.jpg) · [WebGL 2](../evidence/circuit/blades-230/after.jpg) · [WebGPU](../evidence/circuit/blades-230/gpu.jpg) · [In the sun](../evidence/circuit/blades-230/exit.jpg)

At the start of the [previous ride](../evidence/circuit/cover-229/turn.mp4) the grass under Selene's belly flickered black as she turned under the stand. The soil had already lost most of its direct sunlight, but the tips of the grass still received a full horse shadow. The roof now attenuates that moving shadow equally on grass and soil. The WebGL shader also accounts for the position of each clump before looking up the roof.

## Check the result

At tick 1735 on Aegean lines, use the Grandstand camera and Selene in Cinematic. In matching 640 × 360 JPEGs from WebGL 2, compare pixels in the rectangle from (278, 237) up to but excluding (359, 258). With 8-bit PIL greyscale, the standard deviation falls from 13.0 to 7.3 and the count below 35 falls from 17 to zero. Around the front hoof, from (398, 277) to (424, 295), mean brightness changes from 46.6 to 46.7. These are local checks on one compressed frame. They do not measure temporal aliasing.

Checked this view at ticks 1735, 1831, 1895, 1951 and 1983 with SwiftShader on both backends. TypeScript, turf, daylight, cover and peak tests passed. The turf test exercises shader installation and cleanup. Check again in a close chase view on a physical GPU, especially in overlapping shadows near a fence.

The first keyboard test timed out waiting for preparation while WebGPU was rendering another ride. A repeat with console logging reached the arena and completed The First Fence with zero penalties. During that run the WebGL 2 software renderer submitted just seven timed draws in 8.7 seconds at 720 × 405 and scale 0.72, with other work on the machine. The simulation clock continued between them. Do a dedicated performance run before drawing conclusions about hardware.
