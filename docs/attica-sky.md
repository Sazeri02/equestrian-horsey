# Above the stands in Attica · 0.10.244

[Play the moving comparison](../evidence/circuit/attica-244/sky.mp4) with 0.10.243 on top and the new view below. Athens Challenge, Cinematic horse, compact scenery, WebGL 2, Trackside. Both crops use the same 25 simulated moments at 24 fps. [Inspect the full WebGPU view](../evidence/circuit/attica-244/track.png) with full scenery.

The wide shot at 5391.55–5393.55 seconds of horse1.mp4 shows a clear blue arc over the roof and nearly all the clouds below the top of the grandstand. In horse2.mp4 at 17.5–20.5 seconds the rider turns towards the flags with a warm ridge behind them. The game now shifts from pale dust at the horizon through blue above the flags to a deeper zenith. A thin second cloud layer stretches across the sky. The high contrast broken clouds are much sparser. These colours are an interpretation of compressed video.

This applies to daytime Attica, including its outdoor dressage and cross-country views. The other venues keep their existing light profiles. The texture remains static and the sample count at draw time stays the same. Two interleaved Node bakes at width 1536 took 430–441 ms before and 454–491 ms after on the busy cloud machine. These numbers describe preparation only. Profile the larger texture on target hardware.

* TypeScript and tests/weather.ts passed. Across all azimuths at 15 degrees elevation, the share of sky texels with blue exceeding red by more than 70 byte levels rose from 62.6% to 98.5% at width 1536. This metric only measures colour.
* tests/sky-probe.ts passed for Attica and dressage. The brightest part of each environment map still aligned with the key light.
* SUNLIT=1 node tests/ionic-ride.mjs captured the WebGL sequence. GPU=1 FULL=1 AT=96,111,121,126,131,156 added six WebGPU samples. Both used software graphics and offline replay sampling. Native frame rate, banding on larger displays and colour after monitor calibration are open.
