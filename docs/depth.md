# WebGPU contact shadows · 0.10.141

[Follow over the first vertical](../evidence/circuit/depth.mp4) · [WebGL 2 method](contact-light.md)

![Before and after on the same Grandstand and Close-up frames](../evidence/circuit/depth.jpg)

On the right, look for shade under the pad, inside the folds of the front legs, around the boot and just inside the collar. The WebGPU Cinematic cameras now measure nearby obstructions from depth. The other quality modes and the WebGL 2 renderer are unchanged. The moving example covers ticks 625 through 795 of the school replay in Athens. The clip was assembled from 18 frames at 12 samples per game second. It uses a Cinematic horse with simplified scenery and no HUD. The paired stills use full scenery.

The supplied horse1.mp4 at 4950.8–4954.4 seconds shows how the folded legs and light saddle pad remain readable across the edge of the roof shadow in a combination. In horse2.mp4 at 42.3–45.4 seconds the approach is from behind and a narrow shadow crosses the line. Those are separate references for leg separation and approach framing. This change concerns short distances between surfaces. It does not change the shape of the stadium shade.

One four-sample target supplies colour and depth to the lens and contact calculations. The contact calculation takes the centre depth, four neighbours for tangent estimates and twenty depth probes in opposite pairs. It reconstructs angles in metres with camera offsets and fades out between 21 and 46 m. There is no history buffer. Reduced motion keeps the contact calculation and skips lens blur.

## Reproduction

With BASE set to Vite, run node tests/gpu-contact.mjs and node tests/gpu-lens.mjs. A tilted, empty grey floor stayed within zero code values of the expected grey at both resolutions and both offsets. Adding a block darkened 4,056 to 6,865 pixels by more than seven levels. Repeating after a near-plane change produced zero altered pixels. All nine lens trials preserved the near bars and the repeat images and showed no colour bleed on the test chart.

Chromium used SwiftShader. This is an extra full-screen pass in Follow. Its memory and frame cost on consumer GPUs remain unmeasured. Fine silhouettes and the edges of the screen still need review at speed. The rider’s neck shows facets in close light and the hairline can shimmer. Off-screen objects cannot contribute to this layer.
