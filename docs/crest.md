# The mane from the saddle · 0.10.47

[Watch 0.10.46 at left and 0.10.47 at right](../evidence/circuit/crest.mp4). Both runs use the chestnut at the same Paris combination. Frames are 6 simulation ticks apart. Playback is at half speed. The lower central 448 × 286 pixels of each 960 × 540 compact scenery capture are shown. The horse uses Cinematic detail in both.

The first pass left dotted rows as the neck went down. Lifting the fine hairs made it worse. The new crest separates the dense locks, which contribute depth, from the fine filaments, which blend over them. This costs one extra colour draw. Both surfaces follow the same joints and have two motion shapes each. The extra layer has a slightly later landing response. The maximum contribution from landing comes 79 and 123 ms after contact respectively. Neither the timing nor texture of individual hairs can be measured from the supplied footage. In horse1.mp4 at 1:24:25.5–1:24:29.5 the bay stretches low after a rail, rises in shadow and takes two more efforts. In horse2.mp4 at 0:32.5–0:35 the camera follows the grey turning left from behind. Those are checks of silhouette, not close views of the crest.

The fine strands remain prone to shimmer, particularly at the right edge. A fixed central strip of the source JPEGs (x 487–517, y 405–511) shows fewer sharp horizontal marks. Across 17 frames, the RMS of the second difference between vertically adjacent 8-bit luma values fell from 18.56 to 9.54. The absolute 95th percentile fell from 41 to 20. This measures the change in local contrast. It cannot distinguish missing detail from unwanted stripes. The brightest locks still look broad and the short hairs at the parting need work.

## Reproduce

Run MANE=1 COMPACT=1 BASE=http://localhost:5330/ OUT=../mane node tests/contact-views.mjs against Vite. Run with FEW=athens,geneva,paris LENS=saddle,track and without MANE or COMPACT for the full venue checks. The compact sequence covers ticks 778–874. This is software WebGL 2. Check native frame times, anti-aliasing and WebGPU separately.

The mane test checks both detail settings and all six colour variants. The two layers together retain 9,823 vertices and 11,304 triangles at high detail or 4,121 vertices and 4,584 triangles at low detail. Checks cover smooth roots, replay determinism, travel, normals, triangle area, transparency and pulse timing. Dressage braids retain their previous binding.
