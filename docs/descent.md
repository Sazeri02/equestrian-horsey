# The last 107 milliseconds · 0.10.45

[See both hind shoes at one tenth speed](../evidence/circuit/descent.mp4). Revision 16 is on the left and 17 on the right. The change is subtle. Follow the dark hoof as it swings behind the white sock. The 21 frames use consecutive Athens Challenge ticks from 810 to 830, enlarged from the actual Trackside camera with the Cinematic horse and compact scenery. This is a silent software WebGL 2 render at 12 frames per second.

The moving bay in horse1.mp4 around 1:19:59–1:20:00 carries the hind pair back, then forward under the quarters. The grey in horse2.mp4 around 00:46–49 shows how the tail can conceal this motion in pursuit. The footage guides the shape of the motion. It cannot measure a change at a single 120 Hz tick.

## Recovery

The previous correction gave the airborne shoe 81 milliseconds to reverse direction. On the outside hind the hock changed velocity most abruptly around 92% of flight. An initial polynomial spread the movement across 107 milliseconds. It reduced the largest second difference in the first three venues to 9.16 mm. Extending it to 134 milliseconds raised light rail contacts from 18 to 27 and increased the peak in Athens.

The chosen curve uses two consecutive parabolas with equal and opposite acceleration. They meet at 1/√2 of the time remaining fraction with equal velocity. The added displacement and its derivative are zero on entry. At fore contact the added displacement vanishes and the derivative matches the start of recovery. Acceleration still changes at the join. The solver uses the actual shoe coordinate for rail tests and inverse kinematics. Earlier replays preserve their trajectories.

## Checks and limits

* Run node tests/hock-motion.mjs with Vite at port 5330. Across ten guided Challenge runs and both hind legs, the final 16% of flight yielded 7,576 samples per version. At 120 Hz the maximum magnitude of the local hock second difference fell from 10.407 to 7.975 mm, with root mean square falling from 3.736 to 3.296 mm. Both measures improved in every venue. These samples end before fore contact and cover no ground recovery ticks.
* Between 26% and 94% of flight, both versions still had 194 short hip to hock spans and 139 hocks at or above hip height in 32,274 leg samples. The short fold on difficult approaches and overlap with the tail remain visible.
* Run tests/hock.ts with tsx. Against revision 16 the 30 guided rides changed only airborne hind shoe X on 7,525 of 526,095 ticks. All 648 efforts had a single forward crossing per hind shoe. The 18 light rail contacts matched by ride, tick, fence, limb and plane. Penalty outcomes matched individually at 111 schooling timings. Other rider inputs may produce different rail contacts.
* Six archived revision 16 digests protect playback. The offline replay passed the seek, approach, landing and phone checks. The extension lesson rechecks the four takeoff revisions and both models. The WebGPU startup attempt lost the device and fell back to WebGL 2. Performance on a native GPU remains unverified.

To regenerate the sequence set RETURN=1 and OUT to an empty folder when running node tests/flight-ride.mjs.
