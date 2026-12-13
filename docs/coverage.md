# Development review · 0.9.19

The game is playable. Final art and performance acceptance remain open. This index describes which parts of the specification have a working path and where the gaps are. See [acceptance](acceptance.md) for executable checks A–H, [release](release.md) for commands and measurements, and [controls](controls.md) to ride.

| Brief | What to inspect | Remaining work |
| --- | --- | --- |
| 01 · First experience | Start at halt. In Replays → The last stride compare three requests at the same instant. | Steadier movement under load, more anatomical variation and more localized sound. |
| 02 · Priorities | Development release with editable rig, core, browser tests and contact inspector. | A passing simulation run cannot clear the visual review. |
| 03 · Evidence | [Source and access ledger](reference-ledger.md) records measurements and interpretations. | Complete photographic triangulation and match more dated viewpoints. |
| 04 · Scale | 90 × 120 m grass, 40 × 80 m sand, 20 × 60 m test, 5,570 m reference line. | Separate local grounds lack a single surveyed site transform. |
| 05 · Venue | [Grass bank, layered arena boundary, stands and reactions to a dropped pole](terraces.md), [seating, poses and shade](stands.md), entry gate, officials and scoreboard. | The [front rows](salute.md) and [field audience](banks.md) follow the horse. The stands, architecture, vegetation and distant figures remain simplified. |
| 06 · Terrain | [Deforming sand and short grass](footing.md), debris, terrain cells, [wind-driven foliage and contact wakes](groves.md), shared practice and competition groves, cut terrain and dry trail. | The arena ruts have no effect on riding forces. Distant impressions use flat profiles. The field has a separate, limited track history. |
| 07 · Horse | Original bay sculpt with two mesh densities, [fitted carpal weights](salute.md), distinct fore and hind hooves, open shoes, frog and heels. | Better shoulder, fetlock, sole and underside anatomy. |
| 08 · Appearance | [Directional coat and continuous bridle](coat.md), two lid pairs, independent ear motion, breathing, [jumping carriage](poll.md), bridle, reins, saddle and [articulated tail locks](balance.md) with [a rotating cross section and a delayed sweep](tail.md). | More nuanced eyelid blending, loose hair, sweat clumping and bridle clearance. |
| 09 · Contacts | Support anchors, both leads, an articulated leg solve, event-driven hoofbeats and [contact timelines](shoulder.md) and a [joint inspector](movement.md). | Compare deformations to independent motion references, especially on grades. |
| 10 · Athlete | [Revised rider](rider.md), flexible sleeves and breeches, gaze, [moving fingers, salute and rein transfer](salute.md), different stirrup heights, boot and tread contact, [a later hip opening and landing response](seat.md). | Rider face, clothing construction, joint shape and weight transfer need work. |
| 11 · Handling | Three pairs, keyboard, standard pad mapping, collection, lead changes, three assistance levels. | Real pad, response time and broad rider testing. |
| 12 · Flight | Effort window, stride adjustment, tuck, lift, [neck extension](reach.md), [hind-leg follow-through and staggered forefoot support on both leads](landing.md). | More distinct motion families and better transition into the bascule. |
| 13 · Judge | Independent contact, rattle, fall, refusal, water and fault events. | Complex collisions with wings, body and rail ends remain approximate. |
| 14 · Stadium | First fence, seven-number school, qualifiers, team scores, finals and jump-off. | Rival scores are modeled. The game does not animate every entrant. |
| 15 · Dressage | Schooling, event test, Grand Prix, Special, Freestyle, movement sheets and music. | Original figure paths and game judging need technical and animation review. |
| 16 · Event | Three disciplines with a second individual stadium test, frozen team scores, field school, ghost and [revised field obstacles](woodwork.md). | The reconstruction uses two scoring planes at a ditch. The bed has visual depth only. |
| 17 · Renderer | WebGL 2 tested. Adapter and first-presentation recovery exercised. | Working hardware WebGPU and parity with WebGL shaders remain unverified. |
| 18 · Lighting | Sunny arena and floodlit stadium with directional shadows. | More convincing night spill, indirect light and grounding. |
| 19 · Materials | Physical materials, procedural textures and detail presets. | Broader surface variation, atmospheric depth, compression and temporal stability. |
| 20 · Replay | Six cameras, a filtered Follow view, movement and decision bookmarks, tick stepping and synchronized comparison. | Check occlusions and abrupt reframing across all tracks. |
| 21 · Sound | [Timed footfalls, pole rebound, surface layers](acoustics.md), [Suno music, crowd, finish and countryside edits](sound.md), audio buses, four-beat calibration and optional vibration. | Field recordings, richer acoustics, controller feedback and timing on real devices. |
| 22 · Product | Ride, Competition, Training, Replays, options, local archive and progress recovery. | Test assistive devices and all small-screen paths. |
| 23 · Core | C++17 at 120 Hz, Emscripten module, versioned inputs, snapshots and old replay support. | Cross-device deterministic portability remains unverified. |
| 24 · Delivery | [Adaptive detail and compact rendering](pace.md), [software WebGL comparison](flow.md), nested static URLs, optional integrity-checked offline install, manifests and reproducible archives. | Hardware profiles, total residency, sustained memory and frame budgets. |
| 25 · Process | The [turn and jump](pace.md) compares 120 matching samples, plus two sets of nine camera views and three live rides. | The shoulder and leg comparison is in the motion review. The night takeoff is now matched across builds. The [turning study](balance.md) checks body roll in both directions. The water study checks spectators. The rider study compares twelve poses. The rider study checks weight transfer through the landing. The [software test](flow.md) matches the pose through 120 frames. Review sleeve compression, saddle fit and horse shoulder motion next. |
| 26 · Tests | See the A–H table and individual browser and native logs. | Remaining checks appear beside each fixture group. |
| 27 · Handoff | Web, source and review archives with README and licensing. | Private preview is temporary. Retain the web archive for local play. |
