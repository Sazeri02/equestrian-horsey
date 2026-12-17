# Limestone at the water jump · 0.10.239

In horse1.mp4 at 1:29:24.55–1:29:26.05 the bay clears the pool and the camera holds on both banks. There are dark joints between pale faces, a shaded band near the ground and short plants in the gaps. From behind the rider in horse2.mp4 at 00:36.3–00:38.3 the white edges and red flag still stand out. Use the [approach view](../evidence/circuit/stone-239/approach.jpg) to check the markers.

![Previous banks at tick 1692](../evidence/circuit/stone-239/before.jpg)
![Updated banks on WebGL 2](../evidence/circuit/stone-239/after.jpg)
![Updated banks on WebGPU](../evidence/circuit/stone-239/gpu.jpg)

A small, tileable texture modulates the limestone. Each broken face uses its widest projection so upright rocks retain the same grain as the tops. Full detail also uses that texture for surface relief. A cooler, darker lower ring breaks the line between the pale crowns and the grass. Tufts between the rows share the bank mesh and remain below the flags. The palms retain their previous random sequence and wind response.

[Inspect a bank up close](../evidence/circuit/stone-239/bank.jpg)

## Reproduce the review

Set BASE to the local Vite URL with a trailing slash. The bank lens is a geometry inspection. The seven Follow frames use the Athens Challenge replay with the Cinematic horse. The water jump starts at tick 1643.

```sh
npx --no-install tsx tests/planting.ts
npx --no-install tsx tests/open-water.ts
RICH=1 BANK=1 OUT=../bank node tests/water-views.mjs
RICH=1 OUT=../views node tests/water-views.mjs
WATER=1 FULL=1 OUT=../gl node tests/ionic-ride.mjs
WATER=1 FULL=1 GPU=1 OUT=../gpu node tests/ionic-ride.mjs
```

Tests cover 54 pools at each detail level. Every stone face had a nonzero texture area and all plant vertices sampled a neutral point. With the wind allowance, the closest bank vertex remained 14.8 mm outside the measured width on full detail and 20.6 mm on Performance. Maximum triangles per bank assembly increased from 10,236 to 10,860 and from 4,152 to 4,440 respectively. The water test also passed on all 108 builds.

Across all seven 640 × 360 WebGL 2 Follow captures, the centre 110 columns (x = 265 through 374) matched the previous build pixel for pixel after JPEG decoding. Across the full frames, mean absolute differences between WebGL 2 and WebGPU ranged from 5.46 to 7.65 per channel on a 0–255 scale.

The added detail costs texture sampling and a small number of triangles. At the low inspection angle the short leaves have angular tips and grass shows through gaps beside the pool. The water has no moving reflection of the bank. Test the stability of the smallest leaf shapes and rock highlights while riding on a physical GPU. These Chromium captures used SwiftShader.
