# Tail shadows under the Athens banks · 0.10.314

The grey's tail rises and curls away from the croup at 5822.5–5824 and 5829.7–5830.7 seconds in the competition recording. In the short clip at 29–34 seconds the hair trails behind and to one side in Follow. Our secondary lighting joined a fixed point on the back to the moving tip. This gave a rigid projection even through a high flick.

The three secondary floodlights now share a curve sampled after the leg clearance pass. Eight points run along the inner lock, including the moving dock and the tip. Each is the centre of the triangle across the hair at that section. All three banks project the same spine-relative curve. The main shadow map, blur, mask size, opacity and radius are unchanged. The shape still uses one width and omits individual wisps.

[WebGPU on grass](../evidence/circuit/beam-314/grass.mp4) · [WebGL 2 on sand](../evidence/circuit/beam-314/sand.mp4)

Follow the landing and takeoff through 1B. Each movie shows the current view, then enlarged coverage from .313 and .314 at four times brightness. This is a small change in play. Both use Thalia in a guided clear Athens Challenge, Performance detail, ticks 676–841 at 15 tick intervals and 8 fps. The camera resets between samples. In the 256-square mask about 164 pixels per frame changed by more than one level on each surface. Total coverage changed by less than 2% in every frame.

## Checks

* Type checking, silk, and crosslight passed. In 36 poses per horse and mesh, peak distance from the moving dock-to-tip line ranged from 324 to 382 mm across the 12 combinations. The test verifies the sampled anchors, bend, tip and exact replay after a seek. The existing 700 projection rays still passed.
* The crosslight browser test on compact turf with WebGPU and compact sand with WebGL 2 compared the active mask with an empty mask. Both returned to the same shadow texture on revisiting 691 after 748 and 818. Other scene details can change between visits. The darkened pixel counts at 691 on grass were 17,211 and 17,625.
* Software rendering does not establish hardware performance. Inspect the 512-square mask in a low sideline view and check against white rails. The grass blades still receive different shading from the ground.
