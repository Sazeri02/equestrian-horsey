# Jacket folds through the release

| Camera | WebGL2 | WebGPU |
|---|---|---|
| Back detail | [Close](../evidence/circuit/twill-338/coatgl.mp4) | [Close](../evidence/circuit/twill-338/coatgpu.mp4) |
| Follow | [Mounted](../evidence/circuit/twill-338/ridegl.mp4) | [Mounted](../evidence/circuit/twill-338/ridegpu.mp4) |

Compare 0.10.337 left and 0.10.338 right. The Irish rider in horse1.mp4 around 6021–6026 goes from sitting tall to folding low across the neck. The grey in horse2.mp4 around 49.55–55.55 shows how little of the back is visible over a combination in Follow. These passages guide the timing and viewing distance. The cut and crease shape are original.

Each shoulder blade has a rounded contour beside a shallow central channel. Two folds over the waist lose depth as the lower back bends and the arms reach forward. Slopes sampled when the coat is built adjust normals along with the cloth. Shade under the arms and collar is painted in the existing map. The split skirt retains its own motion. The numbered cross-country vest keeps its own profile.

## Checks

The habit test now includes the actual coat material name for both meshes. Advancing just one shoulder by 34 mm takes that side from 4.65–5.83 mm of gathering to 2.25–2.81 mm. The other side stays fixed. Restoring the pose recovers identical positions and normals. Minimum tested face to vertex normal alignment across 230,352 triangles was 0.589. Back, vent, sleeve, clavicle, light seat, seat panel and type checks passed.

The captures use the contact replay over the first Schooling fence in floodlit Athens on sand. Performance with Selene, ticks 545–749 by 12. Follow is the regular camera without HUD. The second render uses a close lens attached behind the rider for inspection. Each panel is 720 × 405 with the bottom row trimmed. Playback at 10 fps represents simulation time. SwiftShader capture does not establish hardware speed.

The Performance jacket uses 1,440 triangles, up 480. The detailed one uses 4,928, up 896. No new material or texture is required. Look for the diagonal folds softening at the top of the arc. Their appearance at Follow distance is subtle. The upper sleeves still look tubular and the hem can intersect the seat. No fabric collision solver is present.

Over 18 matched poses per renderer, draw counts stayed fixed. The triangle counter rose by 480 on GL and 1,920 on GPU across the instrumented passes. In the original Follow captures, 230–463 pixels per frame differed by more than two levels in at least one channel. The close lens shows the folds much more clearly.
