# Keeping the sky and crowd in view · 0.10.236

The turn in horse2.mp4 at 0:17.5–0:23.5 carries the flags from the left edge towards the centre of the picture. The shaded turn in horse1.mp4 at 1:29:10.7–1:29:16.7 briefly brings the spectators and entrance into view behind the horse. A pan or a replay cut needs to show the new background immediately.

On WebGL 2 the renderer now skips sections of the sky dome and handheld flags that are entirely outside the current camera. The dome uses consecutive groups of 16 triangles. Each flag has its own bounds, extended from the spectator's grip by the staff length and the maximum reach of the cloth. All flags continue to animate. The active geometry shares the source vertices, normals and colours, preserving the order of visible triangles. The original geometry returns after each view. WebGPU retains its existing submission path.

[Matched frame counts](../evidence/circuit/visibility-236/frames.json) come from the schooling replay in Chromium on SwiftShader. The test captures PNGs at 680 × 384 with both optimisations disabled and then enabled on the same tick. Ground, seating and mountain visibility remain enabled. All 14 pairs were byte-identical, including a return to the first pose.

| View | Tick | Triangles skipped in either setting |
| --- | ---: | ---: |
| Follow approach | 525 | 14,584 |
| Follow turn | 1745 | 16,040 |
| Trackside landing | 678 | 16,064 |
| High view | 960 | 15,824 |
| Grandstand | 840 | 16,344 |
| Close view | 840 | 16,304 |

Counting the repeated approach, the reduction across all draws was 4.91% on Performance and 1.15% on Quality. These numbers measure submitted triangles. Timing on a hardware driver, high resolution and the Cinematic camera still need testing. The additional CPU work to select index ranges may outweigh the saving on some devices.

## Repeat the checks

```sh
npx --no-install tsx tests/ridge-view.ts
npx --no-install tsx tests/press.ts
npx --no-install tsx tests/surface-view.ts
BASE=http://localhost:5562/ node tests/gallery-bounds.mjs
BASE=http://localhost:5562/ OUT=../frames.json node tests/sky-flag-frame.mjs
```

Across 42 camera and detail combinations the sky test checks every omitted triangle against the camera and verifies ordering and restoration, including tall crops and the seam at north. The press test checks all four designs against their bounds during motion. The gallery test covers 100 views across all ten venues and needs a browser for the window textures.
