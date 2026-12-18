# Grass within old hoofprints

The patches in horse1.mp4 around 6030–6033 and the low approach in horse2.mp4 around 40–42 motivated a closer check of the grass at takeoff. Neither clip resolves individual roots. The amount of exposed earth is an estimate.

Previously the worn patches in the floor colour could have full tufts growing over them. Each older hoofprint now stores the damage at its core when the floor texture is baked. Only affected square metres allocate a grid. Damaged crowns either disappear or turn into shorter straw-coloured stubble. The stable seed leaves unmarked roots and the next tuft unchanged. Live contacts still compress and release the remaining blades.

## Inspection

[WebGL2](../evidence/circuit/roots-342/ridegl.mp4) and [WebGPU](../evidence/circuit/roots-342/ridegpu.mp4) show 0.10.341 left and 0.10.342 right. Daylight Athens Schooling, Thalia, Performance Footwork view without HUD, contact replay ticks 576–708 by 12. The panels are 720 × 405 with the last row removed. The 10 fps sequences represent simulation time on SwiftShader. Look at the worn ground below the leading foot before the first fence. The change is small and most visible close to the ground.

Across 12 poses on each renderer, draw counts were unchanged and 108–438 fewer grass triangles were submitted per frame. Tick 612 changed 1,130 pixels on GL and 1,841 on GPU by more than three levels in at least one channel. No hardware frame-rate claim follows from these samples.

At the tested takeoff, active crowns changed from 3,877 to 3,807 on Performance and 13,879 to 13,648 on the detailed mesh. The Schooling wear tiles held 95,904 and 274,400 bytes of samples respectively, excluding object overhead. Untouched patch entries matched exactly and a round trip to four distant positions restored identical instance matrices. Type, turf, sward, divot and track wear tests passed. Check taller blades, colour under roofs and memory on longer courses.
