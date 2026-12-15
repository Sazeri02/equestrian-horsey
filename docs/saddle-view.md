# Over the ears · 0.10.171

[Ride the first fence and a right turn](../evidence/circuit/saddle-view.mp4) · [Compare the cameras](../evidence/circuit/saddle-view.jpg)

The rider straightens after the fence and looks into the bend before the horse changes direction. Watch the distance between the ears and the next fence. The view takes a fraction of the rider’s forward fold, rise and sideways movement. Steering and the direction of the rider’s head guide the view into the next turn. The horizon stays level and the vertical field of view stays at 68°. Reduced motion keeps the previous camera path.

The real rider in horse1.mp4 at 1:23:28.2–1:23:33.2 opens up on landing and settles back into the saddle. In horse2.mp4 at 1:04.4–1:07.9 the horse enters the shade and bends left with the next fence coming into view. Both show the rider from outside. The amount of motion felt in the saddle is an interpretation.

## Checks and limits

* The top row shows the previous view. Below it are WebGL 2 and WebGPU with the new camera. The views use the same ticks 630, 678 and 1848 from Athens Schooling.
* The silent WebGL 2 film samples at 15 fps from ticks 546–794 and 1696–2032 with a cut between them. Both captures use the game renderer, Cinematic horse and simplified scenery without the interface. Software rendering took longer than the playback time.
* Across 175,408 simulation steps in ten guided Challenge rounds, the largest steering and gaze offset was 0.808 m at 11.74 m ahead, about 3.94°. This offset changed by at most 16.35 mm per simulation step and matched exactly at 792 backward seeks. Run `npx --no-install tsx tests/saddle-view.ts` to repeat. The test covers aiming and the translation bounds. It does not measure comfort or total angular velocity as the horse turns.
* The player’s body is hidden for this view. The crest and ears still need work close to the lens. Check the perceived motion on a native display at speed and on portrait screens before tuning it further.
