# Grass at hoof height

[Before](../evidence/circuit/leaf-249/new.jpg) · [After](../evidence/circuit/roots-250/after.jpg) · [Landing](../evidence/circuit/roots-250/contact.mp4)

The low camera at tick 748 of the schooling round revealed open patches between clumps. The most visible holes were near the lower edge of the image in the horse shadow. Each one-metre patch now starts a two-dimensional low-discrepancy sequence at a different phase. A small random offset breaks up rows. Wider spacing bands draw shorter prefixes of the same sequence. Clumps stay attached to their original roots as the horse approaches, presses the grass down and moves away. The nominal density, blade mesh, pressure response and wear signals are unchanged.

## Checks

At each detail level the turf test samples the nearest crown centre at 30,168 ground locations around 24 horse positions. These include metre boundaries. It measures distances in millimetres on a uniformly lit track without water or hoofprints.

| Detail | Median | 99th percentile | Largest | New centres per m² |
| --- | --- | --- | --- | --- |
| Compact | 28.3 → 25.2 | 71.7 → 50.4 | 104.6 → 72.0 | 276 |
| Full | 14.9 → 13.4 | 38.4 → 26.5 | 62.5 → 40.5 | 993 |

The tests also check that reversing a landing restores matrices and colours, and that the root locations stay fixed through compression. TypeScript passed. The film uses the WebGL 2 hoof camera with compact scenery, ticking from 711 through 766 every five ticks at half speed. Visible bare soil remains in areas of hard wear. The simple triangular blades are apparent close up.

The local CPU check alternated two patches every update, swapping order each time, over a 32 m straight at 6 m/s with a contact every 18 simulation ticks. Each of six runs included 120 warmup and 600 timed updates per density at 60 updates per simulated second. Median run medians for compact were 0.59 ms before and 0.26 ms after, and for full 2.13 ms before and 0.99 ms after. The change affects seeding, a small part of each update. The large timing difference warrants a separate check with an idle CPU and the same JS compilation conditions. Other renders were active during these runs. The numbers exclude drawing, buffer expansion, uploads and frame presentation.

On SwiftShader the grass-edge test sampled Athens Challenge at 97, 122 and 155 ticks past the aqueduct takeoff. Both backends reported zero isolated dark holes in the test rectangle on all three frames. Peak local green-channel contrast reached 43.875 on WebGL 2 and 48.5 on WebGPU. A moving hardware check is still needed for shimmer.
