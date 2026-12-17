# Selene in afternoon light

In horse1.mp4 at 1:27:44.3–1:27:46.3 the camera follows a pale grey beside the rail. The neck looks almost uniform except for the bridle, and the muzzle stays dark. At 1:28:02–1:28:07 the grey crosses the shade at the blue combination. From behind at 29–34 seconds in horse2.mp4, the back is much lighter than the legs or the sides of the quarters.

## In play

The previous Selene had strong, evenly spaced light patches on the neck and a dark band near each knee. The new coat keeps the strongest dapples across the quarters. They follow the skin through turns. The neck is warmer and paler. Both front legs and hind legs now brighten from the hoof upwards through the joint. The coat uses the existing vertex colours and requires no additional texture or draw.

Compare the same guided clear ride on Aegean lines in Athens, Grandstand camera, Cinematic detail.

| Tick | Previous WebGL 2 | WebGL 2 | WebGPU |
| --- | --- | --- | --- |
| 1735 in shade | [Before](../evidence/circuit/blades-230/after.jpg) | [Now](../evidence/circuit/selene-231/gl-1735.jpg) | [Now](../evidence/circuit/selene-231/gpu-1735.jpg) |
| 1983 in sunlight | [Before](../evidence/circuit/blades-230/exit.jpg) | [Now](../evidence/circuit/selene-231/gl-1983.jpg) | [Now](../evidence/circuit/selene-231/gpu-1983.jpg) |

## Checks

At both source mesh densities, tests/colours.ts measures less variation on the neck than the shoulder and more on the hindquarters. Fifteen sections along the foreleg check for a smooth rise in mean red reflectance. The test also checks repeatability, a dark nose and unchanged geometry. TypeScript, mane and conformation checks passed. Five frames across the turn rendered on each backend in software. The shaded coat still reads cool and the tail looks thin in profile. Inspect the hair against a bright fence and in evening light.

## Live performance baseline

On a separate WebGL 2 run with no other ride rendering, The First Fence cleared in 6.50 game seconds. In an 8.63 second window Chromium 156 submitted 17 timed draws at scale 0.72 in a 720 × 405 viewport. Run TIMING=1 GL=1 node tests/present-ride.mjs on Vite. This counts submitted views, not completed displays.

On SwiftShader at 680 × 384, node tests/pass-times.mjs measured 369 and 422 ms median total frame time on two stretches of the schooling approach. Between them, freezing shadows took 372 ms, drawing the pair alone with frozen shadows took 85 ms, and drawing the environment alone with frozen shadows took 316 ms. These are seven-frame samples at successive positions with a synchronous read. They overlap in cost. Prioritize scenery work and measure again at identical ticks. Hardware performance remains unverified.
