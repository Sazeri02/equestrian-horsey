# White arches at Athens

In the long competition upload at 1h23m55.5s the rider leaves the shade for the water. The low camera at 1h23m58s shows a green sill, overlapping white arches at different heights, a diagonal red brace and red rails with short white markings. The horse approaches between the wings and lands beyond the far arch as the camera pans right.

[Compare the riding and trackside cameras on WebGL 2 and WebGPU](../evidence/circuit/span.jpg). Each row follows Challenge fence 7, from the same zero-fault guided replay on grass. From left to right the images cover approach, final stride, flight and descent. The first row uses compact scenery on WebGL 2, the second WebGPU. Both use the Cinematic pair on SwiftShader. The new design uses an existing spread in each course, so fence numbers and the line from the water differ from the broadcast.

The taller arch carries a cross pin for the red brace. Both returns face the landing end. The smaller arches extend across the feet, so the wing stays open in Follow. The paint, brackets, bevelled edges and base travel with the static obstacle. Neither falling rail shares that geometry. No changes to jump timing, rail height, collisions or scoring.

* Find this oxer at Masters 15, gp0m 6, Challenge 7 and courses a–e at 10, 9, 8, 7 and 6 respectively. It appears at most once per Athens course.
* Run `npx tsx tests/wings.ts` for 1,740 wing meshes across 17 designs and both levels of detail. Check the landing-side extension and the inside edge of the new wings against the rail span.
* Run `node tests/wing-rails.mjs` with BASE pointing at the development server. All 60 assemblies held still through 88 independent drops and reverse seeks.

The paint is clean and uniform. Small fixings still disappear at riding distance. The tail stays quite narrow in profile, and some crowd sections repeat. Review the same jump in motion on hardware.
