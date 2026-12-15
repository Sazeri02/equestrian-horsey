# Forelegs in flight · 0.10.28

[Watch the half-speed comparison](../evidence/circuit/flight-fold.mp4) · [Watch the course cameras](../evidence/circuit/flight-ride.mp4)

The left horse in the comparison uses 0.10.27. The right uses 0.10.28. Both are the same Athens Challenge replay from the side and the opposite front quarter. Watch the gap above the hoof as the withers start to come down. The neutral background isolates the limbs. The second film shows the Athens grass and Rome sand replays at their original timing. Both films are silent, sampled every fifth 120 Hz simulation tick on software WebGL 2. Their playback rate says nothing about frame time on hardware.

## What changed

In the competition upload, horse1.mp4 at 1:19:58.45–1:19:59.65, the bay folds up on the way in. The knees stay forward as the neck drops and the hind pair sweep up. The wings obscure parts of the action. The rear angle in horse2.mp4 at 0:13.1–0:14.9 shows how quickly the rider returns upright as the pair turn away. These clips informed the timing and silhouette. All dimensions below come from the game.

In the old ride, the forearm and cannon almost doubled back on one another. The new inverse kinematics let the shoulder blade slide up the rib cage as the hoof comes in. The distance from the elbow to the fetlock determines how much bend to move from the knee to the shoulder. The leading knee rides slightly higher. The correction fades out before landing, with no change to the four collision targets or replay files.

## What the measurements cover

The same commands cleared 216 fences over the ten Challenge courses with one mount per course, alternating leads and surfaces. The angle between consecutive segments is zero for a straight limb. The measurements cover 18–72% of flight except for the last row, which covers 32–52%.

| Measure | 0.10.27 | 0.10.28 |
| --- | ---: | ---: |
| Largest bend at the knee | 167.3° | 152.2° |
| Largest bend at the elbow | 152.5° | 156.9° |
| Smallest elbow to fetlock distance | 12.8 cm | 21.7 cm |
| Peak knee speed relative to the horse’s origin | 10.08 m/s | 10.08 m/s |
| Ticks with knee centres within 5 mm in side projection | 4,419 of 4,774 | 260 of 4,774 |

The elbow takes more of the bend. In an early attempt without shoulder lift it reached 170° on the Athens replay. The final version brings that pose down to 154°. The shoe centre agrees with the simulation and segment length errors stay below a micrometre. The 208-tick replay check found identical forefoot and fetlock positions through the whole sequence.

The separate skin survey measures edge lengths outside 50–150% of rest length. Across 44 poses the Cinematic total fell slightly from 172,033 to 172,000, while the elbow region rose from 32,857 to 32,861. These counts include repeated edges across poses. They do not establish skin clearance or anatomical accuracy. Look again at the crowded underside of the chest and the fast final extension before first support. The two views also show how much the tail response and rider’s recovery can vary from the filmed jump.

To repeat, start Vite on port 5330 and run `node tests/forelegs.mjs`. The checks run on the shared limb chains. Use `node tests/strain.mjs` and repeat with `LANDING=1` for all three meshes. Run `node tests/flight-film.mjs` for the isolated Cinematic views, or set `MEASURE=1` to print joint positions. Run `node tests/flight-ride.mjs` for the in-game cameras. Set `OUT` to separate the frame directories.

The 308 landing samples in each of the three meshes matched 0.10.27 exactly, including the lead change and the first loaded hoof. The Cinematic and Balanced replay check also found identical primary bone and shoe transforms. On this machine the requested WebGPU adapter reported a lost device during the initial surface check. The browser selected WebGL 2. Native WebGPU and hardware performance still need review.
