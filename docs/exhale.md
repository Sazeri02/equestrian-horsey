# The rider's landing breath · 0.10.318

[WebGL 2 comparison](../evidence/circuit/exhale-318/compare.mp4) · [WebGPU profile](../evidence/circuit/exhale-318/gpu.mp4)

After the last timber spread the rider in red looks back and breathes with the lips visibly apart in horse1.mp4 at 5844.9–5849.6 s. In the rear camera of horse2.mp4 at 39–41 s, the face is hidden by the helmet. The close camera is the place to see the change in the game. The films show Marcus, a fictional rider, at the first Schooling fence. The mouth shapes and timing are artistic choices.

The mesh and facial expression now use the same curved line between the lips. When the jaw drops, the two rolls move farther apart and the middle of the lip line recedes. Both shaders darken the recessed area and fade that shadow when it is too small to resolve. The effect follows the existing breathing control. The mouth remains one continuous surface. There are no teeth or separate interior.

## Replay checks

* The WebGL 2 crop shows .317 on the left and .318 on the right. Both use the same Cinematic replay from ticks 711 to 781 in steps of seven. The WebGPU sequence extends to tick 802. Both play at half speed and use software Chromium. The first forefoot lands at tick 723. The change is easiest to see at 746 and 753.
* In tests/expression.ts both facial resolutions passed for all three riders. At 200 ms after landing the two sampled central vertices were between 2 and 5 mm farther apart than at rest. The greatest sampled displacement was 3.40 mm. The smallest dot product of a posed triangle normal with its resting normal exceeded 0.946.
* With BASE pointing at the Vite server, run `node tests/expression-motion.mjs`. A first attempt compressed the shadow change into part of the exhale and exceeded 0.137 per tick. Using the full exhale reduced the maximum step across focus, exhale and shadow to 0.1044 or less. All 2,328 sampled poses passed, including out-of-order checks with zero drift. TypeScript and the helmet peak test also passed.
* Check the mouth at intermediate distances in daylight. The profile still shows a sharp junction where the strap reaches the jaw. The rider's cheeks and neck need more variation during exertion.
