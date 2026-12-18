# Marcus in close-up · 0.10.310

Marcus Bell now has a faint beard shadow and individual darker follicles across his jaw, chin and upper lip. The variation thins across the cheeks and leaves the wet lip edge clear. It is a choice for this fictional rider. The source video does not resolve individual hairs. Pigment follows the facial expressions using the coordinate map already fitted to the brows.

[WebGL2](../evidence/circuit/stubble-310/gl.mp4) and [WebGPU](../evidence/circuit/stubble-310/gpu.mp4) show the same 11 poses in the night Schooling replay from 604 to 724 ticks, played at half speed. Watch the chin as the rider folds forward. Both are Cinematic captures on SwiftShader, using compact scenery for WebGL2 and full scenery for WebGPU. The jaw still needs a softer transition at the strap. Fine specks may disappear under the helmet peak or at a distance.

Run `npx tsx tests/expression.ts` to check the density and average tone of the jaw at both resolutions, the resting profile, the animated skin and the eye contact. This passed along with the peak test and TypeScript. In a direct texture comparison with the previous build, the other two riders had no changed red samples. The central jaw patch on Marcus averaged 227 out of 255 at both detail levels, down from about 253.
