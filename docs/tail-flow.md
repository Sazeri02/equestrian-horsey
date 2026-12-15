# Loose hair in the gallop · 0.10.117

[Compare the tail as the horse accelerates](../evidence/circuit/tail-flow.mp4). Left shows 0.10.116, right the new movement. This is a crop from Trackside using tests/fast-ride.mjs on WebGL 2 Performance. Both views start at tick 330 with six ticks between frames, presented at 20 fps. The ground beyond the trail is still conspicuously bare.

In the competition video horse1.mp4 at 1h20m12s to 1h20m15s, the ends swing high above the dock as the forefeet land and fall into a loose taper as the horse leaves the combination. In the next few strides the free ends spread out and stream behind the horse. The previous gallop silhouette held together like a single cord. The revised bundles have different drag and length, with smaller movements reaching the outside locks. Cover hairs thin out towards the tips. The dock anchors stay fixed. The shapes still look coarse at close range and need assessment in side light.

## Checks

* tests/silk.ts checked six coats on both settings and 120 out-of-order samples. The opaque and transparent draws still share their positions and normals.
* tests/hair.mjs --check sampled 2,012 ticks across five excerpts and both settings. The smallest measured width was 115 mm and the largest consecutive tip displacement was 53 mm.
* tests/tail-room.mjs sampled the first Athens Challenge approach and landing on three mesh settings. The closest strand vertex was 12 mm outside the tested leg envelopes across 526 frames per setting. No sampled vertex entered the tested hoof interiors. These are approximations to the rendered skin.
* tests/landing-tail.mjs checked 25,970 frames around 216 jumping efforts. Each landing peaked 92 to 125 ms after support. Largest single-tick displacement across all ends was 112 mm. Inspect individual flyaways in slow motion.
* The historical tests/landings.mjs --check still fails. The sample exceeds its old maximum height on 47 of 100 landings. Eight peaks occur at tick 12, which the test excludes. The older cap requires hair to stay below the dock even over the largest jumps. The competition footage shows the tail rising above the dock. The old limits remain available for comparison.
