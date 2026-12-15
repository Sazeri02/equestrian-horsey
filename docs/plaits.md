# Plaits in the jumping ring · 0.10.179

[Watch Selene over the first vertical from the saddle](../evidence/circuit/plaits.mp4) · [Compare both grooms on Selene and Orion](../evidence/circuit/plaits.jpg)

In horse1.mp4 at 1:23:46.55–1:23:47.50, the backlit crest shows a series of short rounded sections as the bay passes the camera. At 1:23:49.5–1:23:55.5 the silhouette stays close to the neck through a double. In horse2.mp4 at 1:15.9–1:19.9 the grey clears a fence, opens its frame and turns past the camera. The recordings give the overall outline and timing. The weave and number of sections are design choices.

Orion wears 13 button plaits and Selene wears 12 in mode 0 jumping events. Dressage replaces the paired ovals with the same system. Other jumping horses, the cross-country horses and the remaining loose-maned rides keep their moving strands. Each section starts at an equal interval along the arc of the neck with a small variation in size and angle. Three bundles cross, roll over the top and tuck back into the hair. The skin carries the contact shade. The two plaited styles use a single solid draw each, with 3,960 or 4,290 triangles on Performance and 9,576 or 10,374 on Cinematic.

The first two rows of the comparison show the earlier and updated WebGL 2 grooms at tick 650. The third row looks back from the other side at 720. These close inspection lenses use the Cinematic pair. The updated shots use reduced scenery. The bottom row shows WebGPU Performance in Rider and Portrait at tick 666. The film uses the WebGL 2 Rider camera with the Cinematic pair and reduced scenery. It follows the recorded Athens Schooling ride, sampling ticks 560–775 every five ticks at 24 fps. It is a silent replay assembled offline on SwiftShader. Neither the film nor the stills establish live rendering speed.

## Fit

Run npx tsx tests/mane.ts for both meshes, all six colours and loose and plaited styles. With Vite running, run BASE=http://localhost:5173/ node tests/plait-fit.mjs. The test identifies a triangle below the centre of each root in the rest pose. For each of 261 ticks on each of two mounts and two detail settings, it checks the distance of the root centre and samples the outer bundles against that moving triangle’s plane. The shallowest root remained 7.18 mm inside. The highest sample per plait ranged from 18.4 to 28.9 mm above the local plane. This checks attachment at the centre of each section. It does not test every surface intersection or loose hair. The rolls still look very regular and could use short flyaways at the partings.

A separate experiment delayed the Performance floor draw until after the horse and structures. It produced identical images at four views on both surfaces. Across 48 measured WebGL 2 software frames per surface and version, grass median time rose from 349.8 to 357.6 ms while sand fell from 424.9 to 420.2 ms. The change was left out.
