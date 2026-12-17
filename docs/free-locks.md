# Free ends of the tail · 0.10.245

[Watch the side camera](../evidence/circuit/locks-245/ride.mp4) or [study the isolated horse](../evidence/circuit/locks-245/fan.mp4). In the first clip, 0.10.244 is on the left. In the second, the previous version is above the new one. Both sample the same clear Athens Challenge over the oxer with a 205-joint bay, at five ticks per frame shown at half speed. The isolated view follows the midpoint between the dock and the first long tip.

The dark tail in horse1.mp4 at 5396.7–5399.2 seconds separates as it swings above the hindquarters twice, closing again before the next effort. The chase view of the grey in horse2.mp4 around 52–55 seconds shows how much of the tail moves together at its base. The game now keeps the shaft of hair together while smaller locks move more independently towards the ends. A travelling impulse lifts the tips by different amounts after touchdown. A second set of texture coordinates uses the existing mane mask to soften the edges of the outer hairs. The same two draws, vertex counts and contact constraints are retained.

In the fixed canter pose in tests/silk.ts, the middle 80% of the strands at 86% length measured 175 mm across on the detailed horse at 150 ms after landing. The new spread is 200 mm at that point, falling to 138 mm after half a second. On the compact horse this changed from 188 mm to 207 mm, settling to 166 mm. These engineering checks describe the animation and have no physical calibration from the broadcast.

* TypeScript, tests/mane.ts and tests/silk.ts passed, including the anchor, length, mask coordinates, replay and six coat checks.
* tests/tail-room.mjs sampled 526 poses per mesh. The narrowest measured clearance from the hind leg envelopes was 12 mm. No sampled hair vertex entered the test volume of a hoof.
* tests/landing-tail.mjs followed all 216 landings across ten clean Challenge rounds. Across 25,970 sampled poses the largest single-tick displacement at any lock tip was 108.1 mm.
* The Trackside comparison uses 16 WebGL 2 frames from tests/ionic-ride.mjs, SUNLIT=1, compact scenery, offsets 81 to 156 at intervals of five. Six more samples used GPU=1 FULL=1 AT=96,111,121,126,131,156, including [the extended tail](../evidence/circuit/locks-245/track.png).

The locks still show pointed ends and some angular turns close up. These offline Chromium software captures provide no native GPU timing. Review the transparent layer against bright rails and the physical display in motion.
