# Off-camera scenery in WebGPU · 0.10.319

The main view now skips unseen mountain strips, cloud patches and hand flags in Quality and Cinematic. The [Performance selector](horizon.md) preserves triangle order. The relay draws first with its own camera. At the end of the main pass the original meshes are restored. Flag animation, shadow casters, stands and full-detail ground keep their existing rules.

## Compare the same view

Set BASE to a local Vite development server with a trailing slash. Run `node tests/sky-flag-frame.mjs --gpu` for Performance and Quality, then add `--cinematic` for Cinematic. Omit both options for the WebGL2 controls. The script resets the WebGPU counters, compares two lossless captures and checks for restored meshes. It follows six views of Schooling and returns to the first. The WebGL2 control disables only the clouds and flags. All 35 pairs matched in Chromium on SwiftShader at 680 × 384.

| WebGPU check | Triangles before selection | After selection | Reduction |
| --- | ---: | ---: | ---: |
| [Performance control](../evidence/circuit/azimuth-319/gpu.json) | 2,930,033 | 2,310,185 | 21.15% |
| [Quality](../evidence/circuit/azimuth-319/gpu.json) | 11,416,296 | 9,803,688 | 14.13% |
| [Cinematic](../evidence/circuit/azimuth-319/cinema.json) | 13,364,627 | 11,752,019 | 12.07% |

The [WebGL2 measurements](../evidence/circuit/azimuth-319/gl.json) cover both scenery settings. The WebGL2 rendering path is unchanged. The geometry checks exercised 42 sky views, 33 surface cases and flag seams, bounds and scrubbing at both detail levels. TypeScript passed. The full npm test run on 0.10.317 also passed.

The [Cinematic landing from 0.10.318](../evidence/circuit/exhale-318/gpu.mp4) was rendered again with the selector at 720 × 405. All 14 original PNGs matched their new counterparts exactly, including the defocused flags beyond the rider. The [profile counts](../evidence/circuit/azimuth-319/profile.json) fell from 35,323,832 to 31,897,304 triangles across ticks 711 to 802, a drop of 9.70%.

## Live controls

Run `TIMING=1 node tests/present-ride.mjs --night`, then repeat with GL=1. Both 720 × 405 software rides finished the eight efforts in 46.10 game seconds with zero penalties or browser errors. They used automatic Performance at 0.72 scale with line assistance. These runs exercise the unchanged low-detail path.

WebGPU submitted 53 frames over 48.31 seconds (1.10/s), with a 95th percentile callback gap of 950 ms. WebGL 2 submitted 117 frames over 48.49 seconds (2.41/s), with a 95th percentile callback gap of 457 ms.

These rates are too low for real-time play. Browser callbacks can include frames with no new game image. No physical GPU was available. Time the index uploads, GPU work and actual display intervals in Quality and Cinematic before attributing a speedup to the reduced triangle count.
