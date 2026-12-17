# A continuous pool edge · 0.10.240

The close view from [the previous build](limestone.md) showed grass between the water and the stones. The low plants also had wide triangular tips. In the long competition video around 1:29:25 the far edge is continuous and the plants break up the outline of the rocks. The approach in horse2.mp4 around 00:36.3 puts the white takeoff line in clear view.

![Before, with grass at the edge](../evidence/circuit/stone-239/bank.jpg)
![Current WebGL 2 view](../evidence/circuit/liner-240/gl.jpg)
![Current WebGPU view](../evidence/circuit/liner-240/gpu.jpg)
![Crossing the landing edge](../evidence/circuit/liner-240/flight.jpg)

The liner runs down both long sides and ends under the white boards. The top edge sits 4 mm below the water surface. It starts 1 mm outside the measured width. The minimum clearance to the other bank geometry remains 14.8 mm, including the wind allowance. Each plant blade now tapers through two sections and bends at the tip. The banks still share a single mesh per water jump.

## Checks

The planting test checks the width, ends, height and continuity of the liner at 54 pools on each detail setting. The largest bank mesh now has 11,700 triangles at full detail and 4,944 on Performance. All 108 open water simulations passed. The added geometry leaves scoring and wave motion unchanged.

Set BASE to the source server URL including the trailing slash.

```sh
npx --no-install tsx tests/planting.ts
npx --no-install tsx tests/open-water.ts
BANK=1 RICH=1 OUT=../bank node tests/water-views.mjs
BANK=1 RICH=1 GPU=1 OUT=../gpu node tests/water-views.mjs
FULL=1 WATER=1 OUT=../follow node tests/ionic-ride.mjs
```

At this low angle the blue-grey strip still looks evenly lit, and the pool lacks reflections of the adjacent rocks. Check these against the sun direction and shadow of the horse. The captured comparisons use Chromium with SwiftShader. Measure the cost and check for flicker during normal play on a physical GPU.

## Next riding comparison

The low view in horse1.mp4 at 1:29:28.2–1:29:30.05 shows strong light on the top of the hindquarters, with the tail lifting as the forefeet touch down. For the white arch oxer on Athens Challenge, compare camera 5 at ticks 6845, 6876, 6893, 6908, 6922, 6935 and 6954. The current camera is higher, and the bay has a softer highlight. Match the camera and lighting conditions before changing the coat.
