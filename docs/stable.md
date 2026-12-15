# Grand Prix stable · 0.10.6

[Compare six builds](../evidence/circuit/builds.jpg) · [Desktop picker](../evidence/circuit/stable.jpg) · [Phone picker](../evidence/circuit/stable-phone.jpg) · [Geometry and contact data](../evidence/circuit/conformation.json)

Choose **Grand Prix**, select a venue and pick a portrait or use the **Horse** dropdown. The selected name, coat, handling and build appear together. Change the venue to keep that horse and switch to the new venue’s suggested footing. Use **Review round** to confirm the pair.

## Horses

All six shapes use a common warmblood rig. The build controls modify the visible torso and preserve the original balance, stride and agility rules. Horse size and coat do not give extra clearance or change the scoring. In the historic modes, the three original horses use the corresponding builds.

| Horse | Riding profile | Shape | Width across quarters | Height of croup | Belly height |
| --- | --- | --- | ---: | ---: | ---: |
| Thalia | Balanced | Original warmblood | 696 | 1,634 | 811 |
| Orion | Long stride | Full neck and long quarters | 754 | 1,665 | 790 |
| Sienna | Agile | Compact quarters and tucked flank | 647 | 1,616 | 859 |
| Selene | Balanced | Broad quarters and deep barrel | 768 | 1,644 | 768 |
| Mistral | Long stride | Long quarters and slender neck | 678 | 1,650 | 835 |
| Vesper | Agile | Broad chest and higher croup | 732 | 1,668 | 823 |

Values are millimetres on the resting Cinematic mesh. Width uses twice the greatest lateral distance aft of x = −0.48 m and above y = 1.1 m. Croup height is the maximum height behind x = −0.45 m. Belly height uses the underside between x = −0.31 and −0.12 m. The numbers describe original design choices for the game. Broadcast lenses and gait phases preclude reliable measurements of the real horses.

## What the films showed

These observations used sequential frame samples directly from the uploaded MP4s. See the [competition review](grand-prix.md) for wider coverage.

- At 1:27:55.8–1:27:58.4 in horse1.mp4, sampled at 2 fps, the grey passes side-on in sunlight. The deep curve of the barrel and rounded hindquarters are especially clear as the rider sits back. This informed Selene’s build.
- At 1:48:57.2–1:48:59.5 in horse1.mp4, sampled at 2 fps, a bay emerges above miniature houses. The shoulder and haunch change prominence as the horse reaches forward and lands. This informed the choice to keep leg anchors fixed and check the new contours in flight and in support.
- At 00:15.3–00:16.95 in horse2.mp4, sampled at 3 fps, the rear view of the grey opens into a three-quarter view through a turn. The central tail moves across the upper hind legs. This motivated separate rear and side comparisons and a fixed patch around the dock.

## Verification

- The geometry check compares all 18 combinations of mount and detail level. Skin weights, joint indices, triangle connectivity, the saddle patch, girth band, head, lower legs and tail insertion stay unchanged. It also checks the original mesh for edits and measures the minimum face area ratio and agreement of face normals.
- A first deformation changed the angles too sharply near the base of Sienna’s tail. Widening the transition around the dock resolved the failure. The colour review also showed Orion reading as brown under a warm key light. His new coat uses less red and more blue.
- The motion test used a common recorded approach, takeoff, jump and recovery. At each of 19 poses including two repeated seeks, all six mounts at all three detail levels preserved shoe, saddle, primary joint and hoof transformations. Sampled vertices at the fixed areas agreed with Thalia. Both rein ends at the hands matched their targets. A total of 342 evaluations passed.
- In the packaged WebGL game, all six portraits decoded and selected the matching entry. The dropdown, keyboard and phone-width layout passed. Switching from Paris to Monaco preserved the mount choice. A saved Vesper round on sand reopened after a reload.
- The circuit camera check covers ten venues under grass and sand conditions, with 34 Performance views. These software WebGL checks do not measure hardware frame rates.

Run `npm test` for the geometry check. With Vite on port 5330, run `node tests/mount-motion.mjs` for poses and `BASE=http://localhost:5330/ node tests/circuit.mjs` for scenes. Run `tests/circuit-ui.mjs` with BASE pointing to the static build. Run `node tools/stable.mjs` to regenerate the portraits. For the sheet, run `OUT=../stable-shots VIEWS=side,rear node tools/stable.mjs`, then `node tools/stable-sheet.mjs`. The comparison hides the rider and reins and uses a common camera and lighting setup.

## Remaining work

All six share head shape, leg lengths and joint layout. [Build 0.10.7](carriage.md) adds individual head and neck movement. The portraits use studio lighting, so colour will change in the arena. Check tack and hand contact during deep folds and sharp turns. The anchor tests do not evaluate every possible cloth or skin intersection. The body alone remains at 175,002 vertices and 350,000 triangles in Cinematic. Hardware rendering and individual gait work remain open.
