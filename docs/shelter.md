# Crossing the shade line · 0.10.106

[Compare the horse, rider and floor](../evidence/circuit/shelter.jpg)

The competition video at 1:20:43–1:20:51 follows the pair out of the sun as they ride along the Athens stands. In the earlier WebGPU build, the footing at the edge of the ring darkened but the horse stayed sunlit. Compare that top row with the new WebGPU result in the middle and WebGL 2 below. In the centre column, look at the shoulder before the hindquarters enter the shade.

For a controlled comparison, I placed the same Athens pose from tick 748 at three locations. The outside columns use x 26 and 39 m. The middle column uses 35 m in the new WebGPU row and 34.9 m in the others. At 960 × 540, the mean red value in a patch of the chest at (515,253), 39 × 41 pixels, fell from 62.8 to 49.0 by 35 m. The hindquarter patch at (340,236), 43 × 28 pixels, still read 98.0 there, then reached 70.3 under cover. Its old reading stayed at 98.0. The cooler tones on the breeches and the shadow falling across the coat now correspond to the same light direction as the footing.

The WebGPU shader projects the sun ray from each moving surface onto the same coverage map as the ground. It also attenuates cast shadows where the ground is already shaded. Daylight arenas use their existing individual coverage fields. WebGL and floodlighting keep their own paths. This is an approximation of canopy geometry. It cannot reproduce all gaps between beams, reflections or bounce from a nearby wall. WebGL still produces deeper shade. Check actual rides on both surfaces and profile the cost on physical graphics hardware.

## Reproduce

Set BASE to the Vite server. Run `GPU=1 EDGE=1 MOUNTS=0 OUT=../edge node tests/cover.mjs` for eight positions and omit GPU for WebGL. Run `npx tsx tests/cover.ts` for the venue maps. The captures above use Chromium software rendering. They isolate the lighting change by holding the pose fixed.
