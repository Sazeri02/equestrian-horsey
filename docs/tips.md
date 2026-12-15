# Grass under the lamps

[Compare turns](../evidence/circuit/tips.mp4) · [Per-frame measurements](../evidence/circuit/tips.json)

Look alongside the hocks. The left column shows the previous lighting, the right column the revised lighting. Compact is above Balanced. The crops show the central 640 × 220 pixels of the lower part of each 800 × 450 frame. Twelve camera poses at 10 fps play back at 42% speed. The test uses a fixed sample score on the board. Replay sampling and encoding hide some fine motion.

In the long competition upload around 54:00–54:04, grass beneath the turning horse reads as one surface with irregular wear. In the previous WebGL 2 render, the opposite faces of a blade received very different amounts of light. As subpixel triangles crossed samples they produced black or yellow flecks. A trial keeping the normals upright suppressed most of the dark flecks on Compact but still left 321 very bright ones in a single view at tick 1830.

Night blades now use the daylight two-sided normal correction, with less diffuse gain and some light transmitted through the base. This retains the ground light sampled at the root. It keeps all of the blades, shadow reception and pressure deformation. Daylight parameters stay the same.

## Measurement

Run tests/lamp-grass.mjs with BASE set to the Vite server URL including the trailing slash and OUT set to a scratch directory. The test renders the former response, revised response and field without clumps at ticks 0, 536, and 1820 through 1875 every five ticks. An initial experiment hid only the output mesh and the software renderer restored it. This test hides the source clumps and checks submission counts.

In the bottom 220 rows, subtract the no-clump image from each lit image. Weight the signed 8-bit RGB differences by 0.213, 0.715 and 0.072. Each array contains counts below −30 and above +30, the nonzero pixel count and mean absolute difference across all pixels. These are contrast outliers, an indirect measure of sparkle. They include legitimate blade contrast.

| Setting | Dark before → after | Bright before → after | All affected before → after |
|---|---:|---:|---:|
| Compact | 1,354 → 22 | 5,382 → 23 | 36,165 → 30,133 |
| Balanced | 434 → 413 | 1,176 → 115 | 513,310 → 513,308 |

Balanced still has dark grain, particularly in the foreground. A close lens, indoor surfaces, hardware antialiasing and full-speed optical stability need review. WebGPU does not apply the WebGL shader hook and needs separate assessment.
