# Sand under load · 0.10.52

[Watch the old landing above the new one](../evidence/circuit/kick.mp4). The same Paris Challenge ride appears twice, ticks 904–964, at one third speed. Each frame advances four simulation ticks. These are 672 × 222 crops of the compact scenery view with the Cinematic horse on software WebGL 2. To recover the previous six grains per contact for the upper clip, the capture advances the last three seconds of the replay with the live step callback. The lower clip rebuilds the effect directly from the contact history.

## What changed

The impact scatters material from the toe and sides. A second fan leaves in the opposite direction of travel as the shoe rolls off. A hind push sends more sand behind the horse. Walking displaces only a few grains. The site determines the colour and moisture. Drier surfaces throw more particles and send some higher. The spray and water effects share the existing 360 instances, giving the water priority. Wet contacts also skip dry impressions when the replay seeks.

## Checks

- Run tests/spray.ts with tsx. At five ticks after impact, the example walk, canter and landing yield 7, 27 and 44 visible particles on compact scenery and 13, 50 and 82 on full scenery. Tests cover a delayed release, the shared capacity and the age and height limits.
- Run tests/sand-play.mjs with BASE set to the Vite URL. The Paris ride reached 105 and 193 visible particles across 101 sampled ticks on the two settings. Ten nonsequential seeks per setting matched the uninterrupted run exactly for every active transform and colour on both the three-second playback path and direct restoration. A water test checked for dry marks and spray.
- Set HARROW=1 COMPACT=1 for tests/contact-views.mjs to repeat the lower film and four additional reverse and forward checks. LENS=landing on full scenery also checks the lighting and geometry in Athens, Rome, Geneva and Paris.

The two uploaded rides show grass. The response on sand is an interpretation. The grains use ballistic flight, a fixed launch plane and rigid shapes. There is no dust suspension, displacement of a measured volume, or traction change. Direct restoration covers dry spray. The live playback path still supplies water splashes. Check the impact scale, particle aliasing and frame costs on real graphics hardware.
