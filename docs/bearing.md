# Light under the shoes · 0.10.352

The bay stretches forward after the white rails in horse1.mp4 at 6145.05–6146.55 s. The longer side view at 6147.55–6150.55 s separates the contact at the shoe from the longer lamp shadows. In horse2.mp4 at 71.55–75.55 s the camera stays behind the grey as it lands and canters down the line. Watch for the feet separating from the turf during suspension. The clips guide the timing and framing. The dimensions come from our model.

The arena floor now shares the shoe mesh's fore and hind dimensions. A pair of small alpha maps models the bearing surface, the cleft between the heels and softer shade from the lower leg. Each patch turns with the planted shoe, narrows toward the lower edge as it rolls and spreads with clearance. Shade fades out by 165 mm of lift at the shoe centre. Sand uses the same offset as the body shade to stay above the raised footing. Dressage, cross-country and persistent hoofprints keep their earlier treatment.

## Thalia cantering toward fence 12 in Athens Challenge

| Software renderer | Game camera | Inspection camera |
| --- | --- | --- |
| WebGL2 Performance, grass at night | [Trackside](../evidence/circuit/bearing-352/playgl.mp4) | [Shoe](../evidence/circuit/bearing-352/detailgl.mp4) |
| WebGPU Balanced, sand by day | [Follow](../evidence/circuit/bearing-352/playgpu.mp4) | [Shoe](../evidence/circuit/bearing-352/detailgpu.mp4) |

Left 351, right 352. Each clip shows ticks 14939–14995 at 30 fps. Look at the right forefoot descending at 14959, holding through 14979 and rolling away at 14983. The new dark edge is clearest just before touchdown. It covers very few pixels from the riding cameras. The inspection camera follows the horse close to the ground. Score, heading, rendered triangle counts and draw calls matched in all 30 game camera pairs.

Type checking, shadow, planting and vegetation tests passed. The shadow tests check the edges, heel relief, symmetry and monotone fade. The effect still uses a level plane and a fixed texture profile. Check the contact plane at grazing angles on physical hardware, especially where the sand has been churned.
