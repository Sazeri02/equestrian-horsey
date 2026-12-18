# Where the panels meet · 0.10.350

The changing view past the stack of pastel houses in horse1.mp4 at 6080.55–6082.55 s shows the short dark seams below the roofs. Use the centred approach and takeoff at 58.55–60.05 s of horse2.mp4 to check the bars against the ground from behind.

Each fixed assembly now shades its own vertex colours at course setup. The bake samples the triangle surfaces on a 32 cell per metre grid, then checks six directions above each vertex for nearby trim, feet or rails at about 8, 14 and 21 cm. Shade cools slightly near a join. Ground darkening fades within 18 cm. Loose rails, flowers outside the batch and number blocks stay independent. The grid is discarded after each assembly.

## Athens Challenge, fence 12

| Software renderer | Game camera | Inspection camera |
| --- | --- | --- |
| WebGL2 Performance, night on grass | [Trackside](../evidence/circuit/contact-shade-350/playgl.mp4) | [Right wing](../evidence/circuit/contact-shade-350/detailgl.mp4) |
| WebGPU Balanced, daylight on sand | [Follow](../evidence/circuit/contact-shade-350/playgpu.mp4) | [Right wing](../evidence/circuit/contact-shade-350/detailgpu.mp4) |

Earlier build left, new build right. Thalia on a clear round. Each pair follows 15 successive samples at six tick intervals, played at 20 fps. Heading, score, tick, game camera submissions and triangle counts matched. Look at the undersides of the eaves and the narrow spaces between the houses. The posts and broad wall faces still look flat.

Type checking, wing geometry, fence lighting, rear rail, number block and browser wing tests passed. The latter checked repeatable bounded colour changes with unmodified positions and normals on 70 assemblies and exercised 102 pole drops with reverse seeks.

In a separate browser benchmark, shading the 20 prebuilt fixed assemblies took a median of 101 ms for Performance and 183 ms at full detail across eight passes during concurrent software rendering. These are CPU costs at course load. Check on hardware for load spikes, shadow stability and sustained frame times. The bake cannot track a moving shadow or resolve a narrow seam between widely spaced vertices.
