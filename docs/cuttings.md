# Grass cuttings and sand grains · 0.10.146

![From top to bottom, grass under the shoe, laid grass and sand at landing. The new version is on the right.](../evidence/circuit/grains-pair.jpg)

At hoof height the ground between standing blades looked blurry. A new layer covers a little over half a metre per repeat. It contains curved clippings with light edges on turf and smaller irregular grains on sand. Both use a single channel of linear intensity. Mipmaps and a screen footprint fade reduce shimmer as the camera pulls away. The effect is most visible on the laid grass in the centre row. The sand change is subtle. This is surface colour detail, separate from the simulated impressions, grass blades and airborne fragments.

Full scenery uses the same world scale for WebGPU and WebGL 2. The pressed sand patches continue to share their material and coordinates with the arena. Compact scenery keeps the original samples. The two source tiles together cache 512 KiB in memory.

## Checks

- The new tile test checks repeatability, contrast and brightness. The mean absolute change across the horizontal wrap was 0.989 times the average interior change for grass and 0.960 for sand.
- WebGL 2 captured four grass views and nine samples of sand contact per version. The print at tick 748 matched byte for byte after seeking. The crops above use identical cameras.
- WebGPU captured the mounted approach, departure from the first landing and a close inspection of the print in Athens on sand and Aachen on grass. Both runs used software graphics. Fine repetition and shimmer need review during live hardware play.
- The separate recovery check on the 0.10.144 riding pair passed 25,970 frames around 216 jumps in the ten challenge rounds. Peaks came 92–125 ms after support. The largest per-tick movement across all ends was 111.86 mm. The [historical height and timing failure](collar.md) remains open.
