# Reins at the bit · 0.10.173

[Watch the connection](../evidence/circuit/keeper.mp4) · [Check both sides](../evidence/circuit/keeper.jpg)

The end of the old leather strap stopped flat against the bit. The new strap folds through the ring and doubles back under a keeper. Look for the two seams and brass stud in the detailed views. Both straps of the double bridle use the same fitting. Each end follows the changing first span of its own rein. There is no separate delay on a seek or a change of lead.

The stills show the old version, the new version, the opposite side in WebGPU and the simpler strap on Performance. The other rows use WebGL 2. The silent close-up follows the first Athens Schooling fence at ticks 550–745, every five ticks at 24 fps. The software renderer isolates the moving pair with the scenery hidden. The reference broadcast shows the release in profile around 1:23:25 in horse1.mp4. The fittings are original details inferred at a much closer distance.

## Verification and open work

* Run `npx --no-install tsx tests/keeper.ts` to check normal direction, wire clearance at the bend, and alignment of both sides through 300 changing directions forward and backward on each detail variant. One batch per strap adds 184 triangles on Performance or 1,752 in detail.
* The rein curve test covered 13,500 cases. The browser rein wave test checked 22 landings on each of three meshes with maximum endpoint error under 0.001 mm and largest frame step in leather length of 11.95 mm. These measurements describe the simulated rein, independent of the appearance of the folded end.
* The end is rigid over its short length. It does not slide around the ring. The underlying rein is still round in section, with no independent twist. Check for shaft overlap on extreme reins and add proper worn leather highlights.
