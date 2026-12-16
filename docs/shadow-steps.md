# Shadow steps on the coat · 0.10.209

[Compare the earlier and smoother WebGPU shadows](../evidence/circuit/shadow-steps.jpg). Look just in front of the saddle on the first row. A grid of hard patches crossed the neck as Thalia reached forward over the seventh fence of the Athens Challenge. Disabling the environment map retained the pattern. Disabling cast shadows removed it. The smaller triangular glint below the saddle remained.

The renderer now uses Three’s soft percentage-closer filter for WebGPU. The blend moves with the fraction of a shadow texel covered as the camera and horse move. The earlier pattern used a fixed set of comparisons which could jump in groups on the nearest-filtered depth texture. The light, bias and map resolution stay the same. WebGL 2 already uses soft filtering.

## Repeat the check

Set BASE to the Vite URL and run `node tests/withers.mjs`. The Performance inspection camera at 800 × 450 looks at the withers 102 ticks after takeoff. In a 54 × 45 pixel area starting at (92,237), count horizontal second differences above 13 in absolute 8-bit luma. This detects the high-contrast steps in this particular view. It also responds to real detail. Of 2,340 samples, 240 exceeded the threshold in 0.10.208. One exceeded it in this build. Seeking forward 22 ticks and returning reproduced the count and mean luma.

The second row follows the foot on Athens sand at tick 716. It compares the 0.10.207 and 0.10.209 inspection views. The third uses the regular Trackside camera at cross-country tick 24135. These shadows retain visible contact with the ground. Review thin rails, contact under floodlights and moving vegetation on a physical GPU. The checks here use software Chromium.

Run `node tests/first-shadow.mjs` and repeat with GPU=1. Two successive start frames returned 5,849 dark turf pixels each on WebGL 2 and 5,498 each on WebGPU.
