# Grand Prix tour · 0.10.8

[Watch the approach and landing in Athens and Monaco](../evidence/circuit/tour.mp4) · [See the Aachen result screens](../evidence/circuit/aachen.jpg)

## Ride a round

Choose **Grand Prix → Aachen → Emperor’s Trophy**. Select Thalia and grass, review the course, then enter the arena on Guided. Tap **W** three times to canter. Keep a steady rhythm through the treble. A clear finish offers **Ride the jump-off** with the same horse and footing. The Kaiser sprint gives you 50 seconds. Use **E** to lengthen on a straight and let go before a turn. Each started second over the sprint allowance adds one fault. You can also select any city's sprint directly for practice.

In the packaged game, Thalia cleared all 15 efforts in 68.00 seconds and all eight in the sprint in 49.94 seconds without lengthening. Holding the longer stride throughout the sprint in the simulation took about 41 seconds and incurred 12 faults.

## Course card

Each effort counts a single jump, including each element in a combination. Distances are rounded. The ten venues keep the seven earlier course options. There are 222 efforts across the 20 new layouts.

| Venue | Main round | Jumps | Distance | Allowed | Jump-off | Jumps | Distance | Allowed |
| --- | --- | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| Athens | Attica Cup | 12 | 468 m | 85 s | Laurel sprint | 9 | 314 m | 52 s |
| Aachen | Emperor’s Trophy | 15 | 409 m | 75 s | Kaiser sprint | 8 | 300 m | 50 s |
| Calgary | Foothills Classic | 12 | 418 m | 76 s | Spruce sprint | 9 | 315 m | 52 s |
| Dublin | Liffey Challenge | 15 | 407 m | 74 s | Clover sprint | 8 | 290 m | 48 s |
| Rome | Pine Terrace | 13 | 463 m | 84 s | Borghese sprint | 8 | 294 m | 49 s |
| Paris | Grand Nave | 15 | 426 m | 78 s | Vault sprint | 9 | 325 m | 54 s |
| Monaco | Yacht Club Cup | 15 | 412 m | 75 s | Marina sprint | 9 | 301 m | 50 s |
| Doha | Pearl Classic | 12 | 411 m | 75 s | Moonlit sprint | 9 | 308 m | 51 s |
| Geneva | Palexpo Masters | 15 | 415 m | 76 s | Lac sprint | 9 | 292 m | 48 s |
| London | Chelsea Trophy | 12 | 459 m | 84 s | Thames sprint | 8 | 308 m | 51 s |

The routes vary the order of verticals, spreads, doubles and trebles. Athens, Aachen, Calgary and Dublin also have open water. Some longer rounds cross through the centre. The course geometry still favours four long passes in each main round and three in the sprints. More asymmetric loops, angled combinations and tactical shortcuts would help separate the stops. These are fictional events.

## What changed in the picture

![Matched views of Athens on grass, Monaco on sand and Rome at sunset. The earlier build is on the left.](../evidence/circuit/atmosphere.jpg)

Each pair uses the same schooling replay, camera and simulation tick 748. The earlier build is on the left. The image on the right comes from the current Performance renderer. Compare the depth of the hills beyond the roofs, the contact around the flowers and the changing colour across the turf.

Two short passages from the uploaded films guided this pass. In the competition recording, `horse1.mp4` at 1:09:20–1:09:22, a bay lands behind a pale wing and accelerates into sunlight. The turf has tan areas and the planting has a dark lower edge. In `horse2.mp4` at 0:07–0:08.8 the grey turns right with hills behind the poles and shade under the flowers. These passages were sampled at two frames per second. See [the earlier competition review](grand-prix.md) for broader coverage.

The sky uses a static cloud texture calculated from the venue and sun direction. Three layers of terrain catch different amounts of light. The grass or sand map covers the whole ring. It includes grooming, worn approaches, landing marks and shade under the fence wings and planters. Sand deformation uses the same map coordinates. The WebGL material adds fine colour detail over the larger patches. Compare it against WebGPU on hardware before judging parity.

The current scenery still has repeated sections, simplified trees, flat glass and overly mottled sand. The lighting and character detail need further work to reach the PS5 visual benchmark. The clip is a sequence of rendered gameplay frames at 24 fps. It does not measure interactive frame rate.

## Reproduce the checks

- Run `npm test` for the numerical suite. [Route results](../evidence/circuit/tour.json) list clear times for Thalia, Orion and Sienna, plus each sprint with Thalia lengthening continuously. Each of the other three horses shares one of these riding profiles. Footing changes appearance and contacts. The benchmark times match on grass and sand.
- The suite checks 1,080 possible entries and rides 240 combinations of the new routes, horses and surfaces with Guided assistance. It checks bounds, fence order, clear scores, save restoration, final simulation state and seeking backwards in replay. For the sprint checks the balanced and agile profiles lengthen on straights. The long-stride profile keeps a regular canter. Holding full extension with Thalia incurred 12–24 faults in every sprint. Manual and Expert rides still need playtesting.
- With Vite running on port 5173, run `BASE=http://localhost:5173/ node tests/circuit.mjs`. For the two Cinematic checks add `RICH=1 SITES=4,6` before the command. The six views in Rome and Monaco checked 100 horse bones and 350,000 body triangles. The 34 Performance views across ten venues checked 21 bones and 18,000 triangles.
- Run `BASE=http://localhost:5173/ OUT=../tour-film node tests/tour-film.mjs` to capture 120 frames. Encode with `ffmpeg -framerate 24 -i ../tour-film/%03d.jpg -pix_fmt yuv420p -movflags +faststart tour.mp4`.
- Serve `dist` on port 8008. Set `BASE=http://127.0.0.1:8008/?graphics=gl` when running `node tests/circuit-ui.mjs` and `node tests/tour-ui.mjs`. The first checks course choice and a saved Monaco ride. The second rides Aachen in real time and follows the clear-round button through the sprint and replay.
