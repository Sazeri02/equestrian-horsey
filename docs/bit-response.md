# Taking contact after landing

[Watch the bay through the first second after touchdown](../evidence/circuit/bit-response.mp4). This WebGL 2 close-up samples the guided Athens Challenge at fence 11 from tick 13258 to 13378, every five ticks at 24 fps. Compare the [previous right profile](../evidence/circuit/bit-223/0_35_1.jpg).

Watch the line from the ring towards the nose. The lower edge rolls away and the pad beneath it drops as the rider gathers the reins. The response peaks about two thirds of a second after landing and settles again. A quieter movement occasionally breaks the stillness between efforts. The side view in horse1.mp4 around 5175.85–5177.85 seconds and the landing and recovery in horse2.mp4 around 58.4–63.4 seconds informed the motion. The timing is an approximation.

The coloured folds follow the surface of each body mesh. The shaded line between them widens with the same control that moves the chin. Tack stays attached to the head. This is an external deformation. Close inspection still needs an oblique view of both corners of the mouth and a check for visible gaps where the bit enters.

## Check the result

Serve the sources, export BASE as the server URL with a trailing slash and run these from the repository root.

```sh
node_modules/.bin/tsx tests/lips.ts
MOUNTS=0 BIT=1 LANDING=1 OUT=../contact node tests/muzzle-views.mjs
GPU=1 MOUNTS=3 BIT=1 OUT=../grey node tests/muzzle-views.mjs
OUT=../breathing node tests/inhale.mjs
node tests/launch-rise.mjs
node tests/rig-motion.mjs
```

The bay's lip control went from 0.045 to 1 and back to 0.071 in the recorded interval. Check the grey under bright light as well. The lip test samples the fit at all three detail levels. The breathing test checks that a separate, repeatable breath still changes the rendered image on WebGPU.
