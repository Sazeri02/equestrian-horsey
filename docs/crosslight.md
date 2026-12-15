# Shadows under the Athens lights · 0.10.70

At 3241–3244.5 seconds in horse1.mp4 the landing runs into a turn above the arches. The long view shows soft, differently directed shadows around the pair. In earlier Athens builds the ground under the horse mainly showed a single hard cast shadow. [Compare three positions on grass and sand](../evidence/circuit/crosslight.jpg). The left column has only the original lighting. The right includes the additional shadows.

The existing directional light still casts the full scene. For the other three banks the WebGL 2 renderer projects a simplified moving silhouette onto the floor. The rays start at the three mast locations and pass through the posed horse and rider. Each leg follows the same joints as the horse, including its foot transform. A separate mask for each direction prevents overlapping limbs from stacking extra opacity. The ground material reads one combined texture on the grass or sand and its pressed patches.

## Checks and limits

- The projection test covers 700 rays. Each ray crosses the floor on the line from the bank through its source point. Points at zero height stay fixed.
- The first comparison failed without a warmup. The final test warms the scene at each tick before comparing two renders. In two clear Athens runs the grass draws used 239, 190 and 230 calls and the sand draws used 300, 250 and 290. Counts matched with and without the additional shading. The shadow texture matched after seeking from 818 back to 691 on both surfaces. There is still a CPU cost to drawing and uploading the texture.
- Reproduce with Node on tests/crosslight-views.mjs, BASE set to the Vite server including the trailing slash and OUT to a scratch folder. It uses compact turf and regular sand with the actual Follow, Trackside and Tactical cameras.
- The shadows approximate the silhouette with rounded strokes. Their extent fades near the edge of a 40 m square around the pair, so a distant bank's longest shadows can end early. They do not reach grass blades, the rails or the rider. No additional shadow maps run for fences or spectators. Check shadow edges on mobile, compare grass and sand at a gallop, and evaluate a native WebGPU implementation.
