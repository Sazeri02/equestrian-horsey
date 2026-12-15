# Sand at release

[Inspect the forefeet landing and leaving the surface](../evidence/circuit/sand-release.mp4). The upper view shows 0.10.89. The lower view shows the same Athens approach with finer spray. The first forefoot lands at tick 716 and releases at 727. The second lands at 723 and releases at 745. The two cameras hold the same patch of ground from 725 to 785, sampling every second simulation tick. The film plays at one third speed.

The dark clusters used to read as stones. At the revised scale more small clumps break away, with a narrower range of colours around the local bed. The dampest footing retains larger aggregates. The finest particles lengthen slightly in the projected direction of travel. Both motion and tint are deterministic. The floor still deforms under the same loads.

## Reproduce

Run these commands in the newer checkout while both versions are served. The camera is a diagnostic lens in the live riding scene using a recorded schooling run and compact detail. The video uses WebGPU on SwiftShader.

```
BASE=http://127.0.0.1:5406/ OUT=../old node tests/sand-release.mjs
BASE=http://127.0.0.1:5407/ OUT=../new node tests/sand-release.mjs
BASE=http://127.0.0.1:5407/ node tests/sand-play.mjs
npx --no-install tsx tests/spray.ts
```

The dimension check samples 13,120 airborne fragments over ten simulated landings per venue, eight ticks after impact. Across ten venues the median longest diameter ranges from 5.08 to 5.40 mm, including the stretch for motion. The largest reaches 17.70 mm. These are dimensions of the enclosing shapes, measured from their scale factors. Actual grains are much smaller. The particle pool represents little clusters of footing.

The WebGL 2 replay test reached 177 simultaneous particles in compact detail and 289 in full detail, below the shared limit of 360. Both had 39 frames with no spray. Seeking and rebuilding contacts reproduced the same matrices and colours at each sampled tick. The water obstacle stayed clear of sand. Close-ups still show a polygonal toe, a very clean wall and individual points that can sparkle. Sustained frame times and the visual result on hardware remain unchecked.
