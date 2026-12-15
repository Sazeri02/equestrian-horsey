# Grand Prix fence wings · 0.10.3

[Ten opening jumps](../evidence/circuit/opening-jumps.jpg) · [Athens before and after](../evidence/circuit/athens-fences.jpg) · [Cinematic approaches](../evidence/circuit/jump-study.jpg) · [Recorded states](../evidence/circuit/wings.json)

Select **Grand Prix → Athens → Schooling round** to ride the blue arches at the first vertical and the cream lattice at the third. Under **Competition**, The silver drachma uses the two-tone discs at the fourth vertical.

## Film notes

These observations come from direct samples of the two uploaded MP4s. The first five rows refer to horse1.mp4. Sampling rates refer to the sequential views requested. The files and broadcast graphics stay out of the repository. See [Grand Prix](grand-prix.md) and [Athens timing end](timing-end.md) for the earlier review.

| Time | Samples per second | Observation |
| --- | ---: | --- |
| 1:28:00.1–1:28:02.8 | 2 | The camera pans with the grey horse towards two blue arches. A narrow light edge follows the outer curve. Seen obliquely, the sides have real thickness and the lower rail has a broad strip of blue. |
| 1:28:10.8–1:28:13.5 | 2 | The grey moves away along the rail. Light comes through small diamond openings near the tops of two cream towers and in a long band between them. The short crenellations sit above solid walls. |
| 1:44:05.7–1:44:08.1 | 2.5 | A bay passes behind large silver and gold discs, then lands beyond them. The smaller pieces overlap the bases and the number marker has a blue cap. The rider briefly disappears behind the nearest wing during the pan. |
| 1:44:09.1–1:44:11.4 | 1.5 | The bay turns along the fence and the gold disc reappears on the right. This prompted the warmer metal on one side and a reverse-camera check. |
| 52:48–52:59 | 1 | The transition from spectators to a dark horse shows orange wings, yellow flower clusters and tall shrubs. A cut to another rider reveals the timing board's separate penalty rows. Matching that density of planting and the board layout remains open. |
| horse2 · 00:25.3–00:26.65 | 3.5 | The rider lines up with a pale wall between two banks of flowers. A lighter centre, purple edging and a palm break up each mound. This guided the planting colours and chase-camera check. |

The three Athens designs use the blue arch, lattice tower and enlarged olive relief with smaller rosettes. Heights and placement are estimates. The same courses remain in use. In the international rounds the other nine opening fences take architectural cues from the selected venue. These are original interpretations.

| Site | Wing design |
| --- | --- |
| Aachen | High masts, white guy lines and paired peaks |
| Calgary | Red pitched roof and crossed timber braces |
| Dublin | Green ironwork with three circular ornaments |
| Rome | Open stone arch and fluted piers |
| Paris | Metal vault with a fan of golden ribs |
| Monaco | Two sails and a red hull |
| Doha | Gilt diamond frame with a suspended central tile |
| Geneva | Lattice bridge with a white cross on red |
| London | Brick piers and a cream pediment |

## Reading the comparisons

The ten opening jumps use the same inspection lens, Schooling round and simulation tick 399. Read down the sheet by rows for Athens and Aachen, Calgary and Dublin, Rome and Paris, Monaco and Doha, Geneva and London. These are the suggested footings for the ten settings. Course geometry and penalty rules are unchanged.

The Athens comparison uses the Performance setting. The left column shows build 0.10.2 and the right shows 0.10.3. Rows show the wave, tower and discs. The Cinematic sheet includes the actual Follow view at the first fence plus fixed inspection lenses. The fixed views use Trackside's shorter foreground planting so the camera can see the feet. All shots were rendered in Chromium with WebGL 2 on SwiftShader at 960 × 540.

The new direction flags have two faces. The previous single face was invisible from the landing side. Each flower bed has trailing foliage and cupped petals. The taller fronds still drop out in Trackside. More work is needed on contact shadows, glints across the metalwork, variations in individual plants, physically moving flags and close-up surfaces. Several wing designs are stylized. These are original interpretations of the references.

## Checks

- The Three.js geometry test checked 864 wings and 158 lower panels across both detail levels after grouping repeated gate dimensions. It casts rays at the two marker shapes from both sides, checks the seven riding lines against bed locations and restores the fronds after changing camera.
- The mesh survey measured 98 rail centres, each within 0.00001 m of its nominal height. A separate browser test injected positive and negative release signals into 46 assemblies. All 68 poles fell and reset independently with the wings stationary. The recorded contact ride also passed the rail, crowd, wind and reverse-seek checks.
- All ten saved Athens simulation hashes matched the earlier build and the matching Cinematic frames. The first jump at the nine other sites also matched the Athens simulation hash at tick 399. The hashes compare simulation state, independent of the rendered pixels.
- The production play check completed the first fence in 6.50 seconds, with all 15 sampled board updates matching the HUD. It reopened the replay and entered dressage, cross-country and night jumping. A separate Grand Prix check entered Monaco on sand with Vesper and reloaded the saved attempt after leaving the round. Hardware frame rates, WebGPU parity and final visual acceptance remain open.

Run the following from the repository with Chromium installed. Use a second terminal with Vite on port 5173 for the browser checks. BASE and CHROME can override the address and executable.

```sh
npm run build
npm test
OUT=../wing-shots node tests/wings.mjs
RICH=1 ATHENS=1 OUT=../wing-cinematic node tests/wings.mjs
node tests/wing-rails.mjs
node tests/survey.mjs
VERSION=103 node tests/rail-crowd.mjs
```
