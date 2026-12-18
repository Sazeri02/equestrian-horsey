# Coat at the top of the hoof

The close tracking view exposed a sharp step where the coat ended at the wall of the hoof. In the landing in horse1.mp4 at 6064.55–6066.55 and the water line in horse2.mp4 at 35.55–39.55, the lower leg reads as a continuous shape. The fine hair length is an artistic estimate.

Each tuft now starts higher up the pastern, curves over the sloping horn and tapers towards the heel. The roots sit 5–9 mm higher before the inward offset. There are 84 tufts on a Performance foot and 266 on a detailed one. Each uses three triangles, with two shared vertices along the bend. The 168 or 532 extra triangles per hoof stay in the existing mesh. Dirt transfers to the horn below them.

## In motion

[WebGL2](../evidence/circuit/fringe-346/ridegl.mp4) and [WebGPU](../evidence/circuit/fringe-346/ridegpu.mp4) show the previous edge on the left and the new one on the right. Thalia approaches the first Schooling fence on Athens grass in daylight. Both sides use the Performance Footwork pass and a close camera on the right forefoot, without the HUD. Each half is 720 × 405 cropped to 404 high. The samples cover ticks 566–650 by six, played at simulation speed at 20 fps. The earlier capture is from 0.10.344. The intervening shoe rotation stays zero on this straight.

The difference is easiest to see as the toe points down. The transition is wider, though some tips form dark triangular points. The fringe moves with the rigid wall and can intersect the bending leg. Check pale socks at close range in a tight turn.

The replay tick, score, source and heading matched in all 15 pairs on each backend. At tick 626 each renderer reported one extra draw. Its triangle count is consistent with another compact hoof wall of 2,172 triangles entering the view. All other draw counts matched.

TypeScript, horn, contact and tendon checks passed. Tests cover fore and hind, with and without socks, across both hoof and parent detail settings. They check the direction of all five vertex normals, descending curve, reach and bounds. Deposits still reached 164 compact and 857 detailed samples per surface.
