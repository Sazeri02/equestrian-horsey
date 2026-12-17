# Crossing the shadow of the stand

At 1:27:30.75–1:27:32.45 of horse1.mp4, a grey comes out of the grandstand shadow in front of the water. The helmet and the neck brighten while some of the legs are still in shade. In horse2.mp4 at 37.5–43.5 seconds the lamp bank projects a distinct grid beyond a fence. Both matter at playing distance.

[Watch the grey turn into the sun](../evidence/circuit/cover-229/turn.mp4) · [Lamp shadow at the far end](../evidence/circuit/cover-229/bank.jpg)

The ground used to interpolate the roof lighting across triangles spaced a metre or more apart. The horse already looked up the projected light at a finer scale. Daytime Athens now uses a single 576 × 768 texture for both. It includes the lamps so their pattern appears only once. Sand retains the same lookup on raised rims and depressed shoe inserts. Direct light falls away, leaving a cooler colour in the shade. The roof outline remains an approximation.

## Compare the chase camera

[Previous grass](../evidence/circuit/cover-229/before.jpg) · [Current grass](../evidence/circuit/cover-229/after.jpg) · [Current sand](../evidence/circuit/cover-229/sand.jpg)

These views use Athens Challenge at tick 691 of a guided clear ride. The grass pair uses WebGL 2 and the sand view uses WebGPU. Check the right side of fence 1B. Also compare the return at tick 17300. The first fence and return were checked on both surfaces in both renderers.

## Verification

- Run `npx tsx tests/cover.ts`. At 305 slices across the central 76 m of the stand, the filtered transition from 10 to 90 percent cover spans 23–26 cm. The measurement describes the game. The broadcast does not supply a physical width.
- The colours, sward, sand, rail lighting and harrow checks passed. Other venues retain their previous ground lighting.
- The clip follows Selene on Aegean lines in the Grandstand camera from tick 1735 to 1983. It uses the 205-joint Cinematic mesh, a guided clear round and 32 WebGL 2 frames at 15 samples per second. The timing comes from the simulation. Offline software renders give no native frame-rate guarantee.
- Look for dark speckles among grass tips under the belly during the first few frames. Check the shadow again at ground level and at full speed on hardware.
