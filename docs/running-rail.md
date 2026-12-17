# Grandstand shadow at the finish

![Before above, after below](../evidence/circuit/rail-256/comparison.jpg)

Compare the light across the finish marker and the ball on the nearest post. At around 1:31:11 in horse1.mp4 the bay crosses a distinct boundary between stand shadow and direct sunlight at the water. The grey in horse2.mp4 at 14–17 seconds shows how much of the perimeter remains in view during a turn.

[Previous chase view](../evidence/circuit/bit-255/0-985.jpg) · [Revised chase view](../evidence/circuit/rail-256/0-985.jpg) · [WebGL sequence](../evidence/circuit/rail-256/gl.jpg) · [WebGPU sequence](../evidence/circuit/rail-256/webgpu.jpg)

In daytime Athens the three white boards now darken at different points along the rail. Six extra sections per long board follow the projected sunlight at each end of the roof. The press walkway samples across tile joints. The posts and printed panels take a cooler tint from the same footprint. The cloth uses its initial shape for this approximation. These changes happen when the arena loads.

The perimeter test checks the end positions, shadow centres and both sides of each transition. The Performance inspection camera in tests/walkway.mjs recorded identical decoded pixels for the opposite side and the collecting gate on WebGL 2. Aegean lines on the grey from tick 985 to 1090 used the same WebGL draw counts as the previous build at all eight samples. The WebGPU sequence samples alternate frames. All renders used software graphics. The exposure of nearby photographers and spectators still needs comparison against the shaded panels.
