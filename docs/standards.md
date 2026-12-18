# Adjustable jump standards · 0.10.351

In horse1.mp4 at 6136.55–6142.05 s the camera follows the bay out from behind the tree, then widens to show the white triple and the spiral fence. The approach to the narrow spread in horse2.mp4 at 66.55–71.55 s gives a rear view of the gaps between poles and posts. Those shots inform the silhouettes. Hardware dimensions are estimates.

Chamfered posts, foot blocks and caps flank the opening. Each inward face carries a recessed-looking adjustment strip. The slots repeat every 61 mm, five steps per rail. At higher detail each slot has a metal rim around a keyhole. The cup returns reach the channel and the Ionic panel bracket spans the new gap. The aqueduct keeps its own supports.

## Thalia at Athens Challenge 12

| Software renderer | Game camera | Inspection camera |
| --- | --- | --- |
| WebGL2 Performance, grass at night | [Trackside](../evidence/circuit/standards-351/playgl.mp4) | [Post](../evidence/circuit/standards-351/detailgl.mp4) |
| WebGPU Balanced, sand by day | [Follow](../evidence/circuit/standards-351/playgpu.mp4) | [Post](../evidence/circuit/standards-351/detailgpu.mp4) |

Build 350 on the left and 351 on the right, 15 samples spaced six simulation ticks apart at 20 fps. Look along the inside edge of the right post when the camera passes the obstacle number. Score, heading and game camera draw calls matched. The visible triangle increase was 148 in Performance and 23,892–23,916 in Balanced.

Type checking, wing, lighting, back rail, browser rail and number block tests passed. Both sides and detail tiers were checked against the rails and cups, including the first 100 ms of release. A rotating end on a four metre pole has over 3 mm of lateral clearance to the channel. The sampled cup triangles kept at least 0.8 mm from the moving cylinder. These checks cover the standard supports. Other ornaments still need inspection.

All 20 prebuilt fixed assemblies together rose to 86,146 triangles in Performance and 227,100 at full detail before culling. Median CPU time for eight passes of the contact shading bake with concurrent software rendering was 170 and 266 ms respectively. Profile on a physical device. Reduce distant slot cost and watch the pale caps and dark channel at oblique angles. The ground shadow under the horse still loses definition at night.
