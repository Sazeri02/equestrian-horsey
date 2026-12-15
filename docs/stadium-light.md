# Light on the coat · 0.10.20

[See the Cinematic jump](../evidence/circuit/athens-day.jpg) · [Compare Athens](../evidence/circuit/athens-light.jpg) · [Compare Rome](../evidence/circuit/rome-light.jpg)

The comparisons show the same approach, jump and landing in Performance. The left column is 0.10.19. The right column is 0.10.20. These frames come from in-game cameras with the HUD hidden.

## What to look for

In the long competition upload from 1:20:01.4 to 1:20:03.3 the shoulder turns into the light while the horse folds over the blue and white jump. The rider’s boots still have detail against the shadowed flank. In the rear view in the second upload at 15.6–17.4 s the highlight shifts across the rump as the horse turns. The game now uses the direction of the brushed hair to spread the highlight across the moving skin. The muzzle and exposed skin receive less of that effect.

Look at the bit, stirrup, the rider's boot and the lower edge of the saddle in the landing views. They pick up reflected light from the sky and pitch. Rome uses a warmer balance than the first trial, which made the horse’s shadow side look blue. The ground colour in these reflections still comes from a generic field, even when the course has sand. Some shadows in the folds of the rider’s breeches are too light, the fur can shimmer in motion and the crowd still looks simplified.

## Sources and implementation

* [Orlando Stadium](https://polyhaven.com/a/orlando_stadium) by Dimitrios Savva and Greg Zaal supplies the daytime environment in Athens, Aachen, Dublin and Monaco. [Download metadata](https://api.polyhaven.com/files/orlando_stadium).
* [Stadium 01](https://polyhaven.com/a/stadium_01) by Sergej Majboroda supplies low sunlight for Calgary, Rome and London. [Download metadata](https://api.polyhaven.com/files/stadium_01).

Both are [CC0 1.0](https://polyhaven.com/license) 1024 × 512 Radiance HDR files. The original files match the provider’s MD5 digests and add 3,078,252 bytes to the download. They are decoded at startup and occupy about 8 MiB together before GPU prefiltering. The lighting code compresses the brightest values in memory, aligns the panorama with the arena sun and reduces the hemisphere fill. The arena retains its own sky, stand geometry and shadow-casting key light. The panoramas only supply indirect lighting and reflections.

Paris, Doha, Geneva, dressage and cross-country keep their previous environment lighting. They still get the directional coat shader in WebGL. Three.js uses the physical shader’s anisotropic response with a frame constructed from the skinned hair direction. WebGPU uses the standard material and environment, without this WebGL customization. Test on physical devices before judging frame pacing or approving either path.

## Checks

Run the Vite server on port 5330, then run the following commands from the repository root.

```sh
OUT=../day node tests/light-views.mjs
RICH=1 FEW=athens OUT=../day-full node tests/light-views.mjs
BASE=http://127.0.0.1:53918/?graphics=gl node tests/field-offline.mjs
```

The final command needs the built package on port 53918. It verifies both lighting file hashes after an offline reload. The camera checks exercise daylight, late light and the transition to indoor lighting in one Chromium session. The Geneva run uses the marked acceleration zones to make the time allowed. In Athens and Rome the default pace is sufficient. Each replay must finish clear. Across the four Performance trackside and landing frames for Athens and Rome, 0.15–0.20% of output JPEG colour channel values reached 254 or 255. That check catches major overexposure and cannot assess the realism of highlights.
