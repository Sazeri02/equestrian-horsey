# The hills beyond the rails · 0.10.67

The three distant ranges move with the camera. In WebGL 2, each group of six successive longitudes gets a conservative box in the moving sky's coordinate system. The main draw translates those boxes into the arena and submits just the groups that might enter the image, in original order. The sky, ridge heights, colours, textures and silhouettes are unchanged. The uncut geometry is back in place for the stadium screen and the menu. WebGPU keeps the complete ranges.

## Checks

- The geometry test exercised 42 combinations of camera, aspect and detail. All 6,033,000 skipped triangles had bounds outside the frustum. It also checked the order of 1,262,400 retained triangles and restoration after each draw.
- [Ten paired captures](../evidence/circuit/ridges.json) on the schooling course at 680 × 384 matched pixel for pixel, including the return to tick 525. The approach, turn, trackside landing and overhead view used both detail levels. Submitted triangles fell from 8,916,545 to 7,565,345 across those draws, a 15.2% reduction with no added draws.
- [Separate pages](../evidence/circuit/ridge-times.json) with 36 readbacks each on SwiftShader averaged 670.6 ms before and 716.7 ms after. Other tests were running. This used tests/draw-cost.mjs with two warmups and six measured frames per view per pass.
- [Alternating order on one page](../evidence/circuit/ridge-pairs.json) used 30 pairs, resetting the view each time. The shorter list finished faster in 20 pairs. Mean elapsed time rose from 529.3 to 539.1 ms including a 1,072 ms delay relative to the full draw in the first pair. Each measurement includes a one-pixel GL readback to finish the draw.

These are software draws under variable load. No improvement in sustained frame rate has been established. Check frame pacing, GPU time, and index upload costs on a physical device before extending the technique. Inspect the horizon in a moving camera in each venue, particularly across the longitudinal seam.

Run tests/ridge-frame.mjs and tests/ridge-cost.mjs with Node, BASE pointing to the Vite server including its trailing slash, and an optional OUT file for each.
