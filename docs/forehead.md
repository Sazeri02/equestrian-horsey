# From the forehead to the eye

[View three angles](../evidence/circuit/forehead.jpg) at Athens Challenge ticks 125, 194 and 13. The top row shows the earlier WebGL 2 model. The middle and bottom rows show the new shape on WebGL 2 and WebGPU. [Watch the camera cross the face](../evidence/circuit/forehead.mp4) from ticks 65–215 in WebGL 2. These are isolated Cinematic replay views in SwiftShader at five ticks per frame for 24 fps playback. They do not measure live performance.

The silhouette of the horse raising its head around 1h24m46s in the long upload and the closer canter around 1h25m00s suggest a smoother forehead. In the game, the front view revealed a pair of round bulges above the eyes. Moving them back 32 mm left a hard crease in profile. The final surface sets the most prominent area back 26 mm, draws the temples in by up to 10 mm and carries the centre plane forward slightly near the bridge. These are modelling decisions. The broadcast cannot resolve millimetres.

Run `npx tsx tests/forehead.ts` for all six builds on three meshes. Across 44,178 affected triangles, minimum face normal alignment with the original is 0.750 and the smallest relative area is 0.487. The lower boundary stays above the eye centre. With BASE set to the dev server, `node tests/eye-contact.mjs` checked 72,720 lid samples. Both corners remained closed, the lids met at full blink and the minimum margin over the lens was 0.925 mm. That check covers the lid assembly separately. The bridle geometry and coat colour tests also passed.

Remaining work includes the dark eye in shade, the crease at the top of the eyelid and the fine flyaway hairs that shimmer around the browband. Check the strap against the moving skin at close range. The separate landing tail limits are still open.
