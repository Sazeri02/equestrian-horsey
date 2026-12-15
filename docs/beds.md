# Flowers at riding distance · 0.10.175

[Four views in Athens](../evidence/circuit/beds.jpg) show 0.10.174 on the left and 0.10.175 on the right. Read down for the approach, turn, landing and Grandstand view. The first fence has a clear gap between the wings and flowers. Look further down the track for the distant colours.

Far from the lens, the outline of a bloom uses fewer triangles and the leaf tips keep moving with the same wind. Near the camera and under magnification the original petals return. The distance calculation uses the focal length in screen pixels. The palm starts at the same point within each bed, so lowering a palm in front of the camera still leaves the flowers.

In a test that put all 364 beds in the ten Challenge courses far from the lens, the combined triangle count fell from 1,814,904 to 799,344 at lower detail and from 3,588,312 to 1,564,836 at full detail. This is an upper bound on savings for those beds. See tests/bed-detail.ts for rewind, zoom, palm and disposal checks.

## Cost of a full frame

The WebGL 2 comparison used SwiftShader, 680 × 384 and Performance mode in Athens Schooling. Two passes per build alternated in the order old, new, new, old. Each shot had four warmup frames followed by eight timed draws, advancing five ticks each time. The clock included simulation, drawing and a one-pixel synchronous read. Each version ran 64 measured frames.

Only the approach showed a geometry change, averaging 413,612 triangles before and 408,032 after. Across all four views the reduction was 0.46%. Draw counts stayed equal. The end frame of the approach had 66 pixels with a difference above eight in any channel. The three other end frames were identical before JPEG export. Five additional WebGPU Follow views covered the first fence and a bend.

The mean went from 364.6 to 345.6 ms. The unchanged turn also ran faster, so this comparison cannot attribute the time difference to the flowers. Software frame times remain far too long. Inspect dense combinations and slow zooms on a physical GPU for shimmer and visible transitions. The distant version shares the full vertex data and reduces index work only.
