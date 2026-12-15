# Through the bend · 0.10.113

[Ride the first vertical and a right turn](../evidence/circuit/pursuit.mp4). The earlier camera is on the left. On the right watch the space between the reins and the rider’s shoulder through the turn. The cut after landing skips ahead to the bend. Both sides follow the same recording on software WebGL 2, sampled every six simulation ticks at 20 fps. These are replay images without the HUD or live scoreboard updates. They do not measure real-time speed.

At 16–18.3 seconds in the second upload the horse occupies much of the frame vertically. Its neck comes into view during the bend. The previous chase camera mostly followed directly behind the hindquarters. The default landscape camera now moves up to 40.3 cm nearer and 26.6 cm lower at canter. It swings with the existing smoothed steering signal, leaving more room inside the bend. The camera eases back on takeoff. The first trial pulled back at up to 3.01 m/s on the Challenge tracks. The revised peak was 0.63 m/s. The field of view stays constant.

The change scales down with narrower displays or custom close camera settings. Portrait, reduced motion, the start at rest, dressage, the cross-country course and the other camera modes keep their previous framing. The listener position follows the camera.

Run `npx tsx tests/pursuit.ts`. Guided runs of all ten Challenge courses with Thalia on the default surfaces produced 175,408 ticks. With the default desktop settings the lowest of four projected toe points stayed above 94% of the frame height. An upright estimate of helmet height stayed at least 7.9% below the top. These are anchors and an estimate, so they cannot rule out clipping of the mesh, overlays or intervening scenery. Test tight combinations and manual steering on hardware.

With BASE set to Vite, run `OUT=../turn node tests/turn-ride.mjs` and repeat with `RICH=1 GPU=1` for Cinematic on WebGPU. Set TICKS to a comma-separated increasing sequence. The film uses 570 to 786 and 1760 to 2012 in steps of six.
