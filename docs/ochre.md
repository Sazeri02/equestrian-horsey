# How overlapping hoof marks change the sand · 0.10.315

[Compare .314 and .315 on WebGL 2](../evidence/circuit/ochre-315/sand.mp4) · [Watch the WebGPU run](../evidence/circuit/ochre-315/gpu.mp4)

Look just behind the heels before the red rails. Where several horses have pushed off in the same patch, a dark trail of overlapping marks used to turn nearly black in places. The altered surface still shows a worked line with softer edges. These are twelve samples in Follow with Thalia at the Athens Challenge, floodlit sand, Performance detail, ticks 676–841 at 15 tick intervals. Playback at 8 fps uses a reset camera for each pose. Both source videos show turf. Sand contrast is an artistic estimate.

The prior traffic pass now records the original green channel of each affected texel. A new depression can darken the ground towards 56% of that level. A lifted rim can brighten it towards 134%. The ratio applies to all channels together, using the same cut, slide and light direction as before. These limits apply inside this pass. The underlying churn, later exercise tracks, actual lighting, live deformations and spray remain independent.

## Checks and cost

* In a neutral Schooling fixture starting at 117 the darkest cut went from 36 to 66 at 12 texels per metre and 26 to 66 at 20. At 20, reversing the light changed 16,157 of 19,888 affected sand texels. The original grass fixture retained the same counts and extremes.
* On the Athens Challenge neutral field the old version left 872 samples below 66 and 95 above 157 at full density. The new version left zero outside that range. With varied starting colours the final calculation reproduced the version used in the films byte for byte on ten Challenge courses at both densities. A separate grass comparison matched .314 at all 20 settings.
* Type checking, divots, sand, track wear and harrow passed. The earlier implementation kept the arithmetic inside the inner loop. The final one isolates it in a small function. Timing two builds in the same Node process gave much larger differences than isolated runs. With one build per process in old, new, new, old order, the two old full-density runs gave 5.8–6.0 ms and the new ones 7.3–9.4 ms for the divot pass alone. Each result used two series of 32 samples after warm-up. The extra temporary storage at course preparation is one byte per texel, 1.56 or 4.32 MB. No new per-frame work or GPU texture is required.
* Inspect the new contrast under sun in Monaco and on darker sand. The marks still blur at riding distance. Test loading on physical devices before adding further ground layers.
