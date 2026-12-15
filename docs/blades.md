# Curved grass blades · 0.10.145

![Straight leaves on the left and curved leaves on the right](../evidence/circuit/blades.jpg)

In the upper row at tick 731 look just in front of the shoe. The lower row is a low inspection camera over the printed turf at tick 748. Five of the fourteen blades in each full grass clump now bend at mid-height. The two sides of a leaf have slightly different lengths, normals and colours. Gaps between leaves still expose a rather soft ground texture.

The roots, hoof pressure and recovery times are unchanged. Each full fan now uses 24 triangles, up from 14. The simpler fan keeps six triangles. The WebGL 2 landing sample drew 13,958 fans and 1,402,991 total triangles in 173 calls. That adds 139,580 triangles with the same draw count. Hardware frame cost is still unmeasured.

## Checks

- The turf test checks every curved blade for a change in normal and a bend below the tip. It checks pressure and replay on both geometry levels, along with the original contact records.
- The WebGL 2 first print in tests/turf-view.mjs had identical image hashes when reached by riding from the start and by seeking. The landing views retained 31 contact records and 13 divots.
- The WebGPU leaves run of tests/grain-views.mjs drew nine views including Athens day and night at compact detail and Aachen by day with the full fan. Both renderers ran in software.
