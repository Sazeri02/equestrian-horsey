# Thalia under the floodlights

In horse1.mp4 at 1:35:05–08 the bright reflections along the bridle and neck sit over very dark chestnut-brown hair. At 1:35:23–29 those accents move across the shoulder through the turn. In horse2.mp4 at 0:20–23 the outline of the quarters remains readable as the rider changes direction. The earlier night coat looked copper across the entire flank.

[Watch the matched Trackside jump](../evidence/circuit/sable-286/sable.mp4) with 0.10.285 on the left and 0.10.286 on the right. WebGL 2 Cinematic horse, compact scenery, Athens Challenge 1B, grass. The 12 replay samples span ticks 676–841 every 15 ticks, encoded at 8 fps. [Compare WebGPU Performance views](../evidence/circuit/sable-286/gpu.jpg) from Follow at 691 and Trackside at 748.

The new pigment is baked on the individual horse at setup. It retains warmth around the shoulder blade, hip and neck arch. Lower roughness and more neutral sheen let the highlights move across that darker base. Only Thalia at night in Athens jumping rounds receives this adjustment. The muscle masks are hand-shaped in rest space. This treatment still needs checking against other light sources and display profiles.

- The colour regression covers both meshes. All 459 pale samples retained their RGB values and all 2,344 sampled barrel vertices passed the pigment bounds.
- In the paired PNG renders, 137,664 pixel samples had at least 17 more red levels than green before the change and lost at least 7 red levels. Their channel medians went from (91,60,44) to (63,52,39). This measures the affected warm pixels, not the whole horse.
- Draw counts matched in all 12 WebGL 2 views. These software renders establish appearance at fixed poses. Hardware pacing and physical display tests remain open.
