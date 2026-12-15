# The view beyond the rail · 0.10.9

![Five views of the same moment, earlier build at left and current build at right](../evidence/circuit/park.jpg)

The comparison spans two builds. The left column uses 0.10.7. The right column uses 0.10.9. The [intermediate comparison](../evidence/circuit/atmosphere.jpg) isolates the sky, hills and footing work in 0.10.8. Each pair uses the same camera, horse, schooling course, simulation tick 748 and Performance graphics. The frames were captured in Chromium with software WebGL 2.

## What to look for

1. **Athens**. Compare the people in the centre of the roofed section with those near the ends. The sun direction and canopy edges now determine how much light reaches the spectators, chairs and steps. This uses the [press stand and light transitions in the competition footage](markopoulo.md#watching-the-films) as reference. Aachen and Dublin also use their own roof profiles.
2. **Rome**. The arch surrounds have a second stone course, keystones and moulded capitals. The panels behind the horse reflect the evening sky. The WebGL shader reflects the eye ray about the window normal and samples the same sky as the arena. It does not reflect other buildings or moving objects. The window interiors are painted approximations. WebGPU uses these without the sky reflection.
3. **Monaco**. The blocks have varying heights, balcony rails, planters, roof structures and awnings. The different sides of the arena now have independent building layouts.
4. **Monaco on sand**. Broad patches have less contrast. The fine grain, grooming passes, approach marks and individual hoofprints remain visible. Check this at a moving canter as well as at a halt.
5. **Rome at sunset**. Branching umbrella pines replace the geometric crowns along the arcade. Eight outdoor venues have individual planting layouts. The two indoor halls keep their sightlines clear. Leaf tips move with the simulation clock so they return to the same positions when scrubbing through a replay.

## Verification

Run `npm test` for the numerical suite. The park check covers the eight deterministic outdoor layouts, two halls, clearance from the riding area, wind restoration and the transition from sun to shade. Run `BASE=http://localhost:5173/ node tests/circuit.mjs` against Vite for the venue views. For the denser horse use `RICH=1 SITES=4,6,5` with that command.

The ten-venue survey captured 34 Performance views. The recorded horse joint transforms at tick 748 matched 0.10.8 in all 34. The five comparison pairs use cameras 98 in Athens, 5 in Rome, 99 and 0 in Monaco and 99 in Rome.

The [Cinematic captures from Rome, Monaco and Paris](../evidence/circuit/park-cinematic.jpg) use the 100-bone, 350,000-triangle horse. Ten views across these three sites checked the glass material and the presence of trees outside the open venues. Paris had no exterior trees. These checks ran on the final renderer.

The production build passed the numerical suite and all 35 file checks. A packaged Monaco run paused while the software renderer was also capturing the ten venues. The earlier test assumed the horse would be moving five seconds after the first keypress and timed out trying to pause an already paused game. The revised test waits for forward travel and checks the canter cue. Running separately from the venue survey, it reached 5.7 m/s and restored Vesper's replay after retirement and reload. The display interruption safeguard remains in place. Measure the first frame and check automatic pauses on slower devices.

## Open work

The visual target remains a high-end sports game. Repeated seating blocks, sparse retaining banks and simplified faces are still conspicuous. The foliage uses textured sprays with modelled trunks and branches. Inspect the silhouette and flicker at speed, verify the material differences on hardware WebGPU and measure frame times on gaming hardware. The software renderer cannot establish console-class performance.
