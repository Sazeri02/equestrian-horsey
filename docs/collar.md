# Eyes under the visor · 0.10.144

![WebGL inspection crops with the previous build above](../evidence/circuit/lids.jpg)

The upper lid casts a soft shadow over both the white and iris. The opening narrows toward the corners and a small reflection follows the moist lower margin. Irregular radial colouring and a lighter ring around the pupil follow each eye as the rider changes focus. The face remains stylized, with very smooth cheeks and a fairly still mouth.

![The neck and collar in WebGPU before on the left and after on the right](../evidence/circuit/collar.jpg)

The close camera in WebGPU revealed angular bands where the neck enters the stock. The full mesh now has 72 points around each of 37 rings. The compact mesh keeps 22 points per ring. The left image is the 0.10.141 WebGPU study and the right is the new build, both at tick 748. Slight facets still show under the jaw. Software rendering cannot establish sustained frame times.

## Replay checks

The visor test measured open heights of 8.17–8.66 mm at rest and 7.04–7.20 mm in the fold across the three riders. The closed gap was 0.38 mm. In the moving jaw test the full mesh had 453 sampled intersections with a median normal difference of 0.105° and a maximum of 2.09°. The previous full mesh peaked at 3.36° or less. The compact maximum remained 5.36°.

The moving expression test sampled 2,328 frames over four traces at both detail settings. Rechecking selected frames in reverse order produced zero drift in the measured expressions, head transforms and two neck vertices. The complete 0.10.140 suite passed before the follow-up graphics changes. Targeted checks for this build include TypeScript, visor, expression, gaze, moving jaw, replayed expressions and software captures in WebGL 2 and WebGPU.

The separate historical tests/landings.mjs --check still fails. In this build 48 of 100 peaks exceeded its limit of 75 mm below the dock and eight peaked at tick 12. Peak tip travel in one tick was 57.824 mm. I left the thresholds in place. See [tail motion](tail-flow.md) for the high flick observed in the competition and the dedicated recovery checks.
