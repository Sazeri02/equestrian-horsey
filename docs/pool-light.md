# Light in the open water jump

The long competition at 1:31:11–13 shows a blue pool between palms as a bay jumps from shade into sun. In the short clip at 0:36–39 the white edges remain clear even when the horse blocks the middle of the jump. The liner in the game now reads blue and carries a low contrast pattern of bent light. The white takeoff and landing strips stay still.

A shared 128² field estimates how sloping waves concentrate sunlight on a shallow floor. Each pool moves its sampling points with wind and the local wave slope, including the rings after a strike. The existing normal and colour changes still follow the moving mesh. No extra render pass. This is a repeating approximation. It lacks scene reflections and the light pattern should weaken under overcast skies. Cross-country water keeps its own treatment.

- [Athens Challenge, fence 3](../evidence/circuit/pool-257/jump.mp4) follows the Cinematic bay through a clean jump at 10 samples per second with reduced scenery.
- [Controlled strikes](../evidence/circuit/pool-257/strike.mp4) at 20 samples per second isolate the surface in Performance mode. Compare tick 42 [before](../evidence/circuit/pool-257/before.jpg), [WebGL2](../evidence/circuit/pool-257/gl.jpg) and [WebGPU](../evidence/circuit/pool-257/gpu.jpg). The droplets still look like small solid pebbles here.

Type checking, 108 pool cases, planting and perimeter checks passed. Chromium software rendering repeated tick 42 on both paths and reproduced the mesh heights. These are fixed simulation samples. Hardware frame pacing remains unmeasured.
