# Riding coats and numbered saddlecloths · 0.10.42

[Watch the Follow camera](../evidence/circuit/jacket-ride.mp4) from the approach through the first stride away. The old version is on the left and the new one on the right. These are matched centre crops of the Athens Challenge replay in Chromium software WebGL 2 with compact scenery. Each side shows 36 frames taken five simulation ticks apart. The 24 fps playback rate is independent of render speed. The comparison is silent.

[Inspect the saddlecloths](../evidence/circuit/saddlecloth.jpg) on Thalia in Athens, Mistral in Rome and Vesper in Geneva. These crops use the Footwork camera with full scenery. Each badge comes from the same pair record as the competition number.

## Visual choices

The moving side view in horse1.mp4 at 1:24:20 shows a plain dark jacket, pale breeches and a bordered dark saddlecloth with a small motif. The rear view in horse2.mp4 at 00:46–51 shows how the back and skirt read through the turn from shade. The ivory quilt, rider-coloured binding, light thread and oval number are original choices to keep the number legible against different coats. The bib stays on the cross-country vest.

A UV layout wraps the jacket seams around the back. The fitted body bends at the waist, upper spine and shoulders. The split skirt continues to move over the thighs. The vest carries the number on its surface, eliminating the separate plane. Each side of the pad uses a mirrored cut with forward reading text. The leather flap follows the same curved sections. The first trial used the old flap and lost part of its edge inside the pad.

## Reproduction and limits

* Run npm test for the mesh checks in tests/habit.ts. Across both detail levels the probe tested 125,216 triangle instances, including 13 synthetic bend poses per coat and vest. All UV windings were positive. The lowest dot product between face and first vertex normal was 0.589. This checks local orientation and recovery to the bind pose.
* With Vite on localhost port 5330, run COATBACK=1 node tests/flight-ride.mjs and LENS=landing node tests/contact-views.mjs with separate OUT directories. Use BASE=http://localhost:5330/ with node tests/hem.mjs and node tests/settle.mjs --opening. The hem check found zero sampled thigh entries in 424 poses across schooling, dressage, cross-country and jumping. The opening check revisits flight and landing poses in reverse order.

The saddlecloth still follows a rigid saddle frame and has a thin outer edge. The thigh, quilt and tack need contact shadows and more convincing compression. The seat can appear split in Follow. Inspect the hem and vest from oblique angles on native hardware. These probes do not establish absence of intersections through an entire round.
