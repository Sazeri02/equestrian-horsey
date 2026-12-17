# Three shadows on the night floor

The long competition at 1:34:53–59 and 1:35:23–27 shows several soft shadows sliding apart under a jumping bay, extending in different directions after the turn. The shorter recording around 0:20–23 shows how much turf stays visible in the following camera. For the Athens night rounds, WebGPU now reads the secondary light coverage that WebGL 2 already uses. The main light still renders its own shadow.

[Watch the WebGPU approach to 1B](../evidence/circuit/banks-285/light.mp4). The right panel shows coverage at four times brightness. These are 12 replay samples from ticks 676–841, 15 ticks apart, played at 8 fps. Performance detail, Thalia, Athens Challenge, Floodlights. The camera resets at each sample. This tests the animation and shadows independently of live frame pacing.

[Grass comparison](../evidence/circuit/banks-285/turf.jpg) · [Sand comparison](../evidence/circuit/banks-285/sand.jpg)

Read each row left to right, first with a black mask in the same shader, then with coverage, then the difference amplified twelve times. Follow, Trackside and Tactical are at 691, 748 and 818. On these 720 × 406 WebGPU captures the mean RGB value fell more than three code values on 15,707 / 2,896 / 3,312 grass pixels and 28,941 / 4,490 / 7,154 sand pixels. No pixel brightened by that much. Returning to tick 691 reproduced the mask. Comparing the separate WebGL 2 and WebGPU sand masks in red, only 3 / 3 / 6 of 65,536 texels differed, by one level each. This checks the projector input, not pixel parity of the final image.

Each lamp draws a union of joint strokes from the current pose. The renderer samples the blurred 40 m square in world space after lighting, including on the shared sand depressions. It fades out between 16.4 and 19.8 m along either axis. The simplified outline omits fine hair, reins, individual grass blades and occlusion by fence parts. Long projections can fade near the far rails.

With a Vite server running, set BASE to its URL with trailing slash and run `GPU=1 DETAIL=compact node tests/crosslight-views.mjs`. Omit GPU for WebGL 2. The test reads frames back and checks seek stability and net darkening. Use a separate run for timing.

One guided Schooling round per build on Chromium SwiftShader WebGPU at 720 × 405, scale 0.72, cleared eight efforts with zero faults at 46.10 s both times. The earlier build submitted 55 frames over 48.32 s and this one 52 over 48.82 s. These are slow software submissions, with too few runs to attribute the difference. Measure canvas blur, upload and terrain shading separately on hardware at both 256 and 512 before signing off performance.
