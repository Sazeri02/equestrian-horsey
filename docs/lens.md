# Staying with the horse · 0.10.105

[Watch the Athens effort](../evidence/circuit/lens.mp4) · [Compare the camera settings](../evidence/circuit/lens.jpg)

The first two rows compare Close-up with reduced motion enabled and disabled. The next two do the same for Trackside. In each pair, look at the white rail behind the rider, the near rein and the outlines of the legs. The clip follows a clear Athens Challenge replay around effort 3. It plays 32 software WebGPU frames at 24 samples per second of simulation. Playback speed does not measure rendering speed.

In the competition recording at 1:20:43–1:20:51, the camera follows the pair past palms and a blue wing, into shadow and across the flags. Detail moves differently with distance. In the second recording at 29–32.5 seconds the view looks up the course and the next turn stays easy to read. I kept the forward riding view sharp. In the three Athens samples this view gave identical JPEGs with reduced motion on and off, on a straight line. Steering changes the camera response.

Cinematic WebGPU now uses a depth-aware disc for Close-up and a short horizontal exposure on the side and three-quarter cameras. The radius falls towards zero with relative speed or depth separation. The two filters share a multisampled colour and depth target. They compile on first use and release the target on venue or quality changes. Reduced motion bypasses both. WebGL keeps its own existing pass.

## Checks

Run `node tests/gpu-lens.mjs` with BASE pointing at Vite. Near red stripes and distant neutral stripes test for colour spill. After a resize, the first implementation reused an image of the old size for another draw in the same animation frame. Updating on each render fixed it. Across nine draws at alternating heights of 256 and 448 pixels, the near panel was unchanged, repeat renders matched and no red channel difference appeared on the neutral panel beyond the edge. Contrast in the far one-pixel stripes fell to 21% in Close-up and zero during the simulated pan. This test uses a straight edge at a pixel boundary.

Use `GPU=1 COMPARE=1 OUT=../compare node tests/complexion.mjs` for the in-game pairs and `GPU=1 LENS=3 OUT=../side node tests/complexion.mjs` for the movie frames. These cameras use the first depth sample for coverage and resolved colour. Thin hairs or oblique edges may still give halos. Camera translation approximates the background motion. It does not account for each object's velocity. Measure the cost of the extra target, first-use shader compilation and full-resolution playback on a physical adapter.
