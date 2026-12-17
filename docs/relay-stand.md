# Tracking the stands · 0.10.266

[Compact screen at the feed cadence](../evidence/circuit/stand-266/chase.mp4) · [Previous and current WebGPU feeds](../evidence/circuit/stand-266/arena.mp4)

In horse1.mp4 at 5529.55–5538.55 and 5554.55–5556.55 seconds the rider stays near the centre while the seats and the aisle sweep past behind her. The turn in horse2.mp4 at 61.4–64.4 shows how much the white rails, blue panels and changes of seating section contribute to that motion.

On the Athens arena screen the audience now moves with the ground speed of the horse. The camera still follows from the side. Seated groups, gaps, handrails, caps and shaded rows are painted once per arena and repeat over 24 m. This is an approximation of the perimeter. The spectators do not move individually and the camera does not show the real fence being jumped. The ground still lacks texture.

Travel is the sum of the signed projections of each simulation step onto the horse's forward direction. Replaying a saved ride reconstructs this distance. A checkpoint also keeps the previous increment for interpolation, even when the player seeks to that exact tick. No saved data or physics changed.

The compact clip covers ticks 710–890 every ten ticks of the balanced schooling replay. The WebGPU sequence shows the old view on the left and the updated view on the right from ticks 470–820 at 50-tick intervals slowed to three samples a second. The newer render also uses the recorded pose revision and gaze. Both clips use SwiftShader and direct board readback.

The distance test covers a 946.996 m clear round with 18,320 ticks. Fourteen replay seeks reproduced the accumulated distances exactly, including the checkpoint at tick 240. Intermediate samples also matched. Type checking, landing posture, replay history and the compact WebGL2 board suite passed, including interrupted refreshes and night mode.
