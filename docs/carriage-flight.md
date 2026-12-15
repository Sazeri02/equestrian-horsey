# The tail on landing · 0.10.32

[Watch Athens on grass and Rome on sand](../evidence/circuit/tail-ride.mp4)

The left side shows 0.10.31 and the right shows 0.10.32. The replay begins in midair. The side camera follows the bay to the ground in Athens. The following camera looks along the line to the next element in Rome. Look at how the tip rises as the forelegs take weight, how the hair sweeps to the side and when it starts to trail behind the horse again. The silent film pairs 30 frames from each run at 24 samples per second. Software WebGL 2 uses reduced scenery and does not establish interactive performance.

## Timing

In horse1.mp4 at 1:19:59.31–1:20:00.12 the tail of the bay goes from trailing behind the croup to pointing sharply above it. The free ends continue upwards while the forefeet meet the ground. The tail falls again on the next beat. In the earlier passage at 0:10:01.48–0:10:02.80 another horse carries the tail lower over the fence and the landing is partly hidden by the screen. In horse2.mp4 at 0:13.1–0:14.9 the rear view shows the sideways movement clearly. These are qualitative observations. All distances below come from the simulation.

Our old tip stayed below the dock even at peak lift on the third Athens Challenge fence. A wave now travels along seven guides at slightly different rates. Flight duration sets the strength, with a different response for each mount. The fine outer locks lag behind the centre. The extra motion fades before the next takeoff in a one-stride combination. During the Athens landing the central tip now peaks about 29 cm above the dock, up from 48 cm below. It still rises less steeply than the bay in the clearest side view.

## Checks

The shortest gaps between landing and the next takeoff were about 0.48 s. An early version still snapped the outer locks at takeoff. The previous recovery clock had been replaced by the next flight clock while the sideways swing was underway. The horse now gathers the remaining swing as the next aid comes in.

All ten Challenge rounds finished clear. Across 216 jumps and 25,970 sampled poses, the largest consecutive movement of any tip at a sampled combination takeoff dropped from 150 mm in the first attempt to 18.4 mm. Peak height of the central tip across fences ranged from 5 cm below the dock to 72 cm above it, 108–142 ms after first support. The largest step elsewhere was 129 mm during the downswing about a third of a second after landing in Rome. Fast changes of direction at the end of the flick still warrant attention. These are displacements in the travelling frame over a single 120 Hz interval.

A separate check follows five replay excerpts on both detail settings. Across 2,012 samples, the smallest measured cross section was 113 mm and the largest consecutive tip displacement was 65 mm. Selected backward seeks reproduced the entire position buffer exactly. The locks can still look spiky in the rear camera. Hair contact with the hind legs and the rider’s quick return upright need more work.

With Vite on port 5330, run the following commands from the game directory.

```sh
node tests/landing-tail.mjs
BASE=http://localhost:5330/ VERSION=landing node tests/hair.mjs --check
TAIL=1 OUT=../landing node tests/flight-ride.mjs
```

The cross-section test tracks the centre of each lock. The ten-course test checks every end near landing, plus takeoff when the next jump comes within the same sample window. It omits mid-flight and gaps between fences. In the film, use camera 3 for Athens and camera 0 for Rome.
