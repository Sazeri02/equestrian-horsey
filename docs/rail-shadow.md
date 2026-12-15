# Sunlight at the rail

[Compare the two surfaces](../evidence/circuit/rail-shadow.jpg). The left column is grass in Athens and the right is sand in Rome. Top to bottom are the previous WebGL 2 shading, the new WebGL 2 shading and the new WebGPU shading. These are inspection views near the corner, taken with compact scenery. The WebGPU image of Rome has additional shadows from the surroundings. The sunlight in the two backends still differs.

In the long competition upload at 1:20:25–27, the camera pans across a white boundary with photographers and coloured panels behind it. The horse has a distinct directional shadow. In the game the boundary remained bright and disconnected from the surface even when the sun was behind it. The white rails are part of a static structure outside the travelling shadow camera.

The new floor map includes the projected positions of the posts and three rails. Each line follows the venue's sunlight and stops at the entrance. The shade softens in Dublin and under the stands. It is baked once when preparing the course, including for replacement sand patches. There are no new draw calls. The map ends at the competition edge. The walkway behind the rails still needs lighting, and the current effect is subtle in the far corners. Indoor and floodlit venues keep their existing illumination.

Run `npx tsx tests/rail-light.ts` for both surfaces at all ten stops and `npx tsx tests/perimeter.ts` for the opening and cloth checks. For the views, set BASE to the development server and OUT to a fresh directory. Run `node tests/rail-shadow.mjs` and repeat with GPU=1. The six views per renderer use software Chromium. Review distant shimmer and shadow strength in hand-ridden turns on a physical GPU.
