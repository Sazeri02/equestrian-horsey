# WebGPU shadows at entry

[Compare the first frame with a second draw at the same tick](../evidence/circuit/first-shadow.jpg). The upper row shows 0.10.96, the lower row 0.10.97. Look to the left of the horse and at the bases of the clock posts. Both images on each row are from WebGPU in Follow. The course has just been prepared.

Three builds the light matrix before the shadow camera's first render. The camera still used the WebGL depth range at this point. The depth map then used WebGPU coordinates, so the first comparison could miss the shadow. Set the directional shadow camera's coordinate system and update its projection during scene construction. There is no additional render or delay.

## Regression check

With BASE set to the development URL, run `GPU=1 OUT=../gpu node tests/first-shadow.mjs` and repeat without GPU for WebGL 2, using a second output directory. The 720 × 406 test counts dark pixels in the same area of turf at tick zero on two successive draws. Both draws returned 5,543 on WebGPU and 5,781 on WebGL 2. In a separate matched JPEG comparison the number of pixels with a change in mean RGB greater than 15 fell from 8,925 to zero on WebGPU. These results cover Chromium with SwiftShader. They leave hardware timing, long-distance shadow resolution and other lighting conditions open.
