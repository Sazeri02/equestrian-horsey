# Sky, ridges and cloth in Performance WebGPU · 0.10.305

The [moving ridge selection](ridges.md) and [sky and flag checks](sky-flag-view.md) now run in WebGPU Performance. The selectors reuse world bounds and keep the original order of visible triangles. They restore the full mesh after the main camera draws. The gallery and its shadow casters keep their former WebGPU path. The game still animates every flag, including those outside the lens. Higher detail WebGPU modes and all WebGL2 modes keep their previous submission rules.

## Reproduce

Set BASE to the development server with a trailing slash. Run `node tests/sky-flag-frame.mjs --gpu` and repeat without the option for WebGL2. The test uses the Schooling replay, 680 × 384 in Chromium on SwiftShader. It compares uncompressed captures in the same browser with clipping switched off and on, including a return to the starting view. The WebGPU test resets the per-frame counters before each draw.

- [WebGPU counts](../evidence/circuit/horizon-305/visibility.json) fell from 2,930,033 to 2,310,185 triangles over seven Performance views, a reduction of 21.15%. All seven PNG pairs matched. Savings ranged from 82,236 on approach to 100,556 from the grandstand.
- [WebGL2 controls](../evidence/circuit/horizon-305/gl.json) toggle the dome and flags with the existing ridge selection enabled in both runs. All fourteen PNG pairs matched across the two scenery settings.
- The geometry tests checked 42 sky views and 33 surface cases, including camera changes and full mesh restoration. TypeScript passed.

## Live rides

The live check runs `tests/present-ride.mjs --night` with timing enabled on the same machine as [the earlier Schooling rides](olive.md). It starts from the menu and counts game submissions between starting the round and reaching the result. The clock includes camera updates and browser scheduling. These observations cannot separate the effect of the new clipping from run-to-run variation or previous CPU changes.

Both backends completed all eight efforts in 46.10 game seconds with zero penalties, no browser errors and a visible horse and ground. At 720 × 405 with automatic Performance settings and 0.72 render scale, WebGPU submitted 54 frames over 48.51 wall seconds (1.11/s) and WebGL2 submitted 115 over 48.33 seconds (2.38/s). The 95th percentile browser callback gaps were 1,057 and 445 ms respectively. Callback frequency includes periods without a new frame.

These sequential runs used Chromium SwiftShader on four virtual CPUs. The machine exposes no physical GPU. Both paths are too slow for real-time play here. Measure GPU time, the costs of updating indices and presentation intervals on physical hardware before drawing conclusions about smoothness.
