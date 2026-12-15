# A riding jacket over a moving seat

The rider in horse1.mp4 at 4966–4967.25 seconds has a loose jacket hem. At 4974.5–4978.5 the back stays covered as the pair turns away. In the rear combination in horse2.mp4 at 52.4–55.4 the dark coat stays legible against the white breeches when the rider folds.

In the [21-frame comparison](../evidence/circuit/vent.mp4) the old panels separate above the saddle on the left. On the right the new cut overlaps higher up the split. Airflow and the fold at the hip move the lower edges back, the panels flare independently on ascent and the hem settles under load. The cloth is posed analytically. It still lacks self-collision, local fabric tension and a true lining. The hem can still form an angular edge in flight.

The [two poses](../evidence/circuit/vent.jpg) show the old WebGL 2 jacket, revised WebGL 2 and revised WebGPU from left to right. The camera follows the torso with the venue hidden. The isolated Cinematic pair uses a recorded clear circuit ride from ticks 617 to 897 sampled every 14 ticks. Both WebGL 2 sequences have identical flight progress, preparation and final morph weight records. All captures used software rendering.

Type checking, glove and vent tests passed. Running tests/hem.mjs with DENSE=1 and CLEAR=1 covered 2,080 poses across both detail levels and five traces. The 5,807,360 checks of panel vertices and triangle centres against the corresponding upper leg found no penetration before or after. They do not detect a visible gap between the two panels. The largest local vertex movement in the schooling sample was 27.04 mm per tick at tick 642 in both versions, near the middle of several consecutive large steps. The fit during rapid seat movement still needs review.
