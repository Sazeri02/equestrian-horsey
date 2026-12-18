# Tracking the rider · 0.10.332

In horse1.mp4 at 5983.55–5986.55 seconds the bay stretches into the next stride while the gallery streaks horizontally behind it. In horse2.mp4 at 55.3–59.3 the view down the line keeps the next jump readable.

The Performance and Balanced modes now use the same lateral travel estimate as Cinematic for Trackside, Grandstand, Footwork and Portrait. It uses the sideways component of speed and an exposure of 1/94 second by day or 1/52 under lights. The renderer rejects foreground depths and limits the radius to five pixels. Follow, Rider, overhead, comfort and stationary views skip this effect. It does not simulate vertical or angular camera motion.

The two lighter settings avoid the Cinematic contact spiral and tone curve. The software WebGL2 path uses the same full-screen pass as its edge filter. On hardware WebGL2 and WebGPU this adds an intermediate target and a full-screen draw when active. There is no dependency on the previous frame.

## Grass by day

[WebGL2](../evidence/circuit/trackside-332/gl.mp4) · [WebGPU](../evidence/circuit/trackside-332/gpu.mp4)

Left is 0.10.331, right is 0.10.332. These 720 × 405 Performance captures are cropped to the central 480 × 320 per side. Trackside resets at each of 19 samples from tick 731 through 875 in steps of eight in the deep Schooling lesson. Replay score, heading and source matched. The mean absolute horizontal difference between neighbouring RGB values in the right stand (x 543–699, y 83–177 in the uncropped images) fell from 17.54 to 9.86 on WebGL2 and 18.75 to 9.17 on WebGPU. A second patch around the saddle (x 272–338, y 149–203) went from 7.71 to 7.42 and 7.97 to 7.62. The horse moves in and out of both fixed patches during the jump.

With BASE set to the Vite server, the browser checks in tests/pan.mjs and tests/gpu-lens.mjs exercise the central foreground edge with and without the lightweight path. The chart retained identical foreground red values with no detected colour bleed. The original exposure, contact-pass, gpu-contact and rider-lens checks also passed.

## Sand under lights

[WebGL2](../evidence/circuit/trackside-332/ridegl.mp4) · [WebGPU](../evidence/circuit/trackside-332/ridegpu.mp4)

The grey jumps in Balanced at 640 × 360. Each clip advances 12 simulation ticks per image, starting from tick 720 and rendering 14 images at 10 samples per simulated second. These are paced software replays. The tests used the reduced scenery option, which selects compact scenery on software GL. Timing includes stepping the simulation, drawing and reading back a JPEG. Four passes used comfort on, off, off, on with the first two samples of each pass excluded. Compare within each backend. The comfort option also changes camera damping. The approach here is straight.

| Renderer | Comfort mean / p95 | Tracking mean / p95 |
| --- | ---: | ---: |
| WebGL2 | 673 / 807 ms | 671 / 823 ms |
| WebGPU | 2,408 / 2,937 ms | 2,482 / 3,188 ms |

These 24 measurements per setting include software rasterization on a shared CPU. The WebGPU run overlapped other development checks. Its mean rose by about 3%, with considerable variation between passes. Measure frame pacing and the cost of switching cameras on physical hardware before judging real-time performance.
