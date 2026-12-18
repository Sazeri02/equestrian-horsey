# Athens grass under the lights · 0.10.300

The wide view of the grey landing in horse1.mp4 at 5778.3–5781.8 s shows olive grass. The former full-detail ground had a cool cast and the fallback looked darker. Separate base colours for the scanned and compact beds bring them closer together. Grass blades and loose cuttings inherit the same palette as the bed. Athens daylight, sand, other venues and the previous traffic patterns stay unchanged.

[WebGL2 compact scenery](../evidence/circuit/olive-300/side.mp4) and [WebGPU full scenery](../evidence/circuit/olive-300/gpu.mp4) follow the same Cinematic horse in Athens Challenge. Previous on the left and current on the right, half speed, 14 frames from tick 2028 to 2184.

## Colour check

These numbers are averages of per-frame medians in display RGB. The seven reference frames span 5778.3–5781.8 s at 2 Hz. Use the middle 83 percent of the reference vertically starting 4 percent down, and the near ground from 76 to 98.5 percent down in the Trackside frames. Keep green values between 44 and 163, green above 1.015 times red and 1.34 times blue, and red above 1.24 times blue. Different shots, compression and the broadcast colour balance limit the precision of this comparison.

| Source | Former RGB | Current RGB |
|---|---|---|
| Reference broadcast | — | 83, 102, 27 |
| WebGL2 compact | 66, 87, 43 | 81, 102, 27 |
| WebGPU full | 85, 101, 60 | 84, 101, 47 |

Full detail retains too much blue, especially at grazing angles. Measure the reflected bank light separately before changing pigments further. The full and compact tests pair different scenery settings with the two backends. They cannot isolate a renderer difference.

TypeScript, 110-course sward checks, summer patches and clippings passed. The added tests check all ten sites and protect the daytime base values, sand and existing wear. The separate ten-site turn sweep on the 0.10.296 motion completed ten clear rounds. It sampled 60,597 regular-detail turning poses across grass and sand, checking the displacement of all 116 lock ends on consecutive sampled ticks. Maximum movement was 83.81 mm per tick in the horse frame. Flight and the first 480 ms of recovery were excluded.

## Live ride

Run `GL=1 TIMING=1 node tests/present-ride.mjs --night` against the local development server for WebGL2. Use GL=0 for WebGPU. The night variant enters the circuit and checks for grass, a dark bay beneath the saddle and a navy jacket between the shoulders. The original daylight command retains its brighter coat threshold.

The initial WebGL2 check on the preceding release wrongly rejected a visible bay using the daylight colour threshold. A simultaneous WebGPU run showed the paused screen after a display stall, so both live tests were repeated separately. The game’s display interruption guard is unchanged. These 720 × 405 software runs use automatic quality and line assistance. Count game submissions separately from browser callbacks.

| Backend | Game submissions | Measured seconds | Submissions per second | Result |
|---|---:|---:|---:|---|
| WebGL2 | 120 | 48.19 | 2.49 | Clear, 46.10 s |
| WebGPU | 45 | 48.41 | 0.93 | Clear, 46.10 s |

Both runs cleared eight efforts with no time or obstacle faults. This is far below the real-time target. A clear result checks the clock and simulation, not smoothness. Profile on hardware at native resolution before visual acceptance.
