# The rider under the peak · 0.10.103

[Follow the effort in motion](../evidence/circuit/complexion.mp4) · [Compare the face at five instants](../evidence/circuit/complexion.jpg)

The previous WebGPU path skipped the WebGL skin and eye shader hooks. In the first row, look at the hard bands that move across the cheek and the dark iris. The middle row shows the revised WebGPU pass. The last row shows WebGL at the same simulation ticks. Exposure and the background blur still differ.

The new material follows the facial mesh as the expression changes. It varies pigment, surface slope and gloss across the orbital rim, lips and cheeks. The eye picks up a small reflection. For the fine shadow, a light ray in the moving head’s coordinates tests two ellipses approximating the brim and crown. The penumbra widens away from the brim. The scene shadow still contributes 16 percent, so a distant overhang could leave the face too bright. Review that transition with the neck and collar, and check darker skin, blinks and the far eye in oblique sun. The jaw and ear silhouettes still show the underlying geometry.

## Reproduce

With Vite running, set BASE to its URL and run `GPU=1 OUT=../reel node tests/complexion.mjs`. Omit GPU for WebGL. Set STILLS=1 to sample five instants. MOUNT selects a different partnership and PERF=1 uses the lighter detail mode.

These are replay renders of an Athens Challenge clear round, effort index 2, using the in-game Close-up camera. The movie samples 32 frames at 960 × 540, five simulation ticks apart, played back at 24 fps. Chromium used software graphics. This checks the pose sequence and shading only. Frame rate on console or desktop hardware is unmeasured. Five WebGL stills were byte-identical before and after the WebGPU change.
