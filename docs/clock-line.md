# Reading the clock lines

[Compare the approach and both sides of the timing posts](../evidence/circuit/clock-line.jpg). The rows show the previous WebGL 2 build, the revised WebGL 2 build and WebGPU. The left column uses Follow. The two close views use inspection cameras facing the start from the approach and the finish from behind.

The old plain signs lost their flags when viewed from behind. Each side now has a separate printed face, with green chevrons at the start and chequers at the finish. A raised base, clamp, level sight and paired inward-facing photocell housings help distinguish the clock line from a fence. The flags keep their course orientation from either side. The timing planes, clearance tests and penalties are unchanged.

Run `node tests/clock-line.mjs` against the development server with BASE set to its URL and OUT to an empty directory. Repeat with GPU=1 and a different output directory. Each pass checks the eight printed faces and takes 13 views, including 11 points on the guided approach and first jump. The WebGPU row shows an outstanding problem on the first draw. The horse and posts have no long cast shadows until the next frame.

## Motion review

[Watch Athens from Trackside and Rome from Follow](../evidence/circuit/clock-ride.mp4). Each segment uses 36 samples of a clear challenge replay, beginning a quarter second before takeoff at effort index 2. Five simulation ticks separate each frame. The 24 fps edit shows the timing of the game, independent of how long the software renderer took to deliver each frame. Reproduce with `node tests/flight-ride.mjs` using BASE and OUT. This recording uses the Cinematic pair on software WebGL 2 at 640 × 360.

In the uploaded competition around 54:06–54:08 the horse extends its forelegs, takes the load and begins turning away as the rider opens the hip angle. The Athens side view shows the reach and recovery, but the lower neck and tucked forelegs still merge at course distance. The Rome view makes the regular outlines of the tail and the repetition in the crowd easier to see. Both runs are scripted. Still needed are hand-ridden turns, more varied crowd motion and full-resolution frame pacing on physical GPUs.
