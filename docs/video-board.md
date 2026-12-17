# Video board geometry · 0.10.264

[Compact board](../evidence/circuit/relay-264/board.mp4) · [Full board](../evidence/circuit/relay-264/gpu.mp4)

Watch the screen in the background of an Athens ride. At 12 refreshes per simulation second at most, it runs a second camera on a small stage. The feed previously used all 350,000 body triangles even in a 192 × 128 render target. The first 40,002 vertices in the subdivided Cinematic mesh are the vertices of the original sculpt. The new feed uses the 80,000 triangles joining those vertices, with the live pose, skin weights, pigment, normals, muscle corrections and the same 205 joints. It shares the attribute buffers. It has one separate index buffer. The main camera, shadows and other detail modes retain their prior geometry.

The videos show individual feed refreshes from the balanced schooling replay on SwiftShader, ticks 470–820 in 50-tick steps, slowed to three samples per second. The old feed is on the left. Both feeds were read directly from the render targets. The smaller one is doubled with nearest neighbour sampling. These diagnostic clips are separate from the main view. The audience and rail behind the horse are still static and visibly simplified.

## Cost and checks

On the compact WebGL2 Athens Challenge with Cinematic detail, eight 640 × 360 Follow frames were measured at ticks 315, 460, 545, 650, 775, 870, 1140 and 1650. For each call to renderBufferDirect, count the triangles in the intersection of the index, draw and group ranges, multiplied by the number of instances. Include the shadow pass and both camera views. Seven frames refreshed the board. Those seven saved exactly 270,000 triangles each, with the number of submissions unchanged. The first went from 2,553,086 to 2,283,086 triangles. The last had the screen out of view and remained at 1,526,469. Across the seven refreshes, 55–223 pixels of the final frame changed, all around the video board. The last frame was identical. No live speed gain has been established.

On the compact WebGL2 render target the mean absolute difference in eight-bit RGB was 0.210 levels per channel. At least one channel changed by over 20 levels in 0.127% of pixels. Changes can be conspicuous where a silhouette moves across a high-contrast background. The maximum was 217 levels.

At 384 × 256 on WebGPU the corresponding mean was 0.216 levels, with 0.134% of pixels over 20 and a peak difference of 247. The board, shadow and primary passes submitted 80,000, 350,000 and 350,000 horse body triangles respectively. Both WebGL2 timing-end runs (compact and full) passed, including backward seeks, interrupted updates and night mode. Type checking passed. These checks cover software rendering only.
