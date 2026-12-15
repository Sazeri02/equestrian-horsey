# Skin over the last ribs · 0.10.36

[Compare one landing at 24 fps](../evidence/circuit/flank.mp4)

The upper image is the previous build. The lower image uses the revised skin. Watch just behind the saddle pad and above the stifle as the forefeet land. These are 28 frames from Athens Challenge ticks 815–950, shown at simulation speed. The clip uses the Footwork camera, a Cinematic bay and compact scenery on software WebGL 2. It is silent. The render time per frame exceeds the playback interval on this machine.

## What changed

With the outer hairs hidden, the angled line behind the saddle pad remained. Disabling screen-space contact shading hid the mark. A depth readback showed the moving skin itself stepped inwards. Holding the local muscle corrections at rest removed the line with the shadows still active.

The mesh accepts four joint influences per vertex. Two neighbouring vertices can have almost identical leg weights but different numbers of remaining slots for muscle corrections. At that boundary a large fraction of the breathing movement could disappear over a single edge. The new binding ranks corrections before reducing a driver's weight, softens the competition for the last slot and scales the available motion gradually near the cutoff. This work runs when creating the Cinematic model. The final version keeps the thigh drivers. An earlier trial that considered only the spine left two joints unweighted and was discarded.

## Measurements

The regression test sweeps 64 phases of breathing and rib motion with the main joints held at identity. It compares the displacement vectors at the ends of 14,183 edges across 4,888 vertices. The two sides have different phases and amplitudes. Each edge can be counted once per phase.

| Measure | Previous | Current |
| --- | ---: | ---: |
| Largest difference, negative Z | 4.30 mm | 1.50 mm |
| Largest difference, positive Z | 10.77 mm | 6.60 mm |
| Differences over 4 mm, both sides | 8,589 | 648 |
| Peak motion, negative Z | 7.09 mm | 4.17 mm |
| Peak motion, positive Z | 18.99 mm | 13.69 mm |

Some of the improvement comes from lower peak motion. This is a controlled stress test. It does not measure the complete set of jumping poses, nor does it establish anatomically correct displacement. Inspect both sides across gaits in motion. The remaining asymmetry and the effects of changes to the distribution of thigh motion need particular review. The rig audit still finds 205 weighted joints. Contact shading and simulation timing are unchanged.

Run the following from the project root with Vite on port 5330 for the replay capture.

```sh
npx --no-install tsx tests/flank.ts
npx --no-install tsx tests/rig-surface.ts
FLANK=1 OUT=../landing node tests/flight-ride.mjs
```
