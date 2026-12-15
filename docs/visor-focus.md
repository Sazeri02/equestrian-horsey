# Under the visor · 0.10.40

[Play the matched approach and landing](../evidence/circuit/visor-focus.mp4) · [Inspect the full scenery](../evidence/circuit/visor-focus.jpg)

The upper pane shows the previous lens. The lower pane uses the new one. Watch the top rail pass behind the helmet as the rider comes back up. The motion comparison uses compact scenery and the Cinematic pair in Athens, 36 samples at five simulation ticks per frame, encoded at 24 fps without sound. The baseline is 0.10.38. The intervening Portrait adjustment affects camera 5 only. The stills compare the same two versions at tick 691.

In horse1.mp4 at 1:19:58.75–1:20:00.75 the stands pass rapidly behind the bay while the outline of the pair stays relatively clear until the cut. In horse2.mp4 at 0:13–0:15 the flag and the next fence need to stay readable from behind. Neither clip gives us a reliable aperture measurement. The riding cameras retain their full depth of field.

The Cinematic WebGL 2 replay uses the camera’s distance to the rider as the focal distance in Close-up only. Objects up to 32 cm behind that plane retain full contrast. Further away, the gather widens with inverse depth to a maximum radius of 5.6 render pixels. It rejects samples on the near side. The same texels undergo continuous weight changes as depth varies. Moving the samples instead made horizontal lines step in the first trial. Reduced motion disables the effect.

## Checks

Run Vite on port 5330. Run `node tests/rider-lens.mjs` to check the two scenery modes, view offsets and resizing. A red panel at 1 m kept the same red channel. The monochrome background at 24 m retained 2.8–8.3% of the original one-pixel stripe contrast, with no measurable red spill beyond the boundary pixel. Switching the effect off and on reproduced the original images exactly. The exposure and contact pass tests also passed.

Use `RIDER=1 CLOSE=1 OUT=../replay node tests/flight-ride.mjs` for the film and `LENS=rider OUT=../full node tests/contact-views.mjs` to examine Athens, Rome and Geneva. Run `CINEMATIC=1 BASE=http://127.0.0.1:53918/ OUT=../phone node tests/visor-game.mjs` with dist served on that port for the menu, seek, phone, landscape and camera-switch checks.

The replay still has aliasing along fine hair and rails, especially where the depth map misses transparent strands. The bun intersects the collar, the neck has visible bands and skin still looks synthetic. This extra shader work needs profiling on hardware. These captures used Chromium software WebGL 2. The WebGPU device failed during initialization here.
