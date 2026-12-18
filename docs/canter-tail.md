# Selene through the bend · 0.10.296

In horse1.mp4 at 5769.5–5770.5 s, the grey horse turns, lifting the base of the tail first. The pale free ends crest above the quarters and then settle. The rear camera in horse2.mp4 around 29.2–32.3 s shows a smaller sideways sweep. Selene combines a stride-driven lift with the existing sideways motion. The lift varies with speed and the smoothed steering aid. It dies away as the rider prepares, stays out of flight and eases in after recovery. The other five mounts retain their previous motion.

[WebGL2 before and after](../evidence/circuit/canter-296/side-comparison.mp4) shows the former motion on the left, the new one on the right. [WebGPU Trackside](../evidence/circuit/canter-296/gpu.mp4) shows the horse and rider together. Both sample Athens Challenge on grass under lights from ticks 2028 to 2184 every 12 ticks, at half speed. Both captures use the 205-joint horse. WebGL2 uses reduced scenery, WebGPU uses full scenery.

## Checks

The new browser regression in tests/canter-tail.mjs tracks one long lock relative to the dock in the first long turn after the water. With the development server running, set BASE to its root URL and run `node tests/canter-tail.mjs`.

| Model | Former range in mm | New range in mm | Largest vertical change over two ticks in mm |
| --- | --- | --- | --- |
| Compact | −1066 to −826 | −862 to 427 | 99 |
| Full | −1062 to −820 | −857 to 429 | 98 |

All 157 samples per model agree to the millimetre on reverse seeks. TypeScript and the earlier landing crest test passed. The new wave uses the existing locks and draw ranges. The WebGL2 draw counts match the earlier replay. Software rendering does not establish physical frame rates. Check the silhouette against bright rails and allow for gaps between the pale locks in side light.
