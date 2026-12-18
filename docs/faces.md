# Faces in the stands · 0.10.295

In horse1.mp4 around 5758–5762 s the fans have a range of expressions and head angles. Our seated spectators had straight hairlines, a nearly cylindrical transition from cheek to neck, rectangular eye marks and a similar closed mouth on every face.

The tier meshes now lift the rear of the jaw, narrow the chin and turn the light away from the side of the cheek. Eyelids and brows taper toward the temples. Hairlines vary beneath uncovered crowns. Some spectators smile or part their lips. These choices follow the same seat phase on every replay. Cameras and sunglasses have their own geometry.

## Review

[WebGL2 Cinematic](../evidence/circuit/faces-295/gl.mp4) and [WebGPU Performance](../evidence/circuit/faces-295/gpu.mp4) show the final landing in Schooling at night from an inspection camera at 7 degrees. Both clips sample ticks 5477–5675 in 18-tick steps at half speed. The heads turn toward the horse while the arms rise.

TypeScript and the audience, distance, spectator and press checks passed. At ticks 5477 and 5621 the WebGL2 inspection drew 288 additional triangles across the visible compact banks, with unchanged submission counts. In the geometry test the full-detail front and rear counts stayed at 15,612 and 15,060 triangles. Compact near ranges gained 48 and 104 triangles in that test. The far silhouettes use the same indices.

Close zoom still shows the angular geometry, especially the hair and hands. Faces do not blink or change expression. The individual front-row actors use a separate model. Verify readability and performance on physical hardware.
