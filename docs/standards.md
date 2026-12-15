# Athens standards and national flags

[Watch the approach](../evidence/circuit/standards.mp4) or [inspect the skyline](../evidence/circuit/standards.png). Earlier build above, revision below. The camera follows the first schooling effort from ticks 510–710. Each half contains 41 browser screenshots on the software WebGPU path. Five simulation ticks separate frames. Playback is at two thirds speed for inspection.

In horse1.mp4 at 1:24:20.7–1:24:22.3 the broadcast cuts from a tracking close-up to a turn across the grandstand. National colours are visible above the seats even as the foreground changes quickly. In horse2.mp4 at 21.5–23.5 seconds the high flags slip above the frame when the chase camera turns. These clips informed distance and readability. The vertical olive sprig design is original.

The old 512 × 64 strips shared a 512 × 1152 sheet. A tall flag viewed head-on could sample a whole row of neighbouring designs as the renderer selected lower resolutions. All 18 designs now occupy square 128 × 128 cells on a 768 × 384 sheet. Each 96 × 96 painting extends its edge colours 16 pixels into the surrounding margin. This halves the uncompressed base texture area. The new artwork also adds a contrasting header and hem.

At tick 510 I measured the difference between the highest and lowest RGB channel in two small rectangles. In the gold group (x 335–392, y 27–40), the median spread went from 41 to 80. In the blue group (x 408–466, same rows), it went from 26 to 39. This describes separation in one view. The top still loses detail at a distance and the stadium screen shows horizontal interference during motion. The flags use procedural wind and the national selection is approximate.

To repeat, start Vite and run the command below on both versions, using separate OUT directories. The script can also select WebGL 2 with GL=1. The perimeter tests cover tile coordinates, cloth constraints and wind.

```
BASE=http://127.0.0.1:5401/ OUT=../new node tests/crest-views.mjs
```
