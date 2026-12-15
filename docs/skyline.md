# The view beyond the rail · 0.10.21

[See the Athens jump in Cinematic](../evidence/circuit/ridge-track.jpg) · [Compare Athens and Calgary](../evidence/circuit/ridge-0.jpg) · [Compare Monaco and Rome](../evidence/circuit/ridge-6.jpg)

The paired images show a crop from the same open corner of each arena, looking through the gap in the stands. The left side shows 0.10.20 and the right shows 0.10.21. The individual ridge shapes are artistic interpretations. The game does not use surveyed terrain.

Three bands of terrain now carry continuous surface detail around the horizon. Fine gullies interrupt the broad hills. Calgary and Monaco have stronger relief, with patches of snow reserved for high slopes on the outer Calgary ridge. A first trial produced sharp, evenly spaced peaks. Broader valleys and a lower ridge height contribution reduced that effect. A 512 × 512 generated texture is shared across the three bands in each scene. The sky and hills still move together, so distant terrain lacks parallax.

The banks behind the bleachers have variations in soil moisture, shallow relief and contact shade under the top rail. Each of the eight outdoor parks has 68 low shrubs and 40 more trees outside the enclosure. Olive trees and pines have three branching patterns each, with smaller sprays beyond their crowns. The replay clock drives the leaf tips.

## Cost of the wider view

The following Chromium software WebGL counts use the Performance preset. The camera sits 2.6 m above the ring centre and looks into the open corner. The rider is hidden for this comparison. These counts describe the camera view and cannot predict hardware frame rates.

| Arena | Triangles before | Triangles after | Draw calls before | Draw calls after |
| --- | ---: | ---: | ---: | ---: |
| Athens | 167,417 | 197,513 | 47 | 52 |
| Calgary | 158,872 | 192,278 | 50 | 53 |
| Monaco | 293,532 | 327,226 | 53 | 58 |
| Rome | 167,208 | 199,462 | 54 | 59 |

The capture verifies the seam of each ridge, including texture coordinates, and checks that all three bands reuse the same texture. The park test exercises all ten locations and checks wind after a backward seek. Repeat with Vite on port 5330.

```sh
OUT=../ridge node tests/skyline.mjs
RICH=1 SITES=2 OUT=../calgary node tests/skyline.mjs
RICH=1 FEW=athens OUT=../ride node tests/light-views.mjs
npx tsx tests/park.ts
npx tsx tests/perimeter.ts
npx tsx tests/weather.ts
npx tsx tests/groves.ts
```

The trees still use crossed foliage planes. Review their edges in motion and the visible gap between the hillside and new planting. The broadcast view also makes the simple spectator silhouettes conspicuous.
