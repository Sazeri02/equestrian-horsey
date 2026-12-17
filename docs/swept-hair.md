# Helmet to collar · 0.10.254

The previous locks ended above the nape, leaving a flat brown patch and a sharp corner at the neck. Both sides of the head now carry strands from under the helmet over the ear and into the coil. The UVs follow the curve. Positions, texture phase and lighting normals meet at the rear centre.

![Earlier profile above, revised profile below](../evidence/circuit/nape-254/compare.jpg)

[WebGL camera sweep](../evidence/circuit/nape-254/hair.mp4) follows the moving head from ticks 875 to 919 in steps of four. The 12 frames play at half speed. The camera moves around the rider for inspection. The [three WebGPU Performance angles](../evidence/circuit/nape-254/lite.jpg) hold tick 910. These are diagnostic views with software rendering.

The new surface shares the bun material and texture and adds one mesh draw per visible pass. It has 7,696 triangles in detail and 1,344 in Performance. The old individual tubes and dark backing are gone. The hairline is still a solid edge, the highlights are broad and there is no loose hair motion.

## Checks

- The visor test covers three riders at both detail levels. It checks the seam as well as triangle area and orientation.
- The stock motion test now measures both the coil and swept hair against the collar plane. Across 30,969 poses around 216 jumps in ten Challenge rounds, the minimum clearance was 1.86 mm. All ten rides finished clear.
- The plane test does not measure intersections with individual folds. Repeat the sweep on physical hardware and inspect in the normal chase view under floodlights.
