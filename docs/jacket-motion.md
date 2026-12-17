# The coat through landing · 0.10.243

[Compare the old and new jacket](../evidence/circuit/jacket-243/jacket.mp4) in a neutral rig view. The right side shows the revision. Replay ticks 6840 through 6980 at Athens Challenge fence 7, sampled every five ticks and played at half speed. [Watch Trackside at normal speed](../evidence/circuit/jacket-243/take.mp4) with WebGL 2, compact scenery and the Cinematic pair. The change is subtle at this distance.

At 5387.75–5389.75 seconds of horse1.mp4 the red jacket briefly lifts clear of the back of the saddle and falls back as the rider straightens. In horse2.mp4 at 52.4–55.4 seconds the blue coat stays close to the waist from behind. These are visual references for movement. Timing and amplitude are artistic choices.

The jumping coat has a travelling wave timed from the existing landing event. It peaks at the two free ends around 86 and 110 milliseconds after landing, then moves again more gently as the seat returns. Speed limits the lift. The waist stays attached to the lumbar joint and the existing leg clearance step runs after the lift. Scrubbing in reverse reconstructs the pose directly. No extra simulation buffers or draw calls are needed.

* TypeScript, vent, habit and seat-panel checks passed. The vent test exercises stillness, reverse seeking, the two peaks, step size, waist and front edge movement, overlap, dressage and cross-country.
* DENSE=1 CLEAR=1 node tests/hem.mjs found no points inside the breeches in 5,807,360 samples across 2,080 poses and two detail settings. The largest local step was 26.81 mm in the schooling trace. This measures the complete moving garment.
* SUNLIT=1 node tests/ionic-ride.mjs captured 25 Trackside samples. With GPU=1 FULL=1 AT=96,111,121,126,131,156 the same check captured six WebGPU poses including [the lift](../evidence/circuit/jacket-243/track.png). Both used Chromium software graphics. Playback uses offline frames and gives no measure of sustained hardware frame rate.

[The back view](../evidence/circuit/jacket-243/rear.jpg) shows the overlapping vent. The jacket is still a single surface with little visible lining or edge thickness. The checks cover cloth against thighs, leaving contact with the saddle and between cloth panels for further work. The straight rear diagnostic camera passes through tail hair in some earlier poses. Use an offset lens on the next pass.
