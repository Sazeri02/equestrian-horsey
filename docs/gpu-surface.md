# Did the arena reach the screen?

[WebGPU](../evidence/circuit/webgpu.png) · [WebGL 2](../evidence/circuit/webgl.png)

With Chromium on SwiftShader I got an active WebGPU context and a canvas readback showing the course, yet a browser screenshot showed only the interface over a blank field. The launch combination with Vulkan surface disabled was unsuitable for this test. For the working WebGPU run I kept the Vulkan surface and disabled VulkanFromANGLE. These options apply only to the automated test browser. Players keep the usual backend selection and fallback.

The WebGPU material graph also requested missing normals on unlit geometry. The scene now computes missing normals on unlit meshes during setup on that path. Both packaged rides ran without the vertex attribute warnings.

## Repeat

Serve dist over localhost. Run the commands with Playwright and Chromium installed, adjusting BASE and CHROME as needed.

```
BASE=http://127.0.0.1:53918/ OUT=../gpu node tests/present-ride.mjs
BASE=http://127.0.0.1:53918/ OUT=../gl GL=1 node tests/present-ride.mjs
```

The test checks the selected backend and takes a 720 × 405 browser screenshot after preparation. It downsamples to 144 × 81, counts turf colours in the middle 34 rows and looks for bay coat colours near the centre. This is a coarse blank-screen alarm for Thalia at the grass start. Then it sends three forward aids and checks the round result.

| Software renderer | Turf samples | Bay samples | Guided time | Faults |
|---|---:|---:|---:|---:|
| WebGPU | 4313 | 107 | 6.50 s | 0 |
| WebGL 2 | 4333 | 109 | 6.50 s | 0 |

The two paths still differ in stand detail, shading and texture filtering. The crest banners look muddy on both. The software runs give no hardware frame rate, motion quality or console parity evidence. Check actual desktop and mobile devices, fallback during a ride, camera motion, night lighting and other courses separately.
