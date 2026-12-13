# Development review · 0.9.58

[Foreleg loading](elbow.md) compares the chest and elbows on both canter leads. Compression fell when a forefoot was on the ground. During the reach it increased on Cinematic and Balanced. See [remaining work](HANDOFF.md) and [the latest checks](#specification-checklist).

[The landing stride](expression.md) adds movement to the brows, cheeks, lips and jaw of all three riders. The neck follows the head and upper spine. Compare Contact and Recovery in Replays → Elena · Under the visor. All seven visual groups remain open. See the [release notes](release.md).

[Over the first vertical](strain.md) follows Thalia’s neck, shoulder and mane through the jump. At the apex the number of Cinematic edges stretched beyond 150% or compressed below 50% of resting length fell from 14,090 to 7,727. Compression around the elbows still needs work. All seven visual groups remain open. See the [release notes](release.md).

[Under the visor](visor.md) adds a rider close-up to Replays. Follow Elena through the first vertical and switch to Trackside at the same instant. The eyes follow the turn and the eyelids close over the iris. Cinematic on software WebGL now simplifies the venue while retaining the 100-joint horse. All seven visual groups remain open. See the [release notes](release.md).

[The Cinematic horse](rig.md) adds 79 corrective joints to the 21 primary joints and refines the body to 350,000 triangles with 175,002 shared vertices. Choose Settings → Picture & sound → Graphics → Cinematic for close inspection. Performance is faster on software renderers. All seven visual groups remain open. See the [release notes](release.md).

[Hoofbeats and the rider](hoof.md) replaces the dry click on grass, sand and earth with a softer impact and a short roll into the surface. The rider has a new facial profile, shaded eyes and moving lids. Listen to a full round or compare four gaits on the review page. All seven visual groups remain open. See the [release notes](release.md) for the live recording.

[Taking the weight](touch.md) fixes the jump in glove, elbow and bit position as the first foreleg takes weight. In **Replays → The last stride** choose **Moments → Before landing** and watch Balanced and Deep at **0.05×**. All seven visual groups remain open. See the [release notes](release.md) for the live recording.

[The first instant of lift](blend.md) fixes the jump in glove, elbow and bit position between the approach and first flight sample. In **Replays → The last stride** choose **Moments → Before lift** and watch the three approaches at **0.05×**. All seven visual groups remain open. See the [release notes](release.md) for the live recording.

[Following the withers](wrist.md) compares both hands and shoulders through takeoff. The peak change in vertical wrist speed fell by 39% in the stadium and 44% in the field. The visible rein length changes faster for one tick. All seven visual groups remain open. See the [release notes](release.md) for the live recording.

[From briefing to saddle](entry.md) measures entering the schooling ring on the software renderer. After seven seconds on the briefing, the wait after Walk in fell from 3.832 to 0.564 seconds. Immediate entry rose from 6.272 to 6.617 seconds. Each case ran once. All seven visual groups remain open. See the [release notes](release.md) for the live recording.

[The trailing edge](hair.md) follows Thalia from the stands, through landing and over fence 10 at night. Shorter hairs now follow the same bend as the rest of the tail. Each mount has its own tail colour. The 120 matched frames preserve the recorded ride, rider pose and draw counts. All seven visual groups remain open. See the [release notes](release.md) for the live recording.

[Three views of Thalia](locality.md) compares the same 120 frames with a new drawing order for the horse. Only one pixel changed. The median completed stadium draw fell from 101.6 to 91.1 ms. The median at water rose from 111.5 to 117.4 ms. All seven visual groups remain open. See the [release notes](release.md) for the live recording.

[A shallower loop](loop.md) compares the early jump on Thalia in both detail settings. The largest vertical wrist speed change fell by 28% in the stadium and 31% in the field. The peak rein drop fell by 41 and 44 mm respectively. The landing measurements stayed the same. All seven visual groups remain open. See the [release notes](release.md) for the live recording.

[Releasing the reins](soften.md) compares both hands through takeoff and landing. The largest change in visible rein length over a single tick fell from 17.27 to 13.12 mm in the field and from 12.63 to 10.91 mm in the stadium. The shorter stadium landing window showed a small increase. All seven visual groups remain open. See the [release notes](release.md) for the live recording.

[Following the neck](arms.md) shows how the rider’s shoulders rotate independently as Thalia reaches over the first vertical. The largest forward change in shoulder velocity fell by about 41% in the stadium and 42% in the field over 100 landings. The sideways peak increased in the field. All seven visual groups remain open. See the [release notes](release.md) for the latest recorded ride.

### 0.9.43

[Fence four under lights](lantern.md) follows the bay past a silver and gold olive branch. The four banks now show individual lamps. All 120 paired simulation and hoof checks matched. Seven visual groups remain open. See the [release notes](release.md) for the recorded frame intervals.

### 0.9.42

[Turning after landing](settle.md) lets Thalia lean into a turn gradually. Across 100 landings, the largest change in head velocity fell from 2.03 to 0.98 m/s in the stadium and from 2.06 to 1.16 m/s in the field. Seven visual groups remain open. See the [release notes](release.md) for live performance and checks.

### 0.9.41

[Hand to bit](leather.md) follows the reins through 100 landings. The largest one-tick change in midpoint drop fell from 40.90 to 9.82 mm in the stadium and from 37.79 to 9.45 mm in the field. The curve keeps more slack at first contact. Seven visual groups remain open. See the [release notes](release.md) for live performance and checks.

### 0.9.40

[Through the rider’s back](flex.md) compares two levels of detail over 100 landings. The new back motion reduces the peak change in head velocity. Stadium rein length varies more quickly. Seven visual groups remain open. The [release notes](release.md) include performance and verification.

### 0.9.39

[From the grandstand](sight.md) checks both leads and compares 120 frames at the first vertical. A higher side view makes the hind feet easier to distinguish. The standard and rail can still interrupt the line of sight. The [release record](release.md) reports current performance. All seven visual groups remain open.

### 0.9.38

[The tail in flight](wake.md) checks the new motion at 100 landings and compares the side and rear views of the first vertical. Backward replay restored the tail vertices exactly in five windows at both detail levels. Fine strands still flicker against bright sky on software WebGL. The [release record](release.md) reports current performance. All seven visual groups remain open.

### 0.9.37

[Light on the rail](light.md) compares the sun shadow over 120 frames. The movement hashes and hoof contact ticks match. Of 31,334,400 image pixels, 801 changed. Median draw times fell on the approach and landing. Tail times remain variable. The [release record](release.md) reports current performance. All seven visual groups remain open.

### 0.9.36

[Ground in view](draw.md) checks ground visibility and motion across three disciplines. The 120 paired frames matched before compression. Frame times improved on landing but rose on the approach and turn. The [release record](release.md) reports current performance. All seven visual groups remain open.

### 0.9.35

[Following the neck](elastic.md) compares both arms in 100 recorded landings at two detail levels. The largest one-tick elbow angle change fell from 7.24° to 5.05° across the field runs. Peak glove travel rose slightly. The rein path still has a bounded length approximation. The [release record](release.md) reports current performance. All seven visual groups remain open.

### 0.9.34

[Over the irons](receive.md) compares 100 recorded landings in two detail levels. The median peak change in forward head velocity fell from 1.11 to 0.68 m/s per step in the stadium and from 1.27 to 0.96 m/s on the field. The elbows can still look stiff. See the [release record](release.md) for live performance. All seven visual groups remain open.

### 0.9.33

[First contact](sun.md) checks a stationary fence over 32 light positions, 120 landing samples and 96 timed renders per build. The shadow grid stayed aligned and the recorded motion matched. The [live ride](release.md) still runs slowly on the software renderer. Sharper turf shadows show some stepping and all seven visual groups remain open.

### 0.9.32

The [stadium comparison](tiers.md) pairs 120 frames across two cameras. Crowd counts and recorded motion matched. The median completed render took 97.8 ms in the isolated software test, down from 106.4 ms. The worst landing rose to 235.7 ms. The [live round](release.md) still falls short of smooth playback. All seven visual groups remain open.

### 0.9.31

The [gallop study](extension.md) covers six stadium courses, including a late change of pace. The three original sets and wider sweep showed ground support across all sampled launches in revision 15. Rail contacts and results matched revision 14. One filmed approach passed both shoe checks. The hind limbs still overlap briefly, the fastest swing needs review and all seven visual groups remain open. See [the current build](release.md) for the live ride and test conditions.

### 0.9.30

The [stadium study](stance.md) checks 19,000 sampled jumps. Revision 14 retained hind support at launch throughout those sets and preserved the previous competition decisions. The Balanced, Deep and Late lessons use the revised canter. Saved rides retain their original revision. The shoe measurements cover selected windows at two detail levels. Fast swing, leg overlap and all seven visual groups remain open.

### 0.9.29

The [first vertical study](rise.md) covers 115 jumps and one refusal at both detail levels. The rider follows the neck sooner. The largest measured step in early flight fell from 8.01° to 3.54°. Hind support in the recorded Balanced stadium launch remains unresolved. All seven visual groups still need work.

The [push-off study](support.md) adds the last stride to the cross-country review. Revision 13 preserves the 1,185 supported jumps in the standard Expert fixture. All 870 jumps in the original timing sweep and all 1,637 jumps in a second sweep have hind contact at takeoff. Both sweeps include refusals. See reports/retest928.log, reports/shoes928.log and reports/offline928.log. Compare the same ride under both simulation revisions at **review/compare.html#driveRide** or in the game. Use **#fieldRide928** for a live run with audio.

### Prior movement studies

The [heel lift study](breakover.md) compares forefoot support on seven cross-country approaches. Open **review/compare.html#rollRide** for the same stride in two builds and **#fieldRide927** for a separate live ride. The game also has a frame-stepped replay of Orion at fence 5. Reports roll-probe927.log, offline927.log and rig927.log cover the movement, local playback and joint tests. Maximum loaded shoulder travel fell from 212 to 191 mm. The full stride still reaches 214 mm.

The game is playable. The [Expert approach](expert.md) extends the [field stride study](stride.md) to manual requests and changes of pace. Final art and performance acceptance remain open. This index describes which parts of the specification have a working path and where the gaps are. See [acceptance](acceptance.md) for executable checks A–H, [release](release.md) for commands and measurements, and [controls](controls.md) to ride. The [seat study](hips.md) checks the hips, shoulders and hands on the approach and through landing. It includes the limits of the tests.

The [Ditch and fork study](gather.md) adds Expert field coverage for B, C, D, F and H. Step through **review/compare.html#gatherRide**, then use **#fieldRide926** for a separate live keyboard run at fence 20. Reports include approach926.log, late926.log, shoes926.log and legacy926.log. All seven original gaps have a planted hind hoof in the new replay. Revision 12 had 20 unsupported efforts in the wider timing sweep and the shoulder attachment needs more work.

The [foreleg and rider study](fold.md) compares the two cameras at **review/compare.html#foldRide**. The 0.9.25 review includes reports/approach925.log for scoring and hoof contacts and reports/fold925.log for rendered poses, shoe drift, knee motion and reverse seeking. The live ride with sound is at **#fieldRide925**.

For the Expert field approach see [the paired ride study](expert.md), **review/compare.html#expertRide** and **#fieldRide924**. The review archive includes the paired inputs and results in reports/expert924.log, the fence 33 timing sweep in reports/probe924.log and the rendered shoe measurements in reports/shoes924.log. Seven of 1,185 tested efforts still lacked hind support at commitment.

## Specification checklist

| Brief | What to inspect | Remaining work |
| --- | --- | --- |
| 01 · First experience | Start at halt. In Replays → The last stride compare three requests at the same instant. | Steadier movement under load, more anatomical variation and more localized sound. |
| 02 · Priorities | Development release with editable rig, core, browser tests and contact inspector. | A passing simulation run cannot clear the visual review. |
| 03 · Evidence | [Source and access ledger](reference-ledger.md) records measurements and interpretations. | Complete photographic triangulation and match more dated viewpoints. |
| 04 · Scale | 90 × 120 m grass, 40 × 80 m sand, 20 × 60 m test, 5,570 m reference line. | Separate local grounds lack a single surveyed site transform. |
| 05 · Venue | [Grass bank, layered arena boundary, stands and reactions to a dropped pole](terraces.md), [seating, poses and shade](stands.md), entry gate, officials and scoreboard. | The [front rows](salute.md) and [field audience](banks.md) follow the horse. The stands, architecture, vegetation and distant figures remain simplified. |
| 06 · Terrain | [Deforming sand and short grass](footing.md), debris, terrain cells, [wind-driven foliage and contact wakes](groves.md), shared practice and competition groves, cut terrain and dry trail. | The arena ruts have no effect on riding forces. Distant impressions use flat profiles. The field has a separate, limited track history. |
| 07 · Horse | Original bay sculpt with three [body detail levels](elbow.md), [fitted carpal weights](salute.md), distinct fore and hind hooves, open shoes, frog and heels. | Better shoulder, fetlock, sole and underside anatomy. |
| 08 · Appearance | [Directional coat and continuous bridle](coat.md), two lid pairs, independent ear motion, breathing, [jumping carriage](poll.md), bridle, reins, saddle and [articulated tail locks](balance.md) with [a rotating cross section and a delayed sweep](tail.md). | More nuanced eyelid blending, loose hair, sweat clumping and bridle clearance. |
| 09 · Contacts | Support anchors, both leads, an articulated leg solve, event-driven hoofbeats and [contact timelines](shoulder.md) and a [joint inspector](movement.md). | Compare deformations to independent motion references, especially on grades. |
| 10 · Athlete | [Revised rider](rider.md), flexible sleeves and breeches, gaze, [moving fingers, salute and rein transfer](salute.md), different stirrup heights, boot and tread contact, [a later hip opening and landing response](seat.md), [rein hand at field takeoff](push.md). | Rider face, clothing construction, joint shape and weight transfer need work. |
| 11 · Handling | Three pairs, keyboard, standard pad mapping, collection, lead changes, three assistance levels. | Real pad, response time and broad rider testing. |
| 12 · Flight | Effort window, stride adjustment, tuck, lift, [neck extension](reach.md), [hind-leg follow-through and staggered forefoot support on both leads](landing.md). | More distinct motion families and better transition into the bascule. |
| 13 · Judge | Independent contact, rattle, fall, refusal, water and fault events. | Complex collisions with wings, body and rail ends remain approximate. |
| 14 · Stadium | First fence, seven-number school, qualifiers, team scores, finals and jump-off. | Rival scores are modeled. The game does not animate every entrant. |
| 15 · Dressage | Schooling, event test, Grand Prix, Special, Freestyle, movement sheets and music. | Original figure paths and game judging need technical and animation review. |
| 16 · Event | Three disciplines with a second individual stadium test, frozen team scores, field school, ghost and [revised field obstacles](woodwork.md). | The reconstruction uses two scoring planes at a ditch. The bed has visual depth only. |
| 17 · Renderer | WebGL 2 tested. Adapter and first-presentation recovery exercised. | Working hardware WebGPU and parity with WebGL shaders remain unverified. |
| 18 · Lighting | Sunny arena and floodlit stadium with directional shadows. | More convincing night spill, indirect light and grounding. |
| 19 · Materials | Physical materials, procedural textures and detail presets. | Broader surface variation, atmospheric depth, compression and temporal stability. |
| 20 · Replay | Seven riding cameras, an additional Footwork view in replays, a filtered Follow view, movement and decision bookmarks, tick stepping and synchronized comparison. | Check occlusions and abrupt reframing across all tracks. |
| 21 · Sound | [Timed footfalls, pole rebound, surface layers](acoustics.md), [Suno music, crowd, finish and countryside edits](sound.md), audio buses, four-beat calibration and optional vibration. | Field recordings, richer acoustics, controller feedback and timing on real devices. |
| 22 · Product | Ride, Competition, Training, Replays, options, local archive and progress recovery. | Test assistive devices and all small-screen paths. |
| 23 · Core | C++17 at 120 Hz, Emscripten module, versioned inputs, snapshots and old replay support. | Cross-device deterministic portability remains unverified. |
| 24 · Delivery | [Adaptive detail and compact rendering](pace.md), [software WebGL comparison](flow.md), nested static URLs, optional integrity-checked offline install, manifests and reproducible archives. | Hardware profiles, total residency, sustained memory and frame budgets. |
| 25 · Process | The [turn and jump](pace.md) compares 120 matching samples, plus two sets of nine camera views and three live rides. | The shoulder and leg comparison is in the motion review. The night takeoff is now matched across builds. The [turning study](balance.md) checks body roll in both directions. The water study checks spectators. The [seat study](hips.md) adds both leads and the change at tick 320. The rider study checks weight transfer through the landing. The [software test](flow.md) matches the pose through 120 frames. Review sleeve compression, saddle fit and horse shoulder motion next. |
| 26 · Tests | See the A–H table and individual browser and native logs. | Remaining checks appear beside each fixture group. |
| 27 · Handoff | Web, source and review archives with README and licensing. | Private preview is temporary. Retain the web archive for local play. |
