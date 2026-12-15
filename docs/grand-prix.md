# Grand Prix · 0.10.10

Open **Grand Prix**, pick a venue, then choose the course, horse and footing. Selecting a new venue restores its suggested footing. Choose **Review round → Enter arena**. On Guided, tap W three times for canter. The line aid uses the same course plan on both surfaces. Use the camera control to switch views. Esc opens the pause menu. Retire after starting to keep an attempt for playback.

Each city opens with a [Masters round of 18–20 efforts](masters.md) and retains its [Classic round and jump-off](tour.md). Finish either main round clear and choose **Ride the jump-off** to carry the same horse and footing into the sprint. You can also practise the sprint directly. The circuit has no season standings. The Athens championship remains under **Competition**. The ten settings are original interpretations of show jumping venues, with common 90 × 120 m rails, shared seating modules and seven reusable courses. Distances, architectural forms, ground plans and events are adapted for the game. The circuit does not represent an official calendar.

| City | Setting | Architecture and light | Suggested footing |
| --- | --- | --- | --- |
| Athens | Markopoulo | Press gallery on raking supports, west canopy, planted bank, paired screens and tall banners | Grass |
| Aachen | Hauptstadion | Peaked cables and twin suspended canopies in high summer light | Grass |
| Calgary | Spruce Meadows | Timber gables and clock towers, low warm sun | Grass |
| Dublin | RDS Main Arena | Scalloped ironwork, green roofs and brick galleries under a pale sky | Grass |
| Rome | Piazza di Siena | Stone arches, ochre facades and umbrella pines in golden light | Grass |
| Paris | Grand Palais | A glass barrel vault with green steel ribs and radial end windows | Sand |
| Monaco | Port Hercule | Terraces, yachts and masts in bright coastal light | Sand |
| Doha | Al Shaqab | Gold-ribbed canopy with illuminated edges at dusk | Sand |
| Geneva | Palexpo | Indoor trusses, suspended light banks and Swiss banners | Sand |
| London | Royal Hospital | Brick wings, cupola and columned porticos under evening light | Sand |

[Compare the ten settings](../evidence/circuit/venues.jpg) and [six horses](../evidence/circuit/horses.jpg). In the horse sheet, read left to right by row for Selene, Mistral, Vesper, Thalia, Orion and Sienna. The venue sheet uses Performance and the horse sheet uses Cinematic. The wide shots use a fixed survey camera for comparison. The portrait shots use the game camera.

Choose a portrait or use the Horse list to change mounts. [Compare current builds](stable.md) and [watch the six horses canter and turn](carriage.md). The earlier horse sheet documents coat colours before the body changes.

Thalia and dapple grey Selene use the balanced profile. Orion and buckskin Mistral use the longer stride. Sienna and seal brown Vesper use the shorter stride. Each pair shares a rider and motion rig. The new colours are painted into a separate geometry attribute in the resting pose, so they stay attached during movement. WebGL 2 adds the hair and sweat pass. The sand grid spans the jumping rail, with pressed impressions, grit and sand impacts. Footing does not alter the simulation's traction coefficients or scoring.

[Compare the first jump at all ten sites](../evidence/circuit/opening-jumps.jpg). The [fence study](wings.md) describes the three Athens designs and the nine additional venue designs.

## Competition film study

The review used direct, sequential frame samples from the two user-supplied MP4 files. The review covered the timeline at intervals and examined selected passages more closely. It was not continuous real-time playback. No footage or broadcast audio is included in the game or this repository.

For horse1.mp4 the overview sampled 00:00–29:59 at one frame per minute, 30:00–1:49:59 at one per two minutes and 1:50:00–1:58:53 at one per minute. These views include sparse early seating, grass banks, a busier evening session under floodlights, changing shadows, the officials' end and spectator cutaways.

| File and time | Requested frame rate | Observations |
| --- | --- | --- |
| horse1 · 1:08:17–1:08:22 | 2.5 fps | A side-on approach and fold with pale blue seats, flags and the sloping pavilion supports visible as the pair leaves the frame. |
| horse1 · 1:19:58.34–1:19:59.94 | 6 fps | In sunlight the highlight travels across the bay's shoulder and hindquarters through the fold. The tail follows the body with a delay. |
| horse1 · 1:27:58–1:28:01 | 2 fps | White round palm planters in front of a shaded rail. As the camera pans, the far side stays bright and the flag line rises above an open stepped stand. |
| horse1 · 1:51:59.25–1:52:01.75 | 5 fps | Head-on night jump over blue rails, warm turf, dark sky and flags above continuous occupied seating. |
| horse2 · 00:13.12–00:14.81 | 6 fps | Chase view of a grey horse. The croup catches light while the turf stays muted. |
| horse2 · 00:18–00:21.2 | 4 fps | Paired pale guide marks bend down the lane. The grey tail crosses the hindquarters as the rider and camera follow the line. |

The [0.10.1 study](markopoulo.md) continues the film review with a daylight pan, the grey horse crossing into shade and two passages under lights. It includes [both surfaces at all ten venues](../evidence/circuit/footing.jpg).

[Timing end](timing-end.md) follows the pan at 1:28:04 into the rail view at 1:28:11. In Athens, look past the first jump from Follow to see the live video board to the left of the yellow control building. The elapsed time and faults appear separately to its right.

## Scenery

[See the outdoor planting and galleries](park.md) and [compare five angles with the earlier build](../evidence/circuit/park.jpg). The [course guide](tour.md) lists all main rounds, sprints and time allowances.

## Verification and next work

Run `npm test` for simulation and save checks, including all 1,080 entry combinations and sand contacts at all four corners. For the visual check, run `npm run dev` and then `BASE=http://localhost:5173/ node tests/circuit.mjs`. Set CHROME to a local Chromium path if needed. The script checks ten scene builds, captures three views per venue plus overhead views in both halls and two more angles in Athens, and reports shader and page errors. The captures use one common pose for coat comparison. A separate compiled browser check entered a Monaco round on sand, retired, reloaded and played the saved Vesper attempt.

Next work includes diversifying floor plans, route shapes and shortcut choices, refining the Athens seating and pavilion proportions against further continuous film passages, varying individual leg proportions and movement, and testing indoor lighting and performance on hardware WebGL and WebGPU. The current distant facades use simple geometry and colours. A circuit standings system, unique horse rigs and full photographic fidelity remain open.
