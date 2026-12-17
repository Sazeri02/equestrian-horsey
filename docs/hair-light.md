# Sunlight on brushed hair

[Compare the jump at simulation speed](../evidence/circuit/coat-241/light.mp4) · [WebGL 2 landing](../evidence/circuit/coat-241/gl.jpg) · [WebGPU landing](../evidence/circuit/coat-241/gpu.jpg)

Watch the shoulder and the top of the hindquarters. The left crop is 0.10.240. The right crop adds a broader, warmer reflection alongside the sharp glint already in the coat. Both show the 205-joint bay over Athens Challenge 7, ticks 6845–6965 at five-tick intervals. The silent clip uses compact scenery and software WebGL 2. The low-angle stills use full scenery.

The side camera in horse1.mp4 around 5369–5371 seconds shows the light crossing the hip and neck as the horse passes the photographer. The rear camera in horse2.mp4 at 58–60 seconds keeps the top of the grey visible as the body tips. In the game the effect now follows the skinned hair direction and the incident light after shadowing. The broad reflection takes its colour from the local hair, with a stronger response on brushed convex surfaces. The physical coat uses an index of refraction of 1.55. Performance keeps its simpler material.

## Verification

Run the following against Vite with BASE set to its URL including the trailing slash.

```
SUNLIT=1 OUT=../sun node tests/ionic-ride.mjs
FULL=1 OXER=1 OUT=../low node tests/ionic-ride.mjs
GPU=1 FULL=1 OXER=1 OUT=../gpu node tests/ionic-ride.mjs
node tests/gpu-coat.mjs
```

Across the 25 matched sunlit PNG pairs, a median of 551 pixels per frame gained over 20 levels of weighted RGB brightness on a 0–255 scale. No additional pixels reached 254 in any channel. The change was smaller on the shaded side. The peak brightness gain per frame ranged from 12 to 15 in seven JPEG pairs per renderer. Compression affects those measurements. The WebGPU dry, damp, dry test returned to the original RGB sum on each detail level. Type checking and the six-mount polish test passed. The full regression suite passed on the preceding 0.10.240 build.

SwiftShader took 4.3–5.8 seconds per subsequent full WebGL capture and 6.5–13.1 seconds on WebGPU with concurrent jobs. This includes replay seek, draw and image readback. Playback at 24 fps does not establish hardware performance. Review the warmth on the grey at night and in changing roof shade. The outer thigh forms a sharp point in the tuck even under neutral lights. Check the underlying deformation next.
