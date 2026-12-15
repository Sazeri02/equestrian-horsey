# Ears and forelock · 0.10.48

[Compare the approaches to the Paris combination](../evidence/circuit/ears.mp4). The original saddle view is on the left. The right shows the new silhouette. The two crops come from ticks 778 to 874, sampled at 20 fps and shown at 10 fps using Cinematic horse detail, compact scenery and WebGL 2 on SwiftShader. The same horse and replay keep the head motion and listening behaviour matched.

![Close comparisons with the old model on the left](../evidence/circuit/ears.jpg)

The three pairs show the bay facing the camera, the chestnut from behind and the grey from the other side. These diagnostic cameras use the horse and lights from the Athens replay and hide the stadium. The head poses come from ticks 745, 35 and 130 respectively. The real bay turning in the shade in horse1.mp4 (1:24:43–1:24:46) provides a silhouette and head carriage reference. The footage cannot resolve individual hairs. The close detail here is an artistic interpretation.

The ears have a narrower base, an asymmetric fold, a textured back and a deeper bowl. At full detail, 380 short tapered blades on each side replace 21 tubes. Low detail keeps the shape and colour map. The earlier forelock was a bundle of rigid tubes cut straight across at the forehead. An initial replacement left a gap above the head, so the roots now start lower and a short layer fills in between the longer locks. The tips lift on the stride and after landing. Dressage uses a shorter, more restrained shape.

## Checks and remaining work

Run tests/forelock.ts with tsx for stationary roots, valid triangles through the range of motion, unit normals, six colour variants and the shorter dressage motion at both detail settings. The test in tests/attention.ts covers the listening motion. For the isolated views run MOUNTS=0,2,3 BASE=http://localhost:5330/ OUT=../ears node tests/ear-views.mjs with Vite running. For the saddle views run MANE=1 COMPACT=1 with tests/contact-views.mjs.

The grey forelock has pronounced parallel streaks, the strand roots are still hard to blend into the forehead and the edge can sparkle in motion. The ear bases intersect the head mesh. The straps need more life at a walk. The hands in the background show how blocky the gloves still look. Hardware performance and final visual review remain open.
