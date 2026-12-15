# Athens results board · 0.10.161

![Athens timing end in day and night conditions](../evidence/circuit/matrix.jpg)

The live competition at 1:23:09–1:23:11 in horse1.mp4 shows a high dark matrix on a blue base. The approach at 00:55.4–00:58.4 in horse2.mp4 keeps a similar shape in view behind the combination. The in-game screen uses original typography and the current ride data. The 16.45 m width is unchanged. The lit area is now 8.01 m high, up from 5.61 m. These are game dimensions estimated by eye.

The top row shows WebGL 2 before and after. The lower row shows a wider view and floodlights in WebGPU. These are inspection cameras in the running scene. They use the schooling trace with elapsed seconds. The competition HUD supplies a minutes and seconds clock during play.

* The panel reports the next effort, time, faults, time allowed and course length. A championship result switches from faults to place. The check in tests/lamps.mjs verifies those labels, exact canvas pixels after a rewind, and no texture upload on a repeated value.
* TypeScript and tests/cabinet.ts passed. The new panel keeps the deep recess at the centre and the test checks depth separation to 200 m.
* Reviewed daylight and floodlight captures from Chromium software WebGL 2 and WebGPU. The other venues and dressage retain the smaller board. There is no change to scoring.

The small print disappears from across the arena. Check lamp shimmer, flag overlap and texture upload cost on physical hardware. The display is 640 × 312 pixels, previously 640 × 218. The visible cabinet does not add a new full-field shadow. All seven visual reviews remain open.
