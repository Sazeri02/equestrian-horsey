# The east rail in sunlight

In the earlier Athens arena a diagonal shadow cut through the rider’s approach to the first combination. The roof responsible for it is farther east. The new build measures the fascia and projects it along the daylight direction. From Follow more of the course receives direct light, with shade still visible at the rail.

The earlier build is on the left of each pair. The right side shows 0.10.366.

| View | Grass under WebGL | Sand under WebGPU |
| --- | --- | --- |
| Rail, first jump, approach to 1B | [Daylight on grass](../evidence/circuit/press-shadow-366/grass.jpg) | [Daylight on sand](../evidence/circuit/press-shadow-366/sand.jpg) |
| Tail after the first landing | [Tick 638](../evidence/circuit/press-shadow-366/grassmane.jpg) | [Tick 638](../evidence/circuit/press-shadow-366/sandmane.jpg) |

All ten grass and sand comparisons matched simulation pose, score and draw count. The number of triangles submitted either stayed the same or fell by up to 598, depending on the view. These samples use the regular horse. The portrait sequence below uses Cinematic.

The roof’s leading edge projects to x 43.37 m, spanning z −18.71 to +42.51 m. The rail and the playing surface share the same projected outline. I chose an effective half-angle of 1.2 degrees to give direct sunlight and diffuse fill a combined transition of roughly 66–69 cm between 10% and 90% shade. The projection remains fixed for this time of day. Night lighting and the mast shadows retain their own calculations.

The red and white direction flags have curved hems and folds, keeping each direction marker within the previous triangle count. Look at the two sides of the first fence. The folds are static. They still need motion in a breeze.

## How the horse and rider settle

The outer thigh now tapers into a fuller upper gaskin. With the 800 × 450 rear inspection camera on Thalia, the inward change in outline across a 40-pixel vertical interval fell from 17.6, 20.0 and 29.6 pixels to 14.3, 12.1 and 23.8 at ticks 646, 665 and 690 respectively. Compression fell slightly over 132 poses per detail level. The change comes with a tradeoff. The count of stretched triangles rose by 3.5% on the regular mesh and 2.7% on Cinematic. Both remain inside the previous test limits. Inspect the underside and inside leg during extension.

At the first landing the denser inner hair stays closer to the dock while the lighter ends can rise and settle later. At tick 638 the chase camera previously looked down the length of the raised tail, compressing it to a dark clump. The test now samples 93 poses per horse across the two leads and checks repeatability on reverse seeks.

With both changes installed, the hock profile check measured minimum clearance of 40.4 mm on the regular mesh and 36.8 mm on Cinematic between the tail and the sphere enclosing each posed joint band. The broader two-lead test uses different protective volumes and poses. Its smallest margin was 6.5 mm. Neither test covers every strand against the full moving leg.

An earlier attempt made the hair flare out too far in a separate profile test. At 150 ms after landing, the middle 80% of the locks at 86% of their length spanned 255 mm at full detail and 248 mm at compact detail. Reducing the difference in lift near the dock brought both spans to 227 mm. The original limits of 190–240 mm still apply.

The [rider’s mouth](../evidence/circuit/press-shadow-366/mouth.jpg) and [slow exhale](../evidence/circuit/press-shadow-366/exhale.mp4) use a tighter inspection lens over the landing at fence 11. The new expression connects the lip corners and cheeks. CPU checks across three riders and both detail levels show 0.94–1.10 mm downward movement in the sampled cheek landmarks over the first 200 ms. There is still no detailed mouth interior. These changes are subtle in Trackside and largely hidden in Follow.

## Listen to the different footfalls

In the long competition recording, listen around 1h44m31.5s through 1h44m35.4s. Breath, shorter contacts and one heavy strike arrive at very different levels before the applause. The shorter reference gives a rear view through a comparable recovery at 58.6–63.5 seconds. The recordings guide the work and stay outside the repository.

[Grass](../evidence/circuit/press-shadow-366/grass.mp3) and [sand](../evidence/circuit/press-shadow-366/sand.mp3) each play the same eight-second gallop twice. The first pass uses the previous release, followed by a short pause and the new version. Each passage has 64 impacts and 64 releases at 7.86 m/s. The mono mixes include the stands and hillside. Breathing, tack and stereo room are excluded for comparison.

The game uses the horse’s carriage, stride, lead and location to shift emphasis from one supporting foot to another. Light gallop contacts use a softer rolling version of the same recording. Canter still has the paired diagonal. Ground variation is an approximation. There is no measurement of physical pressure under individual hooves. The lazy cache can hold up to about 1.86 MiB of additional mono samples.

| Similarity of the volume pattern half a second apart | Earlier | Now |
| --- | ---: | ---: |
| Mixed grass | 0.71 | 0.47 |
| Mixed sand | 0.75 | 0.36 |

The [measurements](../evidence/circuit/press-shadow-366/beats.json) use correlation between 5 ms RMS windows in seconds 1.50 to 5.25. This checks whether successive strides repeat the same volume pattern. The direct level across eight seconds changed by less than 0.3 dB on each surface. A lower correlation alone cannot certify a natural sound.

## Repeat the inspection

Start the development server, set BASE to its root URL including a trailing slash and set a fresh OUT directory for each capture. Run `SHADE=1 node tests/flying-change.mjs` and then `SHADE=1 SAND=1 GPU=1 node tests/flying-change.mjs` for the rail and fence cameras. Use `ROLE=mouth node tests/pair-close.mjs` for the rider. The closest inspection views hide scenery. The rail and riding views retain the arena. Captures use software Chromium. Physical GPU performance and final art review remain open.
