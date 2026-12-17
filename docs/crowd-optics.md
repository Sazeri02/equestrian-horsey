# Photographers in the stands

Compare the faces and raised hands behind the flags in horse1.mp4 around 1:30:02–1:30:08 and the press side in horse2.mp4 around 61–64 seconds. The raised objects in our compact stands looked like black cards floating between two thin lines.

The close cameras have one barrel and the binoculars have two. The glass sits behind a dark rim. The arms meet at a shared elbow ring. Those spectators keep their heads aligned with the eyepieces while the other faces track the ride. The distant compact bank keeps the cheaper silhouette. These are background figures with static glass highlights, blocky hands and shared poses.

[Still comparison](../evidence/circuit/optics-277/compare.jpg) · [Performance](../evidence/circuit/optics-277/compact.mp4) · [Cinematic](../evidence/circuit/optics-277/cinematic.mp4) · [Renderer comparison](../evidence/circuit/optics-277/renderers.mp4)

The first two clips show 0.10.276 above 0.10.277 in WebGL 2. The last shows the revised Performance bank in WebGL 2 above WebGPU. A diagnostic 7° camera frames the same Athens Schooling seats at ticks 870–918 in steps of 12, played at half speed. Regular riding views see much smaller faces.

## Checks

TypeScript, audience, tier-range, reservations, spectator and press checks passed. Both attention runs passed, including deterministic rewinds. The audience test checks normal lengths across detail ranges, lens counts and the absence of head turns at the barrels.

Six matched WebGL 2 views in Athens kept their draw counts. Submitted triangles increased by 0–7,544 in Performance (up to 2.89%) and 0–7,410 in Cinematic (up to 0.40%). These are SwiftShader submission counts, not frame times on a physical GPU.
