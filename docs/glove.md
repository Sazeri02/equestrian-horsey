# The rider’s hands · 0.10.50

[Watch the right hand transfer the reins and open for the salute](../evidence/circuit/glove.mp4). The replay advances four simulation ticks per frame, from 1705 through 1805. Playback is at half speed. The camera follows the glove, so the background moves past it. These are isolated diagnostic views of the actual rig on software WebGL 2. The competition footage shows changes of contact at 1:24:46–1:24:48.5. Neither upload resolves seams or finger shapes.

![Previous gloves at left and the new fit at right](../evidence/circuit/glove.jpg)

The first two pairs show the schooling round. The third shows the white glove at the dressage salute. The palm now broadens over the knuckles and narrows inside a lined cuff. Seams follow the surface of the leather. Each finger still uses its original three segment lengths. The glove wraps around each bend in a circular arc tangent to both adjacent segments. On the inside of a tight grip, local thickness is limited to avoid folding the leather through itself.

The first prototype bent through the joints with quadratic curves. Across 529,600 triangle samples, 1,237 face normals opposed the average of their three vertex normals. The final shape had zero such samples. The minimum dot product was 0.737. This test detects local folds and does not prove the absence of intersections between fingers, the palm or the rein. The same pressure and opening sequence is checked for both hands and both detail levels.

## Reproduce

Run tests/glove.ts with tsx. For the isolated views run BASE=http://localhost:5330/ OUT=../gloves node tests/glove-views.mjs against Vite. Use LOW=1 for the lighter model, or FILM=1 for the salute clip. Run tests/handoff.mjs --measure for handoff continuity, arm and finger lengths, end positions and reverse seeks. Both levels retained the dressage score and returned the same poses when seeking. The middle finger span changed from 39.29 mm in the closed grip to 79.79 mm at the salute.

The fingers still look very regular. The knuckles and wrist are separate intersecting pieces and the grip has no leather compression or collision. Fine seams can disappear at a distance. Check the cost of the extra dynamic finger vertices on native hardware and the look of the hands in varied light.
