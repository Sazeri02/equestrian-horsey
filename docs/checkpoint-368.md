# The Last Stride · 0.10.368 handoff

Development is paused at the owner's request. The [last playable commit](https://github.com/Sazeri02/equestrian-horsey/commit/1245258dbb707361177ea69d9fc7990b4c0fdff3) contains the game, tests, assets and `dist/`. This handoff adds documentation and captures only. The build is playable. The target of sustained PS5-level realism remains open.

[Play locally](HANDOFF.md#run-it) · [View all ten arenas](#ten-arenas) · [Watch the changes](focus.md) · [Resume in order](#where-to-resume) · [Full backlog](HANDOFF.md#work-to-resume-in-priority-order)

## What changed since 0.10.358

The [ten development commits](https://github.com/Sazeri02/equestrian-horsey/compare/c47d95c01c77811c66c86c540c51e3ddf55a314d...1245258dbb707361177ea69d9fc7990b4c0fdff3) cover the horse, rider, movement, environment, course detail and sound. The simulation and course definitions stayed unchanged. New rides still use revision 18. Keep the earlier replay paths and the [5 cm rearward adjustment to the hind feet](hind-support.md).

| Area | Changes and evidence |
| --- | --- |
| Horse | The [thigh follows the femur](thigh-roll.md) through collection. The [WebGPU coat fix](coat-edge.md) removes a black edge at grazing angles. The [hocks and underside of the hoof](bearing.md) have clearer profiles. Hair under the tail catches less light. |
| Movement and IK | The [tail carries through a lead change](flying-change.md). The [short combination](gather.md) preserves the position of the bit and tail across adjacent animation intervals. The [new foreleg motion](focus.md) carries lifted feet forward while the planted feet keep their original targets. |
| Rider and tack | Updated [lip and bit contact, gaze and landing recovery](landing-light.md), [jacket and saddle contact](bearing.md), [eyelids, irises and reflections](focus.md). Inspect the moving pair in the full scene as well as the isolated close views. |
| Ground and light | Grass clippings and sand grains respond to [local slopes](grain-relief.md). The [larger rotated surface pattern](diagonal-light.md) also affects lighting. The [Athens pavilion](press-shadow.md) now casts its shadow from the roof edge. |
| Arenas | Refined the Attica ridges, supporters, flags, jump wings, [fence supports](bearing.md), planting and [number blocks](focus.md). Trees outside the camera view no longer require their full geometry. The first frame after a camera turn now uses the updated tree colours on WebGPU. |
| Sound | Varied the [gallop rhythm and weight](press-shadow.md), softened [walking and trotting impacts](bearing.md) and brought the [temporary hoof sounds](../evidence/circuit/focus-368/transition.mp3) closer to the field recording while it loads. The four existing [Suno sources](sound.md) remain in place. No new credits were spent in this round. |

## What the checks establish

- **Motion.** In 12 sampled changes across Thalia, Orion and Sienna, the largest change in foretoe travel between successive 120 Hz ticks fell from 127.9 to 26.6 mm. All 1,423 sampled foreleg support ticks had zero correction. This is a display adjustment. The simulation still has a one-tick hold. See [the slowed comparison](../evidence/circuit/focus-368/change.mp4).
- **Sound.** The largest RMS level difference between the temporary and loaded mixes across four steady four-second turf gaits fell from 2.87 to 0.51 dB. The [delayed-load test](../tests/sound-load.ts) checked 236 requests across 140 cached buffers. Actual playback during a cold load still needs a listening test.
- **Visibility.** Eight camera changes and seeks per renderer matched the full tree set pixel for pixel on WebGL and WebGPU. In the first survey the renderer submitted 81 of 244 trees, reducing their geometry from 65,344 to 19,940 triangles. Frame time on a physical GPU is unknown.
- **Regression tests.** The native C++ test, TypeScript compiler, 163 TypeScript tests and the locality, audit and validation commands in [tools/test.sh](../tools/test.sh) passed. The suite ran in three groups. One temporary runner lacked an output directory. Its four remaining commands passed after the directory was set. The checked-in script already creates it.
- **Packaging.** Manifest `e401e22865aca8e9` verified all 49 payloads, totalling 15,822,141 bytes. [The Chromium test](../tests/pack.mjs) entered and exited fullscreen, rejected truncated and corrupted installations with zero cached packs, verified one healthy pack and reopened the game offline.
- **Art review.** `node tools/quality.mjs` exits **1** after integrity verification. All seven [art review groups](art-review.json) remain open. The stadium uses placeholder elements. The horse, feet, rider, tack, dressage court and cross-country field still need visual work.

## Where to resume

1. **Measure a real ride first.** Record hardware, driver, browser, resolution, detail level, median and 95th percentile frame time, and long stalls. Compare WebGL and WebGPU on the same physical GPU. Ride Athens Challenge on grass in daylight and on sand under floodlights. Use Follow and Trackside through the first combination and [fences 11 and 12](HANDOFF.md#next-ride). Repeat in an indoor arena. The software renderer here establishes repeatability only. Keep hidden-tab pause and the three-second safety hold intact.
2. **Review the pair in motion.** Compare Thalia, Sienna and Selene on both leads. At ticks 630–665 check whether the bright line on the right gaskin moves with the tendon. At 663–675 check toe travel, knee extension and the next takeoff. Keep the interpolated `foreAdvance` value if copying the display sample in [pose.ts](../web/pose.ts). A typed-array slice loses this property. Recheck tail clearance, planted shoes and saddle contact after any shape changes.
3. **Review the face and tack.** Watch the helmet shadow through ticks 13,258–13,318. The bright inner eye corner can look hooked during a blink, especially on WebGPU. Check the vertex colour in [portrait.ts](../web/portrait.ts) alongside [the lid test](../tests/waterline.ts). Inspect the bit, reins, gloves and fabric at the rear of the saddle in recovery.
4. **Check readability from the saddle.** A palm partly hides the side of 14B from the 1A approach. Check oblique approaches before trimming it. Compare roof shadows, spectator repetition, grass wear, sand relief, skyline detail and tree colour during fast pans. Ride full Challenge and Masters courses with a player to check crossings, rollbacks, rhythm and difficulty. The gallery below samples one schooling approach.
5. **Listen and test persistence.** Try walk through gallop and landings on speakers and headphones with cold and warm caches. Listen for sharp or repeated impacts and compare each beat with hoof contact. Test immediate refresh after retirement on slow storage, replay export and import, offline updates, gamepads, Safari and accessibility. Record unresolved failures in the [handoff](HANDOFF.md#current-priorities).

### Reference clips

Use the original uploaded MP4s in motion. They remain outside the repository. In `horse1.mp4`, revisit 6052.5–6055.6 s for the chestnut gathering, 6225.12–6228.12 s for light across the neck and 6275.5–6296.1 s for helmet shadow and the turn. In `horse2.mp4`, compare 49.55–58.55 s for hind-leg separation and 68.55–78.55 s for the approach through shade and weight transfer. The comparison videos linked above show game renders.

### Reproduce the checks

Use Node 24, Chromium and a C++ compiler. Start from a clean checkout. The [release notes](release.md) cover the simulation build. Run the final command separately to see the open art findings.

```sh
npm ci
npm test
npm run build
node tests/pack.mjs
node tools/quality.mjs
```

For the views, start `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort` in one terminal. In a second terminal run the following from the repository root. Set `CHROME` to your Chromium executable if needed.

```sh
export BASE=http://127.0.0.1:5173/
RICH=1 OUT=../circuit-368 node tests/circuit.mjs
GPU=0 node tests/park-view.mjs
GPU=1 node tests/park-view.mjs
```

See [the shot list](focus.md#rendering-and-repeatability) for the eye and foreleg captures. To retest a subset of the circuit, add `SITES=0,5,7` for Athens, Paris and Doha. Give each run a separate output directory.

## Ten arenas

The [circuit test](../tests/circuit.mjs) uses the same saved Balanced schooling ride at tick 748, simulation revision 14, in every arena. It selects the Cinematic model and cycles through all six horses. The 34 original JPEGs below came from Chromium with WebGL and SwiftShader at 960 × 540. Open a view to see it at full size.

Each capture reported 205 joints and 350,000 indexed horse triangles. The test checks the selected arena, surface, gallery glazing, tree placement indoors and outdoors, and browser errors. These stills establish a repeatable visual baseline. Full competitive rides, both surfaces at each stop and performance on physical hardware remain to be checked.

**What to compare.** In Follow, the paired flower beds and palms framing fence 1 look nearly identical in Athens, Aachen and Dublin. The rooflines, wings and light distinguish the venues more clearly than the planting does. The turf in the wide Athens view loses relief at distance. Check both effects through a moving approach before changing the detail level.

### Grass

| Venue and horse | Arena | Portrait | Follow |
| --- | --- | --- | --- |
| **Athens**<br>Markopoulo<br>Selene | [![Athens · Arena](../evidence/circuit/checkpoint-368/0-3-99.jpg)](../evidence/circuit/checkpoint-368/0-3-99.jpg) | [![Athens · Portrait](../evidence/circuit/checkpoint-368/0-3-5.jpg)](../evidence/circuit/checkpoint-368/0-3-5.jpg) | [![Athens · Follow](../evidence/circuit/checkpoint-368/0-3-0.jpg)](../evidence/circuit/checkpoint-368/0-3-0.jpg) |
| **Aachen**<br>Hauptstadion<br>Mistral | [![Aachen · Arena](../evidence/circuit/checkpoint-368/1-4-99.jpg)](../evidence/circuit/checkpoint-368/1-4-99.jpg) | [![Aachen · Portrait](../evidence/circuit/checkpoint-368/1-4-5.jpg)](../evidence/circuit/checkpoint-368/1-4-5.jpg) | [![Aachen · Follow](../evidence/circuit/checkpoint-368/1-4-0.jpg)](../evidence/circuit/checkpoint-368/1-4-0.jpg) |
| **Calgary**<br>Spruce Meadows<br>Vesper | [![Calgary · Arena](../evidence/circuit/checkpoint-368/2-5-99.jpg)](../evidence/circuit/checkpoint-368/2-5-99.jpg) | [![Calgary · Portrait](../evidence/circuit/checkpoint-368/2-5-5.jpg)](../evidence/circuit/checkpoint-368/2-5-5.jpg) | [![Calgary · Follow](../evidence/circuit/checkpoint-368/2-5-0.jpg)](../evidence/circuit/checkpoint-368/2-5-0.jpg) |
| **Dublin**<br>RDS Main Arena<br>Thalia | [![Dublin · Arena](../evidence/circuit/checkpoint-368/3-0-99.jpg)](../evidence/circuit/checkpoint-368/3-0-99.jpg) | [![Dublin · Portrait](../evidence/circuit/checkpoint-368/3-0-5.jpg)](../evidence/circuit/checkpoint-368/3-0-5.jpg) | [![Dublin · Follow](../evidence/circuit/checkpoint-368/3-0-0.jpg)](../evidence/circuit/checkpoint-368/3-0-0.jpg) |
| **Rome**<br>Piazza di Siena<br>Orion | [![Rome · Arena](../evidence/circuit/checkpoint-368/4-1-99.jpg)](../evidence/circuit/checkpoint-368/4-1-99.jpg) | [![Rome · Portrait](../evidence/circuit/checkpoint-368/4-1-5.jpg)](../evidence/circuit/checkpoint-368/4-1-5.jpg) | [![Rome · Follow](../evidence/circuit/checkpoint-368/4-1-0.jpg)](../evidence/circuit/checkpoint-368/4-1-0.jpg) |

### Sand

| Venue and horse | Arena | Portrait | Follow |
| --- | --- | --- | --- |
| **Paris**<br>Grand Palais<br>Sienna | [![Paris · Arena](../evidence/circuit/checkpoint-368/5-2-99.jpg)](../evidence/circuit/checkpoint-368/5-2-99.jpg) | [![Paris · Portrait](../evidence/circuit/checkpoint-368/5-2-5.jpg)](../evidence/circuit/checkpoint-368/5-2-5.jpg) | [![Paris · Follow](../evidence/circuit/checkpoint-368/5-2-0.jpg)](../evidence/circuit/checkpoint-368/5-2-0.jpg) |
| **Monaco**<br>Port Hercule<br>Selene | [![Monaco · Arena](../evidence/circuit/checkpoint-368/6-3-99.jpg)](../evidence/circuit/checkpoint-368/6-3-99.jpg) | [![Monaco · Portrait](../evidence/circuit/checkpoint-368/6-3-5.jpg)](../evidence/circuit/checkpoint-368/6-3-5.jpg) | [![Monaco · Follow](../evidence/circuit/checkpoint-368/6-3-0.jpg)](../evidence/circuit/checkpoint-368/6-3-0.jpg) |
| **Doha**<br>Al Shaqab<br>Mistral | [![Doha · Arena](../evidence/circuit/checkpoint-368/7-4-99.jpg)](../evidence/circuit/checkpoint-368/7-4-99.jpg) | [![Doha · Portrait](../evidence/circuit/checkpoint-368/7-4-5.jpg)](../evidence/circuit/checkpoint-368/7-4-5.jpg) | [![Doha · Follow](../evidence/circuit/checkpoint-368/7-4-0.jpg)](../evidence/circuit/checkpoint-368/7-4-0.jpg) |
| **Geneva**<br>Palexpo<br>Vesper | [![Geneva · Arena](../evidence/circuit/checkpoint-368/8-5-99.jpg)](../evidence/circuit/checkpoint-368/8-5-99.jpg) | [![Geneva · Portrait](../evidence/circuit/checkpoint-368/8-5-5.jpg)](../evidence/circuit/checkpoint-368/8-5-5.jpg) | [![Geneva · Follow](../evidence/circuit/checkpoint-368/8-5-0.jpg)](../evidence/circuit/checkpoint-368/8-5-0.jpg) |
| **London**<br>Royal Hospital<br>Thalia | [![London · Arena](../evidence/circuit/checkpoint-368/9-0-99.jpg)](../evidence/circuit/checkpoint-368/9-0-99.jpg) | [![London · Portrait](../evidence/circuit/checkpoint-368/9-0-5.jpg)](../evidence/circuit/checkpoint-368/9-0-5.jpg) | [![London · Follow](../evidence/circuit/checkpoint-368/9-0-0.jpg)](../evidence/circuit/checkpoint-368/9-0-0.jpg) |

### Additional angles

[Athens · Second angle](../evidence/circuit/checkpoint-368/0-3-98.jpg) · [Athens · Reverse angle](../evidence/circuit/checkpoint-368/0-3-97.jpg) · [Paris · Overhead](../evidence/circuit/checkpoint-368/5-2-4.jpg) · [Geneva · Overhead](../evidence/circuit/checkpoint-368/8-5-4.jpg)

[Capture data and file hashes](../evidence/circuit/checkpoint-368/captures.json) · [Return to the handoff](HANDOFF.md#resume-here)
