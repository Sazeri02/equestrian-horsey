# West stand visibility · 0.10.324

The WebGPU main camera can now skip hidden runs of triangles in both the architectural shell and the seating structure. A roof or post behind the camera can still cast a shadow in view. The selector retains anything in the shadow camera as well as the viewing camera. It falls back to the full seating structure unless there is exactly one shadow light. The scoreboard relay has its own view and draws first. The original geometry returns at the end of each pass.

The [west stand replay](../evidence/circuit/eaves-323/gpu.mp4) shows the reference on the right. All 14 new WebGPU frames matched the corresponding 0.10.323 PNGs exactly. These [measurements](../evidence/circuit/shell-324/motion.json) cover the rail strike through recovery, with 6,657,244 triangles before and 6,453,548 after, a 3.06% drop. The camera is Trackside at 720 × 405 on Performance. The first sample is tick 1199 of tests/traces/contact.json, advancing 12 ticks per sample.

## Timing correction

Drawing several seeks during a single browser frame left the horse skin in the previous pose even as the tack moved. On WebGPU some shadow passes also failed to refresh. This was particularly visible on the turn at tick 1745. Wait for a fresh requestAnimationFrame before every draw, including the warmup. The gallery comparison and tests/sky-flag-frame.mjs now do this. Treat the earlier [sky totals](azimuth.md) as historical same-frame diagnostics. They undercount WebGPU work when a pass is reused.

## Verification

Set BASE to the local Vite URL with a trailing slash. Run `node tests/shell-frame.mjs --gpu` and repeat with `--cinematic` added. Omit both flags for WebGL2. The 680 × 384 tests reset camera and WebGPU counters, compare PNGs with selection off and on, and verify restoration after each draw. Each set includes a return to the starting view.

All 35 pairs matched exactly. WebGL2 already applied this selection and provides a control.

| Setting | Before | Filtered | Saved |
| --- | ---: | ---: | ---: |
| [WebGPU Performance](../evidence/circuit/shell-324/union.json) | 3,102,337 | 2,996,841 | 3.40% |
| [WebGPU Quality](../evidence/circuit/shell-324/union.json) | 12,748,360 | 12,615,968 | 1.04% |
| [WebGPU Cinematic](../evidence/circuit/shell-324/cinema.json) | 16,586,691 | 16,454,299 | 0.80% |
| [WebGL2 Performance](../evidence/circuit/shell-324/gl.json) | 2,321,605 | 2,270,717 | 2.19% |
| [WebGL2 Quality](../evidence/circuit/shell-324/gl.json) | 9,814,357 | 9,750,197 | 0.65% |

Run `node tests/gallery-bounds.mjs` for the shell geometry tests and `npx tsx tests/surface-view.ts` for moving light and terrain checks. The geometry tests examined 6,701,200 triangles across 200 views of all ten venues at both detail levels and both clip depth conventions. Every omitted triangle was outside the viewing volume. The moving light check retained an off-screen caster, dropped it as the light moved away and restored it on return. TypeScript passed. The full npm suite passed on 0.10.322.

These are SwiftShader submission counts. The selector also costs CPU time and index uploads. Measure frame intervals on hardware through longer turns, the night replay, sand and indoor venues before claiming a frame-rate gain.
