# Growth rings and shoe contact

The turn and takeoff at 6042.55–6051.55 in horse1.mp4 and the grey horse between fences at 55.55–58.55 in horse2.mp4 show how briefly the foot is exposed. Neither resolves individual nail heads. Their spacing, colour and the amount of grain are artistic estimates.

The hoof wall now uses one 512 × 192 linear texture for colour, roughness and shallow relief, with mipmaps to cut distant shimmer. Vertical fibres cross undulating growth rings. The two halves meet at the toe and heel. Six dark recesses and small nail ends follow the actual slope of the compact wall. This adds 144 triangles per hoof within the existing mesh. The detailed version keeps its bevels.

## Motion comparison

[WebGL2](../evidence/circuit/growth-343/ridegl.mp4) and [WebGPU](../evidence/circuit/growth-343/ridegpu.mp4) show 0.10.342 on the left and 0.10.343 on the right. Thalia, Athens Schooling, Performance, daylight grass. The camera tracks the right front hoof at close range after the Footwork pass, with no HUD. Each sequence has 15 poses at simulation ticks 566–650 by six. Each half is 720 × 405 cropped to 404 high. The movies play at simulation speed, 20 fps. SwiftShader took longer to render them.

The first few frames show the clinches, then the rings pass through the highlight on lift. Recorded draw counts match, with 144–432 additional triangles on GL and 1,296–1,584 on GPU across the recorded passes. The upper edge of the hoof is still abrupt. The visible ends look square at inspection distance.

## Checks

TypeScript, horn, contact and tendon tests passed. The horn test covers 16 combinations of detail settings, sock and fore or hind, checks UV continuity, and locates all six recess centres within a micrometre of the surface. Grass and sand deposits changed 164 compact and 857 detailed samples each.

The browser balance test originally failed at tick 1441 on both builds. It measured the skin bone at the sole even though the pastern bends around a higher point. The test now checks the shoe against the simulation with allowance for toe roll, and checks the skin pivot against the rigid wall. Both retain the 0.01 mm tolerance. The independent steel rim check still samples 82 vertices per shoe.

The quick browser run passed 6,000 steady turn samples across left and right on flat ground and on the cross-country course. The full traces included 9,050 supported shoe poses. The largest vertical rim deviation was 0.0092 mm. The biggest movement of a bearing vertex from its initial position during one contact was 10.394 mm, within the existing 20 mm limit. The remaining slide warrants further work.
