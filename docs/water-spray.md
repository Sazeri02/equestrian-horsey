# Hoof spray

[Watch a gallop through the first cross-country pond](../evidence/circuit/spray-258/crossing.mp4) or [isolate a strike and an edge touch](../evidence/circuit/spray-258/spray.mp4). Both clips sample simulation time at 20 Hz. The gallop uses replay inputs from tests/traces/xc.json and the in-game side camera from tick 21392 through 21542. The horse hits water eight times, first at 21407, with a peak of 189 visible drops in the recorded frames.

The same opaque pieces once stood in for dirt and water. Compare the [old strike](../evidence/circuit/pool-257/gl.jpg) with the [revised spray](../evidence/circuit/spray-258/gl.jpg) and a [full scenery WebGPU close-up](../evidence/circuit/spray-258/gpu.jpg). The first two views use WebGL2 at tick 42. The close-up catches the expanding crown at tick 24.

Now a low crown spreads from the shoe, with a second fan trailing the direction of travel. Translucent glints stretch along each trajectory and shrink into the surface. The arena lighting preset controls brightness. A board touch produces a smaller response. No changes to hoof placement, audio, scoring or dry footing.

One instanced draw while active, capped at 256 or 512 droplets. The particles use ballistic motion above a local water plane. They do not collide with the horse or banks, sample the local shadow or refract the background. Fast overlaps can evict older droplets. Bright points still sparkle at low resolution.

Type checking, 108 pool cases, speed, capacity, clearing, backwards time, sand spray and audio impact checks passed. Controlled strikes ran in Chromium on software WebGL2 and WebGPU. These clips establish timing and placement only. Hardware performance remains open.
