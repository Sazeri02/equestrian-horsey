# Following the mouth on descent · 0.10.233

[Watch at half speed](../evidence/circuit/reach-233/compare.mp4) or inspect the landing [before](../evidence/circuit/reach-233/before.jpg) and [after](../evidence/circuit/reach-233/after.jpg). The left view shows 0.10.232. Watch the elbow on the right open as the front legs extend and close again as Selene lifts her neck.

I reviewed the grey in horse1.mp4 at 1:27:15.1–1:27:17.4 and 1:27:46.5–1:27:48.5, then the bay at 1:28:40.4–1:28:42.1. The rider's hands follow the crest down as the shoulders rise away from it. The elbows bend again on the first stride out. In the following view of horse2.mp4 at 0:58.4–1:00.5 the rider comes back up quickly. The rear view helps with the timing of the torso but hides the hands. The angles below come from the game.

The rider previously had to keep the elbows bent even as the rein hand target dropped. Over a stadium rail, the reach limit now eases out over the last 295 ms and returns by 196 ms after the landing marker. The amount depends on speed and time airborne through the rider's existing inclination. The arms still use the same lengths, shoulder sockets and two-link inverse kinematics. The change leaves open water, cross-country and dressage alone.

## Checks

The first trial gave the rider more reach but increased the peak change in hand velocity. Most of the increase occurred on the last partial flight interval. The saddle and the withers both change speed there. I fitted short fore-aft and vertical hand offsets to the measured grip paths. They reduce the change in velocity across the join. The display clock interpolates the final interval even when very little flight time remains. Each hand target still goes through the existing reach limit before the elbow solve. The offsets use the simulation clock and the current pose, so seeking needs no prior hand position.

Run two Vite servers for the old and new sources and collect both reports from the new test directory. Set the ports to match your servers.

```sh
BASE=http://localhost:5556/ OUT=../old.json node tests/arrival-balance.mjs
BASE=http://localhost:5559/ OUT=../new.json node tests/arrival-balance.mjs
node tests/compare-release-arm.mjs ../old.json ../new.json
BASE=http://localhost:5559/ node tests/rein-wave.mjs
npx --no-install tsx tests/receive.ts
```

The Cinematic comparison covers four landings per venue with 96 ticks per landing. The 3,840 pairs match on the simulation and foot, shoe and seat hashes as well as head position and lean. Each run checks five out-of-order samples per landing. The velocity measurements are relative to the moving horse. Acceleration uses the second difference of hand position at 120 Hz. The same jumps informed the hand offsets, so these numbers describe the fit on those jumps. The schooling and stadium trace checks exercise separate rides.

| Measure across both arms | 0.10.232 | 0.10.233 |
| --- | ---: | ---: |
| Median elbow angle at landing | 120.14° | 135.93° |
| Largest elbow angle in the comparison window | 130.04° | 140.01° |
| Largest elbow change in a tick | 3.74° | 3.88° |
| Largest hand travel in a tick | 37.07 mm | 39.38 mm |
| Peak hand acceleration | 300.88 m/s² | 113.30 m/s² |
| Root mean square hand acceleration | 42.07 m/s² | 31.14 m/s² |

The median hand position change at landing was 36.83 mm. The smoother transition still allows larger single steps. Check the hands again in steep landings and combinations. Neither the angle nor the acceleration establishes a real rider's joint load. The rein endpoints stayed within a micrometre of their targets. Actual leather tension remains an approximation.

The silent clip shows ticks 985–1100 of Aegean lines, sampled every five ticks at 120 Hz and played at 12 fps. It uses crops of software WebGL 2 gameplay frames from the Grandstand view. For the new version I re-rendered the three samples around contact after the wrist correction. The other samples fall outside its time window. Live performance on native hardware still needs testing.

I checked the same three samples on software WebGPU. [Inspect the landing frame](../evidence/circuit/reach-233/webgpu.jpg) alongside the WebGL 2 capture. The separate rein check covered 22 landings at each of three detail levels. It includes reverse seeks and measures the actual strap mesh.
