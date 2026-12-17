# The coat in flight · 0.10.260

[Trackside replay](../evidence/circuit/flight-260/take.mp4) · [Panel comparison](../evidence/circuit/flight-260/panel.mp4) · [Rear view](../evidence/circuit/flight-260/back.jpg) · [WebGPU view](../evidence/circuit/flight-260/track.png)

The side view at 5493.35–5494.35 seconds in horse1.mp4 shows a blue coat kicking up as the rider folds over a white and blue fence. It drops as the rider sits up around 5495 seconds. The rear view of the grey at 58–60.4 seconds in horse2.mp4 shows the coat staying close at the waist. The amplitude and timing here are artistic choices. Some real riders keep a shorter, snugger cut throughout.

The new motion precedes [the existing landing flutter](jacket-motion.md). Starting under the waistband, each strip turns around the previous row. The bend travels toward the vent, with a slight delay between the two halves. Speed, flight fraction and time to landing control the sweep. Two short arrays store the original coordinates of the previous row for this pose. There is no state between poses. Dressage and cross-country retain their existing cuts.

A trial rotating the whole hem about a single pivot made a sharp tip and overstretched the back. The selected version preserves the length down the split in the test pose. The cloth can still stretch sideways and the two panels lack collision against each other or the saddle. Review the hem thickness and possible intersections over a double.

## Checks

The panel comparison uses a fixed oblique lens in a neutral scene. The earlier cut from 0.10.243 appears on the left. The right shows 0.10.260. Both use the 205-joint bay at Athens Challenge 7 from ticks 6840 to 6980 at five-tick intervals, played at half speed. The arena clip covers ticks 6845 to 6965 at normal speed. Chromium used software graphics for both renderers. Clip speed is independent of live performance.

The dense check found no tested hem points inside the breeches across 5,807,360 samples in 2,080 poses. The largest local step in schooling measured 26.81 mm for the whole garment. The vent test checks the upper seam, free edge, front edge, length, crosswise stretch and reverse seeking. With BASE pointing at the development server, use the following commands.

```sh
node_modules/.bin/tsc
for t in vent habit seat-panel; do node_modules/.bin/tsx tests/$t.ts; done
DENSE=1 CLEAR=1 node tests/hem.mjs
SUNLIT=1 OUT=../sun node tests/ionic-ride.mjs
GPU=1 FULL=1 SUNLIT=1 AT=36,46,56,66,76,86 OUT=../gpu node tests/ionic-ride.mjs
```
