# Short cuttings underfoot · 0.10.347

In horse1.mp4 at 6062.55–6066.55 and horse2.mp4 at 35.55–39.55 the grass reads as a connected field in motion. The footage does not resolve individual clippings. In Performance, lowering the game camera to hoof height exposed smooth gaps between taller tufts.

The Performance grass shader now samples a single-channel texture of 15,700 short curved strokes per repeating half metre. It starts at 256 × 256. Each texel averages four source values in linear light. The complete mip chain uses about 85 KiB at one byte per texel, plus CPU storage for the cached tiles. Both renderers use one extra texture lookup, including at distance where the derivative fade removes the contrast. The detailed grass and sand paths are unchanged.

## Comparison

[WebGL2](../evidence/circuit/cuttings-347/ridegl.mp4) and [WebGPU](../evidence/circuit/cuttings-347/ridegpu.mp4) show 0.10.346 on the left and 0.10.347 on the right. Thalia approaches the first Athens Schooling fence in daylight. A 26° close camera follows the right forefoot after the Footwork pass. The HUD is hidden. Each half is 720 × 405 cropped to 404 high. The contact replay runs at normal speed, ticks 566–650 by six at 20 fps.

The change is subtle in motion. Fine highlights appear between shoots and disappear as the foot lifts. Both final frames matched exactly on each renderer. The 15 pairs matched in draw and triangle counts. The flat floor and thin patches remain visible.

In the first eight raw frames, over the right-hand patch of grass (x 481–709, y 154–397), mean Rec. 709 luma changed from 94.25 to 94.23 on WebGL2 and 100.76 to 100.75 on WebGPU. RMS contrast between adjacent rows went from 9.54 to 9.64 and 10.02 to 10.15. Frame difference RMS went from 19.03 to 19.08 and 19.60 to 19.66. This includes camera motion. A longer moving hardware test is needed to judge shimmer.

TypeScript, litter, turf, sward and harrow checks passed. The texture test checks all 65,536 filtered values, reuse and filtering.

The floodlit Athens Schooling round finished clear in 46.10 seconds on both paths with guided controls and the line on. All eight efforts counted. The first WebGPU run paused after a display interruption during another render. The repeat ran without competing captures. With Chromium SwiftShader, 720 × 405 at scale 0.72, the WebGL2 run submitted 52 frames in 48.16 seconds and the WebGPU repeat submitted 43 in 49.23 seconds. CPU tests shared the machine. These are software smoke checks. Neither run was smooth or representative of a physical graphics card.
