# The ground around a hoofprint · 0.10.361

Watch a low camera circle the same print on two kinds of footing. Each clip starts on grass and cuts to sand after one second. The left half shows 0.10.360 and the right half shows 0.10.361. Pause at the toe and watch the small patches of bright and dark trade places on the surface.

| Light and renderer | Moving camera | Three angles on grass | Three angles on sand |
| --- | --- | --- | --- |
| Day, WebGL 2 | [Film](../evidence/circuit/grain-relief-361/sun.mp4) | [Clippings](../evidence/circuit/grain-relief-361/sungrass.jpg) | [Grains](../evidence/circuit/grain-relief-361/sunsand.jpg) |
| Floodlights, WebGPU | [Film](../evidence/circuit/grain-relief-361/lamp.mp4) | [Clippings](../evidence/circuit/grain-relief-361/lampgrass.jpg) | [Grains](../evidence/circuit/grain-relief-361/lampsand.jpg) |

## How the ground takes light

The existing 512 × 512 tile retains its original brightness in red. The other two colour channels store the slope along the two horizontal axes of the ring. Each slope comes from the difference between opposite neighbours, including across the repeat seam. The conversion accounts for the angle of the tile relative to the ring. A single filtered texture read now supplies both the colour and the tilt of the surface under the light. Each texel covers about a millimetre.

Both detailed settings apply this tilt after the main ground normal and any rake marks. Sand grains catch less light than blades of grass. At a distance, the opposing slopes average out in the mipmaps and the effect fades. This costs about one extra MiB of GPU storage including mips per detailed tile. Performance retains the 256 × 256 single-channel grass texture and skips this layer on sand. The hoof simulation, course and replay revision are unchanged.

## How to review

In the long competition recording, the wide turn around 6231–6235 seconds and the landing at 6237–6243 seconds show how quickly very fine detail merges into an even field. The film cannot resolve individual grains. This close camera is a separate material inspection. The difference is intentionally small at the ordinary Follow distance. The [pixel comparison](../evidence/circuit/grain-relief-361/surface.json) measures two JPEG captures in eight-bit channel values. Key 0 is Follow, keys 1–6 are close views. A larger difference does not establish greater realism.

With a development server running at the supplied BASE, run the following from the repository root.

```sh
node_modules/.bin/tsx tests/litter.ts
BASE=http://localhost:5330/ OUT=../day node tests/ground-turn.mjs
BASE=http://localhost:5330/ GPU=1 OUT=../night node tests/ground-turn.mjs
```

The test samples all 262,144 texels on each surface. RMS slope is 0.269 on grass and 0.157 on sand. The mean along either axis stays within 0.0003 of zero. The camera test uses the Schooling trace, the first contact after tick 650 and a paused scene at tick 750 on Balanced. It records Follow at 720 × 406, hides the pair for inspection, then places a 35° lens 0.32 m above the ground on a 0.64 m radius in six steps of 0.15 radians. The film shows those steps at six frames per second. The enlarged stills show steps 1, 3 and 6. Set LOW=1 for Performance or FALLBACK=1 to exercise missing scans.

These are software renderings. Check temporal stability at native resolution and under resolution scaling on physical WebGL and WebGPU devices. The next material review should concentrate on the size of clumps and the direction of the worn surface visible from the saddle.
