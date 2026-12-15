# The stand seen end-on

[Compare the left stand](../evidence/circuit/tier-profile.png) at ticks 25, 540 and 555. These are crops enlarged two times with nearest-neighbour sampling. Left is the previous geometry, right is the new side view.

A long stand in the riding camera can be both distant and nearly edge-on. Flat front faces lose the back of the head at that angle. Compact scenery now joins full rings around the distant head, neck and upper body and keeps the folded arms, hand props, head tracking and shade. It omits details including glasses, ears and facial features. Angled views more than 30 metres beyond the nearest edge of the bounding sphere, at less than ten pixels per metre, can select this index range. Reverse views, higher magnification and near approaches keep the regular mesh. The two front-facing ranges remain unchanged.

## Two paired runs

Run tests/tier-profile.mjs against Vite with BASE ending in a slash and OUT pointing to a capture directory. SOLO=1 selects a second set of views down the long side. Each pass alternates the rendering order and waits for a pixel read. The clip uses 518 × 292 software WebGL 2 and a sample score on the board.

- [Mixed views](../evidence/circuit/tier-mixed.json) include 16 affected pairs among 48. Total submitted triangles fell from 15,274,883 to 13,921,115. Overall median time rose from 676.25 to 714.4 ms during concurrent rendering. Only 22 pairs were faster. For the 16 affected pairs medians were 833.45 and 773.3 ms.
- [Long-side views](../evidence/circuit/tier-solo.json) ran with no competing browser render. Triangles fell from 22,877,421 to 18,843,421 over 48 pairs. Median time fell from 410 to 367.75 ms with 30 faster pairs. Other CPU work was running. These tests do not establish a general speedup or playable frame times.

All pairs used the same draw call counts. The side view retains the blocks of colour, with small changes in the shoulder and head silhouettes. Check the transition on hardware during fast pans. The increased index memory, response to abrupt camera zoom and live crowd quality remain under review.
