# Reading the Athens double · 0.10.237

In Athens Challenge, ride out of the water and look through 4A towards 4B. With nine metres between the elements, the rider has only a short time to recognise the second fence. The old [Ionic design](ionic.md) repeated the same arches on both.

![Previous approach](../evidence/circuit/wave-237/before.jpg)
![Current approach](../evidence/circuit/wave-237/after.jpg)
![Looking towards the second element](../evidence/circuit/wave-237/second.jpg)

The sequence in horse1.mp4 around 1:29:13.7–1:29:21.2 shows a bay and a red coat against the darker grass. Amber curls hang under the rail on the way in. A deeper blue pattern meets the grass on the way out. The following view in horse2.mp4 around 00:23.5–00:26.5 shows how much of a fence disappears behind the rider during the last few strides. Here the change in height and colour extends to both edges of the fence. The two outside curls stay visible around the horse.

The first panel has two brackets on the standards. The second rests on feet, with the waves curling back towards the middle. Each carved profile has an inset on both faces. The poles carry amber paint and blue bands. Existing distances, score, flight, rail release and the other nine venues are unchanged.

## Repeat the check

Run a local development server and set BASE to its URL including the trailing slash. These commands use Chromium with SwiftShader.

```sh
npx --no-install tsx tests/wings.ts
node tests/wing-rails.mjs
FULL=1 QUICK=1 OUT=../gl-double node tests/ionic-ride.mjs
FULL=1 QUICK=1 GPU=1 OUT=../gpu-double node tests/ionic-ride.mjs
FULL=1 STAND=1 GPU=1 OUT=../stand-double node tests/ionic-ride.mjs
```

The five follow shots use ticks −81, −36, +20, +112 and +140 relative to takeoff at tick 2688. The captures above use WebGL 2 at 960 × 540. Compare [WebGPU at −81](../evidence/circuit/wave-237/gpu.jpg). The script checks a clear round and the 205-joint horse. The geometry tests check 36 wave panels at two detail levels. The separate drop test covers 62 assemblies and 90 pole releases with reverse seeks.

The stand view is close enough to judge the horse's silhouette. The trackside pan still loses detail in the flags and spectators. Review that motion at normal speed on hardware, especially the edges behind the rider's helmet. These sparse frames cannot demonstrate real-time performance.
