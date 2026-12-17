# Beneath the horse · 0.10.235

In horse1.mp4 the bay lands in the shadow of the stand at 1:29:09.7 and canters along the shaded rail through 1:29:13.7. The hard outline falls away but the grass just under the belly stays a little darker. The rear camera in horse2.mp4 at 0:17.5–0:23.5 also shows the grey against alternating light and dark turf. The competition recording is the better guide to how much shade to retain.

[Grass before](../evidence/circuit/body-235/old-grass.jpg) · [Grass after](../evidence/circuit/body-235/grass.jpg) · [Sand before](../evidence/circuit/body-235/old-sand.jpg) · [Sand after](../evidence/circuit/body-235/sand.jpg)

The old body shadow was a larger version of the shoe mark. It vanished when the horse rose 65 cm. Stadium rounds now use a separate estimate of the sky hidden by the hindquarters, barrel, chest and neck. Each volume contributes a soft oval on the ground. The texture is built once per venue load. It widens and fades with the height of the spine, including its motion within a stride. Three samples of the venue lighting change the strength gradually as the horse crosses the roof line. Shoe contact and the moving directional shadow remain independent.

## What to look for

Compare the sand in the middle of the turn [before](../evidence/circuit/body-235/old-turn.jpg) and [after](../evidence/circuit/body-235/turn.jpg). In the 94 × 32 pixel rectangle starting at (246, 236) below the saddle, mean luma fell from 122.31 to 116.78 on a scale of 0–255. The same size patch starting at (16, 220) stayed at 143.11. These numbers use the saved JPEGs with RGB weights of 0.2126, 0.7152 and 0.0722. They describe the size of the change in this image.

[Takeoff](../evidence/circuit/body-235/takeoff.jpg) · [Flight](../evidence/circuit/body-235/flight.jpg) · [Landing](../evidence/circuit/body-235/landing.jpg)

The captures use Grandstand on Aegean lines with Selene in Cinematic. The turn starts at tick 1840. The second sand pair is at 1880. The first fence is at ticks 485, 540 and 589. I checked the turn and jump on software WebGL 2 with grass and software WebGPU with sand. The soft shadow is an approximation on a horizontal plane. It cannot wrap over rails, follow the raised edge of a sand impression exactly or resolve individual legs in the air. Cross-country and dressage retain their original surface treatment.

## Verification

Run Vite for 0.10.234 and 0.10.235 on separate ports and adjust the addresses below.

```sh
npx --no-install tsx tests/sun.ts
npx --no-install tsx tests/cover.ts
npx --no-install tsx tests/ground-light.ts
BASE=http://localhost:5561/ OUT=../gl node tests/first-shadow.mjs
BASE=http://localhost:5561/ OUT=../gpu GPU=1 node tests/first-shadow.mjs
BEFORE=http://localhost:5560/ BASE=http://localhost:5561/ node tests/body-light-cost.mjs
```

The unit checks cover the falloff on all four sides of the projection, symmetry across the horse, energy as the footprint expands and the existing independent shoe fades. In the opening view, the first and repeat draws matched on the shadow pixel count within each renderer. WebGL 2 measured 5,954 pixels and WebGPU measured 5,673.

[Raw timings and draw counts](../evidence/circuit/body-235/timings.json) cover 96 completed WebGL 2 frames per version at 680 × 384 using Chromium with SwiftShader, in two passes per version. The test alternated which version went first and used a single pixel readback after each frame. The active view used the compact horse and venue. At the same simulation ticks eight frames gained one two-triangle draw because the shadow stayed visible in flight. All other counts matched.

| Completed frame time | 0.10.234 | 0.10.235 |
| --- | ---: | ---: |
| Median | 410.4 ms | 397.2 ms |
| Mean | 414.8 ms | 430.6 ms |
| 95th percentile | 500.3 ms | 665.7 ms |

The results are mixed. Several slow frames raised the average and the 95th percentile. This software run is well short of real-time play. Repeat the comparison on hardware with longer uninterrupted rides, including the full Cinematic horse.
