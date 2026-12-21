# The Last Stride · development handoff

## Resume here

**Development paused at 0.10.471 at the owner's request.** Start from `main`. The [playable release](https://github.com/Sazeri02/equestrian-horsey/commit/27aa36c) came from `codex/arena-realism`, starting from `fd86b17` (0.10.368). The owner requested one agent for this pass. The original 24-hour goal ended early at their request. Wait for a new task before resuming development.

[Run the packaged game](#run-it) · [Changes by version](release.md) · [Visual review](art-review.json) · [Priorities](#work-to-resume-in-priority-order) · [Previous checkpoint](checkpoint-368.md)

This is a Three.js r180 browser game with a TypeScript presentation layer and a deterministic C++ simulation compiled to WebAssembly. The owner wants substantially more lifelike movement, faces, lighting and environments across all ten venues. Modern console visuals are the reference. Hardware performance and final art quality still need independent review.

[Follow camera at the first fence](../evidence/circuit/riding-light-471/arenas.jpg) shows Athens on WebGL 2 above Geneva on WebGPU. Both use the same recorded approach at tick 748. The venues have different lighting and scenery settings, so use these as visual references only.

### What to inspect first

1. **Start with a ride on a physical GPU.** Record browser, adapter, driver, viewport, render scale and quality setting. Compare a cold course load with a warm replay. Record median and 95th percentile frame time during Follow, a tight combination, a camera cut, water, a landing and a floodlit turn. Use the same input and resolution for both renderers. This workspace used Chromium and SwiftShader. Its frame times cannot establish playability on the target hardware.
2. **Check the horse from behind and in profile.** Try Thalia, Sienna and Selene over the Athens Challenge oxer. Compare [the slimmer hindquarters](../evidence/circuit/quarters-370/herd.jpg), [thigh profile](../evidence/circuit/stride-437/thalia.jpg), [hind extension over a spread](../evidence/circuit/spread-429/spread.mp4) and [front-leg fold](../evidence/circuit/carpus-459/radius.jpg). Look for a hard crease or crossing skin in extreme flexion, and a gap or slide between the shoe, ground and print. Check all three detail levels. The posed mesh still has local self-intersections in some folds.
3. **Review the rider at playing distance and then close up.** Compare [skin tone](../evidence/circuit/complexion-465/cheeks.jpg), [nose](../evidence/circuit/bridge-467/turn.jpg), [lashes](../evidence/circuit/lashes-468/blink.png) and [Selene's coat](../evidence/circuit/dapples-469/side.jpg). Look under the visor at a blink and a turn, then watch rein tension and saddle contact in motion. The [cross-country comparison](../evidence/circuit/collection-470/impulse.mp4) isolates lift and touchdown. The [measurements](../evidence/circuit/collection-470/travel.json) cover both routes and both rig sizes.
4. **Review lighting in motion.** Select Cinematic. Move along the stands in Athens, pass under the glass roof in Paris, then compare Geneva indoors and the dressage court. Check whether reflected colour stays on the same side of a rider during a camera cut. Look for halos at silhouettes, shadow transitions at the edge of the moving light camera and reflections that change quality at distance. Recheck all ten venues from riding height before changing shared lighting.

### What shipped in this pass

| Area | Implementation and limits |
| --- | --- |
| Simulation | `sim/ride.cpp`, `web/sim.ts` and `web/run.ts` run at 120 Hz. New rides use revision **21**. Revision 19 moved the mean hind target back another 45 mm to 805 mm behind the body. Revision 20 corrected cross-country flight over slopes. Revision 21 adjusted hind extension for obstacle height and spread. Preserve revision-specific snapshots, the 5–20 compatibility paths and the separate v4 module. |
| Pose and tack | `web/pair.ts` drives the shared rig. Start with `web/conformation.ts`, `web/thigh-roll.ts`, `web/thigh-line.ts`, `web/pectoral.ts` and `web/tendons.ts` for shape. `web/field-load.ts` and `web/pose.ts` smooth the visible trunk and seat over about 83 ms. Across 2,940 samples per model, all four shoe transforms matched the previous build. The shoulder stretches about 1 cm further on takeoff. Keep collision, scoring, sound and print timing tied to the simulation. |
| Face and coat | `web/portrait.ts`, `web/mandible.ts`, `web/dermis.ts`, `web/diffusion.ts`, `web/gpu-face.ts` and `web/skin-light.ts` handle the three faces. `web/coat.ts` and `web/gpu-coat.ts` share `web/dapple.ts` for Selene. Exercise WebGL 2 and WebGPU after a shader change. |
| Global illumination | `web/gallery-bounce.ts` traces first hits through 1 m cells in the static architecture and bakes linear colour into vertex lighting. In Cinematic, `web/riding-light.ts` and `web/gpu-riding-light.ts` transfer that environment to moving subjects. The 47 × 3 × 63 grid stores six directional RGB samples per point. It uses 28 rays per direction and three filtered lookups per shaded point. Static structures and the lit ground contribute. Moving actors and rails do not rebake the volume. Cross-country uses its own sky and terrain lighting. |
| Ray tracing and water | `web/mirror-tree.ts`, `web/looking-glass.ts` and `web/gpu-glass.ts` trace one reflection bounce against selected static triangles for [gallery glass](../evidence/circuit/glass-387/geneva.jpg). Off-camera faces can be visible. [Water](../evidence/circuit/pool-388/athens.jpg) uses separate planar renders that include the moving pair. There is no hardware RT requirement or full-scene path tracer. |
| Occlusion and atmosphere | `web/indirect.ts`, `web/resolve.ts` and `web/gpu-lens.ts` provide Cinematic screen-space ambient occlusion and near-field diffuse colour. These samples depend on visible depth. The [pavilion](../evidence/circuit/bounce-372/pavilion.jpg) and [Paris shafts](../evidence/circuit/airlight-433/paris.jpg) illustrate different passes. `web/airlight.ts` handles volumetric illumination. |
| Venues | Start with `content/circuit.ts`, `web/venue.ts` and `web/scene.ts`. Venue-specific geometry includes Athens, Aachen, Calgary, Dublin, Rome, Paris, Monaco, Doha, Geneva and London. The dressage court and cross-country route have separate footing, scenery and lighting paths. Check sightlines, dropped poles, gate access, repeat seeks and detail changes as well as screenshots. |

### Verification at 0.10.471

- `npm run build` produced the tracked `dist/` package. Manifest ID **42ae4dc8f12d9d8b** covers 71 payloads. `node tools/quality.mjs` validated them and exited 1 because the seven visual reviews for horse, feet, rider, tack, stadium, court and field are still open. Keep those findings separate from the file validation result.
- `tests/riding-light.ts` checks the empty volume, roof attenuation, colour direction and cell boundaries. `tests/riding-light.mjs` showed the same RGB values for WebGL 2 and WebGPU on matte and standard materials. With the source walls outside the view, the red side measured (125, 110, 110), the blue side (110, 110, 125) and the open side (146, 146, 146). The direct-only control stayed unchanged.
- The source replay check in `tests/lighting-ride.mjs` passed for Athens daylight on WebGL 2 and Geneva indoors on WebGPU. In each run, the Follow image at tick 748 matched pixel for pixel after a cut to Portrait at tick 808 and a seek back. Performance across the tour still needs a dedicated hardware run.
- [Selene and the rider under three lighting conditions](../evidence/circuit/riding-light-471/colour.jpg) shows the same pose beside a red wall, in the open and beside a blue wall. This controlled WebGL test uses deliberately saturated panels outside the camera view. Returning to the first location reproduced the first image exactly.
- 21 focused TypeScript tests passed on 0.10.471. These included the new indirect lighting tests, field flight and loading, fence contact, skin and eyelid geometry, coat colours, floodlights and replay compatibility. The browser check for the floodlight rays passed separately. `tests/roundtrip.ts` reproduced archived state digests for revisions 5–20 and rejected snapshots made for a different revision.
- The packaged 0.10.471 game passed `tests/pack.mjs` in Chromium. Fullscreen entry and exit worked. A truncated response and a corrupted file each left zero cached packs. A healthy install created one cache and the game restarted offline.
- The last complete broad regression run was on 0.10.459. Its native scenarios, TypeScript build and 225 TSX invocations completed. The follow-up run on a separate 0.10.470 snapshot passed native checks and type checking. It was stopped during the TypeScript suite when development wound down. For final coverage on the current branch, run the full `npm test` sequence below. It includes one more test for the riding light.

### Reproduce the release checks

For a clean checkout use Node 24, npm, a C++17 compiler and Chromium. `npm ci` installs the pinned libraries. Run the first block from the repository root, then use another terminal in that directory for the second block. The browser tests use the source server. The offline check starts a separate server with its own cache.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

```sh
export BASE=http://127.0.0.1:5173/
export CHROME=/usr/bin/chromium
node --import tsx tests/gallery-bounce.ts
node --import tsx tests/riding-light.ts
node --import tsx tests/field-load.ts
node --import tsx tests/roundtrip.ts
node tests/riding-light.mjs
SITES=0 OUT=../review/day node tests/lighting-ride.mjs
GPU=1 SITES=8 OUT=../review/hall node tests/lighting-ride.mjs
npm test
npm run build
node tests/pack.mjs
node tools/quality.mjs
```

Run browser checks sequentially on software adapters. Additional focused checks include `tests/indirect.mjs`, `tests/mirrors.mjs`, `tests/portrait-studio.mjs`, `tests/coat-views.mjs` and `tests/venue-sightlines.mjs`. Most evidence links above are controlled comparisons from the build named in the directory. Re-render the current source for a new baseline.

For a simulation change, rebuild with `npm run sim` using Emscripten 4.0.15 before testing and packaging. Keep archived inputs and expected digests intact. The normal build does not recompile the simulator. For a new development release, update both package versions, rebuild the tracked distribution, record the manifest digest and accurate findings in `docs/art-review.json`, and update the release notes. Keep private reference footage, scratch exports and local review servers out of the repository.

## Earlier review notes

The following material covers earlier checkpoints through 0.10.368. References to previous teams, goals, model measurements and simulation versions describe those builds. Use the current numbers above when they differ.

### Review at 0.10.368

Watch [the rider after landing and the first lead change](focus.md). Inspect the eye in motion beneath the peak and compare the green-eyed rider in shadow. Check whether the foreleg extension looks right from Trackside when the lead changes close to takeoff. Recheck the marker and coat from Follow with a grey and a chestnut. On a physical GPU record frame times and verify tree tint on the first frame after an abrupt camera turn.

The current evidence uses software rendering. The earlier eight-effort guided WebGPU night ride on 0.10.366 finished clear in 46.10 seconds, with 0.93 submitted frames per second on SwiftShader when run alone. The WebGL run reached 1.41 submitted frames per second. Time the latest build on hardware before judging fluidity. The Auto performance monitor drops intervals longer than 750 ms. Preserve hidden-tab pause and the three-second safety hold when investigating sustained slow draws.

With the tail and hock changes installed, the hock profile check measured minimum clearance of 40.4 mm on the regular mesh and 36.8 mm on Cinematic between the tail and the sphere enclosing each posed joint band. The broader two-lead test uses different protective volumes and poses. Its smallest margin was 6.5 mm. Neither test covers every strand against the full moving leg.

All six agents finished their work and reviews before the pause. They covered horse anatomy, rider and facial performance, movement and IK, architecture and light, course detail and spectators, and sound. If the owner resumes parallel development, start each assignment on the same revision with a separate working copy. Re-run mixed scene tests after integration, especially when lighting changes affect the colour tests or when animal shape changes affect clearance and hair.

### Next ride

1. Start a **new** Athens Challenge with Thalia on grass. Watch fence 12 from Trackside and behind the saddle. In the reference clear ride at 120 simulation ticks per second, tick 14947 is on approach, 15060 is near the apex, 15120 is immediately before landing and 15180 is recovery. Other runs can have different timing.
2. Repeat with **Sienna** (chestnut, mount 2) and **Selene** (dapple grey, mount 3), then sand under floodlights. Follow the line from the tail root through the thigh to the hock. Check both leads, the trailing leg and the moment weight transfers forward. The six [standing views](../evidence/circuit/hind-support-357/herd.jpg) cover the revised stance. [Build 359](thigh-roll.md) shows the two horses gathering before takeoff and after landing. The [coat comparison](coat-edge.md) covers black streaks under the chest in WebGPU. Check the opposite side on a physical GPU and review the lower thigh of both mounts in extension.
3. Compare with the original uploads, which remain outside Git. In `horse1.mp4`, watch 6051.55–6057.55 s for the chestnut, 6157.55–6161.85 s for the bay landing, and 6174.12–6180.62 s for the turn and extension. In `horse2.mp4`, use 49.55–58.55 s for hind-leg separation behind the rider and 75.55–79.65 s for weight transfer. For the next arena and rider review, `horse1.mp4` at 6181–6194 s shows visor shadow and supporters lifting a flag, followed by a moving rider close-up around 6199–6202 s.

### What to preserve

- [Build 357](hind-support.md) moved the mean ground target of the hind feet from 710 to 760 mm behind the body origin. This was a visual judgement. The standing hocks moved 34–35 mm and the stifles 21–24 mm through IK. Keep the five-centimetre adjustment and segment lengths as the baseline. New rides use simulation revision 18. Archived inputs from 5–17 retain their own revisions and version 4 has a separate module. Old rides can show the earlier stance.
- [Build 358](thigh-line.md) softened the dark crease in `web/guard.ts` and refined the skin fold in `web/stifle.ts`. Moving the resting mesh up under the rump increased compression. The stronger correction also increased stretching in motion. Start with a pose-dependent change to the skin if the outline still needs work. Keep the shoe anchored and compare both extreme compression and stretch against the [358 table](thigh-line.md#checks). Those poses informed the fit, so use other mounts and efforts for independent checks.
- Recheck the 205-joint Cinematic horse, the lighter models, rein and saddle contact, hoofprint and sound timing, and saved rides. Keep the Athens competition, Grand Prix and other modes playable. The broader priorities below include the ten venues, lighting, surface detail, audio, input, performance and save durability.

### Baseline through build 358

- The 358 production build succeeded. The 49 packaged files passed size and hash checks. `node tests/pack.mjs` rejected truncated and corrupted downloads, verified a healthy copy and restarted offline in Chromium. `node tools/quality.mjs` still exits 1 for horse, feet, rider, tack, stadium, court and field. Keep this visual review open.
- On 357, the revision comparison covered 526,095 ticks and 648 efforts. The six archived rig runs passed after measuring the rigid shoe separately from pastern flex. [Ten-course measurements](../evidence/circuit/hind-support-357/gaskin18.json) cover 32,274 airborne hind-leg samples. The original `tests/gaskin.mjs` pins revision 17. The recorded run used the same script with its version constant set to 18.
- On 358, eleven targeted anatomy and coat checks passed. The strain checks covered 132 Schooling, 198 Challenge and 616 additional poses per detail level. The straight support check passed across five gaits from halt to gallop. Run the full `npm test` suite on resumption. The final checkpoint used focused tests.
- [Capture data](../evidence/circuit/thigh-line-358/captures.json) contains the 15 matched side samples and two 15-frame Trackside passes on grass by day and sand at night. The 357 and 358 comparisons matched heading, score, draw calls and triangles. Repeating the side capture from the 358 checkout reproduced all 15 PNG files byte for byte on the same software renderer. These software renders establish a visual baseline. They cannot establish real-time frame pacing or console quality.

### Repeat the hind-leg checks

Use the source server and environment variables in [Repeat the checks](#repeat-the-checks). Run these from the repository root. The inspection camera in `tests/hind-profile.mjs` uses Balanced detail with reduced scenery. It writes 15 PNGs and `draw.json` for the bay on grass. Adding `GPU=1` switches to WebGPU and floodlit sand. The two Trackside films in the evidence folder use the gameplay camera.

```sh
mkdir -p ../review
node_modules/.bin/tsx tests/hind-support.ts
node_modules/.bin/tsx tests/thigh.ts
OUT=../review/hind-profile node tests/hind-profile.mjs
node tests/extension-shoes.mjs
HAUNCH=1 node tests/strain.mjs > ../review/school.json
node tests/haunch.mjs > ../review/challenge.json
node tests/haunch-check.mjs ../review/school.json ../review/challenge.json
DETAILED=1 OTHER_VENUES=1 node tests/haunch.mjs > ../review/other.json
```

For a different horse, use the second argument to `window.prepare` in the inspection script. Find that ride's water effort from its event index and compare equivalent phases of flight before reusing any fixed ticks. The source server is unnecessary for `node tests/pack.mjs`, which starts a disposable server for `dist/`.

### Next checks

1. **Get a hardware baseline.** Ride the first schooling fence, then Athens Challenge on grass with the bay. Save a chase view and a trackside angle through fence 11, near replay tick 13151 in the guided clear round. Repeat on sand. Check the rider's hands, the support of each hind hoof and the lift into the gate. Try an early aid, a late aid and a refusal. The [takeoff measurement](hind-push.md) covers clear efforts. Record native frame times and input response through an entire round on both graphics backends before increasing detail.
2. **Check rein contact.** Compare the [old profile](../evidence/circuit/bit-223/0_35_1.jpg) with [the moving lip and chin](bit-response.md). Try oblique views from both sides and compare the amount of movement in collection and recovery.
3. **Review the environment in motion.** Check sun and shade across the arena, distant hills against the skyline and material detail on the approach. Compare horse1.mp4 for broadcast lighting and horse2.mp4 for what remains readable behind the rider.
4. **Return to the full ride.** Judge at normal speed and playing distance. Compare changes through a complete technical line, a rollback and a landing. Review grass wear, sand relief, crowd repetition, distant ridge lighting and the rider's eyes in shadow. Listen to the walk and canter in the full mix on speakers and headphones. Preserve the [four selected Suno sources](sound.md) and prior spending limits. This handoff authorizes no additional spending.

### Repeat the checks

Serve the sources for these diagnostics. The packaged version can be played without installing dependencies. For a clean development checkout use Node 24, npm, Chromium and a C++ compiler. See [release notes](release.md) for the simulation toolchain. Use separate terminals for the server and checks.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

```sh
export BASE=http://127.0.0.1:5173/
export CHROME=/usr/bin/chromium
mkdir -p ../review
node_modules/.bin/tsx tests/lips.ts
BIT=1 MOUNTS=0 OUT=../review/bit node tests/muzzle-views.mjs
BIT=1 ROLL=1 MOUNTS=0 OUT=../review/bit-roll node tests/muzzle-views.mjs
node tests/launch-rise.mjs
VERSION=recovery node tests/landings.mjs --recovery
VERSION=baseline node tests/takeoff.mjs
node tests/rig-motion.mjs
TIMING=1 GL=1 OUT=../review/gl node tests/present-ride.mjs
TIMING=1 GL=0 OUT=../review/gpu node tests/present-ride.mjs
```

The optional `BIT=1` camera includes the lower lip and bit ring. The default camera still tracks the nostril. `TIMING=1` instruments the Vite response for the test browser only. It requires the current display code in `web/main.ts`. Omit it for a packaged build. The metric counts game draw submissions per second during the ride. Browser animation callbacks can be much more frequent. Both automated paths use SwiftShader.

### Earlier verification notes

Builds 0.10.238 through 0.10.240 passed the planting tests and water views on both rendering paths. On 0.10.240 the liner starts 1 mm outside the marked width. The 14.8 mm minimum applies to the other bank geometry. See [the low angle](liner.md) for remaining issues.

The full `npm test` suite passed on 0.10.235. On 0.10.236 fourteen WebGL 2 comparisons matched pixel for pixel. On 0.10.237 the wings, pole release and Athens riding checks passed, including software renders on WebGL 2 and WebGPU. Recheck the full suite after the next change. There is still no hardware sign-off.

The full `npm test` suite passed on 0.10.225. The ridge update passed the weather, visibility and sky lighting tests. For 0.10.227 the harrow, track wear, sward and sand checks passed along with four Monaco views in each of WebGL 2 and WebGPU. These are software renders. The [tail recovery check](tail-recovery.md) passed across 100 recorded landings. The historical peak check below still fails on 49 of them. Compare both before changing the flick. [Watch the landing](../evidence/circuit/tail-recovery.mp4).

### Baseline at 0.10.223

- The production build succeeded. The 21-effort rise test, 277 paired poses, 30 exact replay seeks, Cinematic rig checks and lip surface test passed. Both keyboard rides cleared fence 1 at 3.67 s and finished at 6.50 s with zero faults. Two software runs per backend measured 1.65–1.80 WebGL 2 and 0.70–0.92 WebGPU draw submissions per second at 720 × 405. The replay clip is sampled offline. Native GPU throughput remains unknown.
- Run `npm test` and `npm run build` before shipping the next change. Run `node tools/quality.mjs` separately. All 49 payloads validate. Exit 1 still flags horse, feet, rider, tack, stadium, court and field for visual review.
- **Known failure reproduced on 0.10.223.** Run `VERSION=baseline node tests/landings.mjs --check`. Across [100 recorded landings](../evidence/circuit/landing-223.json), 48 tail peaks exceeded the old trailing limit and eight occurred on tick 12, one tick earlier than allowed. The two groups overlap. In total 49 landings missed one or both limits. The highest tip rose 0.3445 m above the dock. Inspect the motion against horse1.mp4 at 4812.1–4814.1 and 5137.25–5137.75 before changing the animation or acceptance limits. The more expressive tail can rise in real footage. Its timing and range need a visual check.

The earlier cloud workspace had under 300 MB free at handoff. Use a fresh workspace or verify free space before capturing video. The repository contains the playable build, source and selected evidence. Scratch copies, local caches and the two private reference files are excluded.

## Build history

Builds **0.10.369–0.10.471** are covered in the [release history](release.md) and the [current handoff](#resume-here).

Build **0.10.368** includes [side-by-side films of the eyes and forefeet](focus.md), a sound comparison and tree visibility checks. Inspect both lighting paths and a quick turn into the shade.

Build **0.10.367** includes [close views of the raised shoe and audio comparisons](bearing.md). Inspect the first combination and listen through the transition into trot.

Build **0.10.366** includes [the sunlit rail, rolling gallop and rider after landing](press-shadow.md). Inspect the changing coat reflections, the flags and the follow-through at the next jump.

Build **0.10.365** includes [the fast triple and gallop recordings](gather.md). Review the tail as the rider gathers, compare flag cloth on the shaded side of 1A and inspect the boundary of the pavilion shadow.

Build **0.10.364** includes [moving views of turf and sand](diagonal-light.md). Check that the highlights stay on the footing during turns, especially under grazing light.

Build **0.10.363** includes [a slow-motion lead change and the grass recording](flying-change.md). Check the hock outline in the next stride and watch the horse settle between closely spaced obstacles.

Build **0.10.362** includes [landing footage, the distant ridges and audio comparisons](landing-light.md). Check the quicker changes of lead, the dark muzzle and the canter rhythm beside the stands.

Build **0.10.361** adds [fine surface relief](grain-relief.md) on the two detailed settings. Look for crawling highlights around the toe when panning low across a print.

Build **0.10.360** corrects [the sheen at grazing angles](coat-edge.md). Check the view from the opposite side under different light.

Build **0.10.359** follows [the thigh through collection](thigh-roll.md). Review the black edge on the grey under floodlights.

Build **0.10.358** blends [the thigh into the gaskin](thigh-line.md). Review the outline of the hindquarters on the grey and chestnut in a full jump.

Build **0.10.357** moves [hind support back by 50 mm](hind-support.md) in revision 18. Check hock angles in motion on the other mounts.

Build **0.10.356** moves [the lower hamstrings with the hock](sweep.md). Check hind support in profile.

Build **0.10.355** restores [warmth in the night bay](umber.md). Check the line of the hindquarters during collection.

Build **0.10.354** projects [the horse and rider under the secondary banks](beam.md). Compare dark bay pigment on a turn.

Build **0.10.353** adds [camera-dependent slot detail](sockets.md). Review lighting from the secondary masts in Athens.

Build **0.10.352** adds [shoe-shaped contact shadows](bearing.md). Check the cost of distant slots and the footprint of the secondary floodlights.

Build **0.10.351** adds [adjustable standards](standards.md). Check ground contact under the horse and distant slot cost.

Build **0.10.350** adds [contact shading at the fence](contact-shade.md). Inspect the clearance between painted poles and uprights.

Build **0.10.349** adds [wear on the falling poles](enamel.md). Check depth at panel joins, the foot of the wings and under fixed rails.

Build **0.10.348** eases [compression around the stifle](tuck.md). Check the joint under side lighting and through combinations on other horses.

Build **0.10.347** adds [fine grass detail at hoof level](short-cuttings.md). Check compression where the upper hind leg folds into the body.

Build **0.10.346** checks [the join at the hoof wall](hoof-fringe.md). Review the flat patches between nearby grass clumps.

Build **0.10.345** checks [shoe contact through a turn](turn-support.md). Inspect the join between the pastern and the hoof.

Build **0.10.344** checks [blade shape in motion](grass-shoots.md). Inspect shoe rotation during tight turns.

Build **0.10.343** checks [hoof texture and shoe contact](horn-growth.md). Inspect blade silhouette and the edge of the coronet.

Build **0.10.342** checks [worn grass at hoof height](turf-roots.md). Inspect the pastern and shoe in Footwork.

Build **0.10.341** compares [floodlights from the saddle](mast-haze.md). Match live grass length to the worn patches.

Build **0.10.340** compares [grass through takeoff](torn-grass.md). Review the light around the far floodlights.

Build **0.10.339** compares [Sienna’s bonnet](fly-bonnet.md) from the saddle and above the brow. Check the grass below the takeoff.

Build **0.10.338** compares [the jacket in flight](jacket-gathers.md) over the first fence. Fit the chestnut’s ear covers and brow.

Build **0.10.337** compares [sand tracks](canter-marks.md) in Follow on both renderers. Inspect the coat as the rider folds.

Build **0.10.336** compares [terrace lighting](tier-fill.md) in the stands and on a mounted pass. Inspect sand through the second Schooling bend.

Build **0.10.335** shows [two supporters carrying a flag](brazil-stand.md). Compare the light on the spectators with the competition cutaway.

Build **0.10.334** compares [the rolled visor](compact-peak.md). Check the stands and supporters at the finish.

Build **0.10.333** checks [the helmet binding](helmet-silks.md). Review the curved peak on the compact model.

Build **0.10.332** checks [motion in the stands](trackside-pan.md). Review the helmet and its shadow in Close-up.

Build **0.10.331** checks the [inside of the thigh](hind-fold.md) across ten venues. Watch the background pan from Trackside next.

Build **0.10.330** compares [the grey over an oxer](shelter-coat.md). Check the transition between thigh and gaskin, especially in profile.

Build **0.10.329** checks [the floodlit ring](bank-footing.md) in guided rounds. Profile arena setup and measure input latency on a physical GPU.

Build **0.10.328** checks [fence numbers](number-blocks.md) on both surfaces. Review shadows around the wings on floodlit sand.

Build **0.10.327** checks the [orange spread](anthemion.md) against the competition footage. Review the number board on both surfaces.

Build **0.10.326** checks [the flank and shoulder](compact-shape.md) on six horses. Review the moving silhouette from behind.

Build **0.10.325** compares [the bay coat in daylight](sleek.md) through takeoff and landing. Look for a broad, uniform shine on the chest.

Build **0.10.324** compares [gallery visibility](shell.md) with independent browser frames. Use the same timing for any new seek tests.

Build **0.10.323** checks [the west stand](eaves.md) through a rail strike on both renderers. Check the bracing in the night replay and the seats at low sun.

Build **0.10.322** checks [a rail down](timber.md) with sound on both renderers. Check it again with full stadium ambience.

Build **0.10.321** compares [the eyes under the visor](eyelids.md) in the landing sequence. Check the transition to the next blink in daylight.

Build **0.10.320** compares [the turf from the saddle and the side](floodlit-grass.md). Inspect the takeoff patches at full resolution.

Build **0.10.319** checks [the full WebGPU scenery](azimuth.md) in motion. Time the main pass and index updates on hardware.

Build **0.10.318** compares [the landing breath](exhale.md) in the close camera. Inspect the moving chin strap from below.

Build **0.10.317** compares [the sky over the first fence](dusk.md) in the saddle view. Check the dark gradient for banding on a physical display.

Build **0.10.316** compares [Selene in a tight turn](corner.md) on both renderers. Inspect the hands with stronger collection aids.

Build **0.10.315** checks [the worked line through 1B](ochre.md). Check the sand again in direct sunlight and time course loading.

Build **0.10.314** compares [the Athens shadow masks](beam.md) through 1B. Check the full-resolution mask in a low side view.

Build **0.10.313** compares [Selene in a turn](pearl.md) on both renderers. Check the neck and shoulder in hard daylight next.

Build **0.10.312** checks [grass contacts and toe releases](grass-steps.md) on the walk and canter. Listen with crowd ambience and effects mixed together.

Build **0.10.311** checks [the grey under floodlights](light-locks.md). Look for dark streaks during the bend and bright edges against the sky.

Build **0.10.310** checks [the jaw and upper lip](stubble.md) under the helmet. Inspect the chin strap as Marcus looks down.

Build **0.10.309** checks [the feet of the pots](pot-contact.md) beside 10A on sand. Inspect the right tower on the turn away.

Build **0.10.308** checks [the crowd’s flags](cloth.md) on both renderers. Profile CPU cloth work in the busiest stands on hardware.

Build **0.10.307** follows the [cream double](myrtle.md) from the Follow camera. Inspect colour and leaf shimmer in daylight.

Build **0.10.306** checks the [returning spiral](volute.md) on the approach to 4A and 4B. Inspect the foot in deep shadow.

Build **0.10.305** checks [visibility on WebGPU](horizon.md) as the camera turns. Time the full round and the cost of index uploads on hardware.

Build **0.10.304** follows [the helmet trim](ribbon.md) through takeoff and recovery. Check the front of the shell against the peak at long range.

Build **0.10.303** checks [the cost of shaping the tail](lock-work.md) against the previous motion.

Build **0.10.302** checks [the reaction of the first rows](lean.md). Scrub from impact to recovery and back.

Build **0.10.301** updates [the full night grass material](leaves.md). Check the track where the blades end and the scanned bed begins.

Build **0.10.300** adjusts [grass colour in Athens under lights](olive.md). Compare the ground at the far rail and under the horse.

Build **0.10.299** checks [the night floodlight rays](rays.md). Watch the rider pass in front of the centre of the glow.

Build **0.10.298** checks [the panning cameras under lights](shutter.md). Look for separation between the horse and the far side of the ring.

Build **0.10.297** checks [the grey tail against the night stands](flax.md). Compare its outline against the rails and sky.

Build **0.10.296** changes [the grey mare’s tail in the canter](canter-tail.md). Watch the delay from the dock to the ends.

Build **0.10.295** refines [spectators in the upper banks](faces.md). Check the face at the base of the cap.

Build **0.10.294** adds [a response to the last landing](applause.md). Watch the hands in the upper seats.

Build **0.10.293** adjusts [the helmet and the shadow on the rider](hat.md). Check the shade over the eyelids in side light.

Build **0.10.292** adds the [pergola oxer](pergola.md). Inspect the leaves in motion at higher resolutions and check the pots from the return line.

Build **0.10.291** adds [shorter cypress branches](spire.md). Inspect thin foliage at a distance and on the skyline in the outdoor parks.

Build **0.10.290** adds [local reflections at the water crossings](ford.md). Check the bank at grazing angles and the shift in highlights during a turn.

Build **0.10.289** tunes [the curve of the tail over bigger fences](crest.md). Inspect loose hair and motion through changes of lead.

Build **0.10.288** adds the [village vertical](gables.md) with stepped shutters and blue poles. Inspect distant roof edges in motion on hardware.

Build **0.10.287** adds [directional ear hair](pinna.md) in the mounted camera. Check high resolution filtering on hardware.

Build **0.10.286** separates [dark hair from shoulder highlights](sable.md) on Thalia under the Athens banks. Check the same horse on a calibrated HDR display.

Build **0.10.285** shares the [moving bank shadows](banks.md) across renderers. Profile the mask update on a physical GPU.

Build **0.10.284** adds a [gravel drain](enamel.md) and shaded posts beside the Athens press lane. Check the rail profile in grazing light.

Build **0.10.283** breaks up the [highlight over the crest](comb.md). Check the thin strands at native speed.

Build **0.10.282** rolls the [coloured collars](colours.md) into the shoulder. Inspect the nape and chest at close range.

Build **0.10.281** includes [braced floodlight banks](crosshead.md). Compare the amber halo between renderers on hardware.

Build **0.10.280** shows a [warm moon over the end boards](final-sky.md) at night in Athens. Check native HDR and mast glare in motion.

Build **0.10.279** draws the [sleeve head](sleeve-head.md) into the jacket. Check the underarm at full extension and low angles.

Build **0.10.278** blocks [sunlight under the grandstand](roof-grass.md) on daytime Athens grass. Review the darker edge from ground level on hardware.

Build **0.10.277** gives [spectators with cameras](crowd-optics.md) solid arms and recessed glass. Inspect distant transitions during lateral tracking.

Build **0.10.276** uses [palms in timber tubs](combination-palms.md) to mark Athens combinations. Review variation and shadows at riding distance.

Build **0.10.275** adds a [folded stock](stock-fold.md) with a tucked pin. Check the shoulder and lapel in profile.

Build **0.10.274** shares [helmet shade across the jaw](jaw-light.md). Inspect the collar under moving lights and in profile.

Build **0.10.273** adds [prior hoof tracks at fences](prior-strides.md). Inspect spacing through short combinations and lighting in the shade.

Build **0.10.272** links [the heel mark to the spray](heel-release.md). Check visibility in the riding cameras and CPU time at the end of long rounds.

Build **0.10.271** adjusts [the bend at the hock](flight-hocks.md) over rails. Check the crease in the outer thigh on the grey during the fold.

Build **0.10.270** varies [head carriage in flight](flight-jaw.md) on six mounts. Inspect how the hind legs fold against the quarters in profile.

Build **0.10.269** includes [a fishing boat vertical](caique.md). Check the nose angle and rein release in flight against the broadcast side view.

Build **0.10.268** moves [the finest ends of the tail](tail-tips.md) into the translucent hair pass. Review overlapping hair and shadow shape in side light on hardware.

Build **0.10.267** tracks [the ground and shadows on the video board](relay-floor.md). Check legibility in motion and measure the texture updates on hardware.

Build **0.10.266** moves [the audience behind the horse on the video board](relay-stand.md). Check the ground, especially when the forefeet land.

Build **0.10.265** raises [the Portrait camera over the near palms](pool-camera.md) in Athens. Check camera motion in a full round, including offsets and unusually wide turns.

Build **0.10.264** uses [the original horse triangles on the arena video feed](video-board.md). Compare the small screen during turns and on hardware. Check the near palms on the way into water.

Build **0.10.263** changes [the open water planting](palms.md). Check foreground fronds in Portrait and profile the video board during the opening combination.

Build **0.10.262** changes [the canter and recovery seat](light-seat.md). Profile compact rendering through the first combination and revisit the rider’s shoulders from behind.

Build **0.10.261** extends [the Athens canopy shadow](terrace-light.md) into the crowd. Check how the rider follows the horse between fences against horse1.mp4 around 5494–5496 seconds.

Build **0.10.260** gives the rider [a moving split hem on descent](flying-coat.md). Check the sunlit grandstand and colour of spectators against horse1.mp4 around 5497–5500 seconds.

Build **0.10.259** refines [the fold above the gaskin](thigh-motion.md). Inspect the rider’s coat during flight near 5493.35 s of horse1.mp4, especially how the vent rises before landing.

Build **0.10.258** adds [translucent hoof spray](water-spray.md) in arenas and cross-country. Inspect the fold between the rump and gaskin on landing.

Build **0.10.257** moves [light across the pool floor](pool-light.md). Next address the heavy droplets visible after hoof contact.

Build **0.10.256** extends [the grandstand shadow](running-rail.md) to the perimeter. Inspect the water jump for flat colour and missing reflections.

Build **0.10.255** refines [the bit](snaffle.md). Check how the bright perimeter rail meets the grandstand shadow after fence two on Aegean lines.

Build **0.10.254** fits [the hair behind the ears](swept-hair.md). Next inspect the steel and leather fittings at the horse’s mouth during a change of rein contact.

Build **0.10.253** updates [the helmet straps](helmet-strap.md). Study the hair behind the ear in profile and from the chase camera.

Build **0.10.252** updates [skin detail on the rider](skin-detail.md). Inspect the profile and the helmet harness beside the ear and under the chin.

Build **0.10.251** changes [eye shading through a blink](rider-iris.md). Look for square marks on the cheekbones and nose bridge at close range.

Build **0.10.250** changes [the placement of grass roots](grass-roots.md). Inspect the eyelid and lower lash line across a complete blink in Close-up around tick 441 of the balanced lesson.

Build **0.10.249** matches [individual grass blades](sunlit-leaves.md) to the field. Check the empty patches near the camera at tick 738 on the schooling course.

Build **0.10.248** adds [a grazing response to sunlit turf](sunlit-grass.md). Inspect the colour of the individual leaves near the hooves against this field in both renderers.

Build **0.10.247** refines [spectators at replay zoom](crowd-faces.md). Compare the grass at a low angle with the sun to the side and in front of the rider around 5422–5426 seconds in horse1.mp4. Watch for excess light inside the covered strip.

Build **0.10.246** adds [Danish supporters in Athens](danish-flags.md). Review the upper tier at a long focal length. Improve the square faces and cap brims while keeping the head pivots, arm silhouettes and seat counts intact.

Build **0.10.245** changes [how the tail spreads at landing](free-locks.md). Watch the Danish spectators around 5403–5407 seconds in horse1.mp4 and compare against the Athens supporters. Review the pointed locks against bright rails.

Build **0.10.244** adjusts [daylight above the Athens stands](attica-sky.md). The raised tail reads as hard parallel streaks against the new sky. Compare to the bay at the shaded combination, 5396–5399 seconds of horse1.mp4. Check preparation cost on real hardware.

Build **0.10.243** adds [a landing response to the jacket](jacket-motion.md). Check the sky over the Athens grass at 5390–5396 seconds in horse1.mp4 and inspect how the tail separates against it. Keep testing horse and rider contact in close shots.

Build **0.10.242** revises [the outer hamstrings in flight](outer-thigh.md). Check the coat tails of the rider through landing against horse1.mp4 around 5388–5391 s. Inspect front and rear lighting on the other mounts and measure hardware performance.

Build **0.10.241** revises [the detailed coat under direct light](hair-light.md). Check the point at the back of the thigh during tuck on Athens Challenge 7, especially ticks 6845 and 6870. Measure local skin strain, verify the opposite lead and time the rendering on hardware.

Build **0.10.240** closes [the grass gaps under the water banks](liner.md). Compare the coat under a low backlight and at normal speed over Athens Challenge 7. Check frame times on a physical GPU.

Build **0.10.239** adds [shaded seams, surface relief and plants at the open water](limestone.md). Review the reflection of the banks and the white boards at speed. Check the backlit landing over the white arches and compare both renderers on hardware.

Build **0.10.238** adds [leaf movement and trunk detail at the Athens water jump](palm-wind.md). Check the bank stones and wet seams under direct sun. Review flag detail during a pan and measure frame pacing on hardware.

Build **0.10.237** distinguishes [the first and second elements of the Athens double](ionic-waves.md). Check how the trackside camera pans past the flags and spectators, then measure frame pacing on a physical GPU.

Build **0.10.236** reduces [off-screen sky and flag submissions](sky-flag-view.md). Check frame pacing on hardware, then review the blue and orange double in Athens.

Build **0.10.235** models [diffuse shade beneath the horse](body-light.md). Review the full ride on hardware and check distant scenery cost on the chase camera.

Build **0.10.234** includes [canter rein contact](canter-contact.md). Check Mistral at speed and inspect how well the horse sits in the light as it crosses the grandstand shadow.

Build **0.10.233** includes the [rider’s landing release](landing-hands.md). Look next at the reins, hand height and head carriage as the pair comes into the turn.

Build **0.10.232** includes [the revised grey tail and landing clip](silver-tail.md). Review rider posture on descent and first support.

Build **0.10.231** includes [Selene’s new coat](selene.md). Review the tail against the white rails and under evening lights.

Build **0.10.230** includes the [grass shadow correction](blade-light.md). Recheck the turn at full speed under the roof on hardware.

Build **0.10.229** includes the [Athens shade transition](roof-light.md). Check the grass tips under the horse as it leaves the shade.

Build **0.10.228** includes [cloth draped over the Athens guardrail](rail-flags.md). Check it from the saddle and compare crowd lighting with the broadcast.

Build **0.10.227** includes [sand under repeated traffic](sand-lines.md). Compare both renderers through a rollback and landing.

Build **0.10.226** includes [matched views of three skylines](ridge-sun.md). Check a long pan along the open sides.

Build **0.10.225** includes [matched turf comparisons](managed-turf.md). Check the transition into canopy shade and scuffs on tight turns.

Build **0.10.224** includes [the response to rein contact](bit-response.md). Inspect the muzzle from both sides, especially where the ring meets the lip.

Build **0.10.223** includes [a close view of takeoff](hind-push.md). Review late aids, refusals and muzzle contact.

Build **0.10.222** shows [the first stride away](rebalance.md). Check the abrupt vertical acceleration in takeoff from combinations.

Build **0.10.221** adds [the courtyard gate](courtyard.md). Check the first stride after fence 11 in Challenge.

Build **0.10.220** damps [the late rasp on turf](turf-brush.md). Check the full mix through speakers.

Build **0.10.219** damps [the sand impact and buckle](dry-grit.md). Listen on speakers in the covered hall and check the walking release on grass.

Build **0.10.218** refines [the moving eyelid](waterline.md). Verify gaze and catchlights from broadcast distance.

Build **0.10.217** reshapes [the rider’s lip profile](resting.md). Review the corners in a landing exhale and check under-eye shading.

Build **0.10.216** separates [short roots from moving hair](browband.md). Check sorting against the tack and ears in backlight.

Build **0.10.215** reworks [wind at the timing end](gust.md). Check the far skyline from the saddle and the fabric under floodlights.

Build **0.10.214** reduces [grass update cost](grass-cost.md). Profile the whole scene when walking on hardware.

Build **0.10.213** changes [grass compression and recoil](yield.md). Check slow walks for CPU cost and compare the two scenery densities.

Build **0.10.212** changes the [timing matrix](amber-clock.md). Inspect the digits from both ends of the arena under glare.

Build **0.10.211** fits [spectators to the hillside](onlookers.md). Inspect contact on distant tiles, shoe depth and the transition between crowd models.

Build **0.10.210** adjusts [the Performance coat](withers.md). Check sheen under floodlights and motion over the shoulder in all six colours.

Build **0.10.209** changes [WebGPU shadow filtering](shadow-steps.md). Check moving rail shadows, the highlight ahead of the saddle and sharp contact under the shoe.

Build **0.10.208** changes [the loose mane](locks.md) on both detail settings. Review the part near the poll, the light at the withers and sorting against the reins.

Build **0.10.207** fits [nail ends](clinch.md) to the actual hoof slope. Inspect glints and the abrupt join at the heel in motion.

Build **0.10.206** adds [landing pressure on sand](sand-load.md). Check the bright edge at the toe, longer rides and the change to a distant flat print.

Build **0.10.205** reduces [ground geometry in Performance mode](ground-frame.md) on WebGPU. Test frame pacing, sharp turns and footprint borders on a physical GPU.

Build **0.10.204** repairs [streamed ditch openings](field-cut.md) on WebGPU. Inspect the return trip, earthy edges and contrast at distance.

Build **0.10.203** gives [the new hem](drape.md) a narrower cut and carries the lumbar rotation through the waist. Check the dark notch at the vent and the tailoring at the shoulder.

Build **0.10.202** fits [the coat and fastenings](sleeve.md) to the rider. Check the jacket hem and the transition between shoulder and sleeve in motion.

Build **0.10.201** adds [independent turns on the viewing decks](guests.md). Check repeated gestures, contact shadows and silhouette stability.

Build **0.10.200** adds [viewing platforms beside the entrance](entrance.md). Inspect the standing figures and shadows at the narrow end.

Build **0.10.199** matches [dry grass and blade height](summer.md) across changes of course and mount. Inspect the cut and shadow transitions at speed.

Build **0.10.198** checks [ear flex at landing](pinna.md) and replay seeks. Inspect the roots and fine hair at close range.

Build **0.10.197** reviews [the orbit in motion](forehead.md). The eyes still lose definition in shade.

Build **0.10.196** checks [finger timing and rein transfer](fingers.md). The glove still needs contact against the leather.

Build **0.10.195** checks [architecture and the moving sun](gallery-view.md) in all ten venues. Measure on hardware.

Build **0.10.194** compares [grass contacts at three speeds](grass-roll.md). Check the quieter decay against crowd noise.

Build **0.10.193** checks [boot and stirrup contact](ankle.md). Look for remaining seams under flexion.

Build **0.10.192** reviews [the moving saddlecloth](pad.md). Check the binding and boot counter at close range.

Build **0.10.191** compares [the lower face in a turn](profile.md). Review the eye line and neck facets.

Build **0.10.190** reviews [tail shape over the fence](fringe.md). The historical landing limits remain open.

Build **0.10.189** records the [grass edge test](grass-edge.md). Repeat on hardware with different sample patterns.

Build **0.10.188** shows [Thalia at the aqueduct](copper.md) in both renderers. Compare the shoulder under the western canopy.

Build **0.10.187** records the [Athens seating checks](balconies.md). Compare the stand and the horse as the camera pans.

Build **0.10.186** documents the [revised hoof](coronet.md). Check the shape of the frog and the hairline on pale feet.

Build **0.10.185** checks [fetlock motion](pastern.md) and shoe placement. Review close turns and the hairline at the hoof.

Build **0.10.184** compares [the same sand ride](sand-roll.md) with identical contact times. Review small speakers and late-frame sound.

Build **0.10.183** shows the [tail in profile](stream.md). The historical lift and timing limits still fail on high flicks.

Build **0.10.182** shows the [new oxer](span.md) through a clear Challenge replay. Review the tail in profile after takeoff.

Build **0.10.181** compares [face lighting](peak.md) on the two renderers. Check the eye highlights and the remaining brightness difference.

Build **0.10.180** checks [neck shading](nape.md) through the jump and a turn. Compare the helmet shade between renderers.

Build **0.10.179** checks [braids through the first vertical](plaits.md). Review the fine strands and the rider’s neck in hard light.

Build **0.10.178** checks [WebGPU sunlight and live drawing speed](sun-link.md). Software frame times remain very high.

Build **0.10.177** fits the [waistband and coat](stitching.md) as the rider folds forward. Check the saddle silhouette in motion.

Build **0.10.176** compresses [bright sunlight](white.md) after WebGPU Cinematic lens blur. Check the footing under direct sun.

Build **0.10.175** scales [distant flowers](beds.md) with the riding camera and zoom. Check dense combinations in motion.

Build **0.10.174** changes [outdoor lighting](noon.md) in three venues. Check dark coats, rail whites and pale sand.

Build **0.10.173** adds [moving leather folds](keeper.md) to each rein. Inspect the connection in flight.

Build **0.10.172** fixes [the loop below the bit](lips.md). Check the new contact from both sides.

Build **0.10.171** aims [into the turn](saddle-view.md) from the saddle. Compare the reduced motion setting over a fence.

Build **0.10.170** adjusts [hoof loading and ground texture](pad.md) in the recorded bank. Check the trot at low volume and long gallops.

Build **0.10.169** gives the [officials and windows](jury.md) more depth. Check the night silhouette against illuminated blinds.

Build **0.10.168** separates the [forearm and neck contours](brachial.md). Watch the shoulder as the knees fold.

Build **0.10.167** adds a [recessed seam and knee folds](piping.md) to the rider. Check both legs during the release.

Build **0.10.166** uses [painted cladding and a blue balcony](fascia.md) on the judges’ gallery. Check legibility from both reins.

Build **0.10.165** moves the [rider’s hand and heel](aids.md) with the bend. Check the release through takeoff.

Build **0.10.164** bends [colour and relief](weave.md) together. Check grazing views of a sand print and the approach at speed.

Build **0.10.163** moves [fronds in the stadium breeze](cycad.md). Check the flower stems and outdoor foliage at the low rail.

Build **0.10.162** uses [cut metal horses and amber poles](pegasus.md) in Athens. Check the rail against sunlit sand.

Build **0.10.161** adds [course and scoring information](matrix.md) to the jumping arena. Review legibility and shimmer at distance.

Build **0.10.160** changes [rider skin](complexion.md) in both renderers. Review expression and lighting at the rail.

Build **0.10.159** updates the [upper hind leg](hamstrings.md) on all three graphics settings. The crease is still visible in steep efforts.

Build **0.10.158** changes the [coat response](polish.md) on the detailed horses. Check moving highlights across all colours, especially under floodlights.

Build **0.10.157** changes [daylight reflections](reflection.md) when switching between grass and sand outdoors. Check shadow colour under strong sun and mixed cover.

Build **0.10.156** projects [fences and planters](cast.md) onto sand and grass in seven daylight arenas. Check low sun and performance after knocking a pole.

Build **0.10.155** updates the [jumping coat](vent.md) through takeoff and landing. Review the angular edge under the vent in flight.

Build **0.10.154** adds [standing and seated visitors](visitors.md) to the rear rows of one Athens section. Check wrist and elbow motion in close-ups.

Build **0.10.153** adds [wider flags](tricolour.md). Check sparse seating, waving arms and face detail from the rail.

Build **0.10.152** shapes the [flank](hollow.md) on six builds. Review contour and thigh compression during gallop and landing.

Build **0.10.151** revises the [outdoor trees](boughs.md). Check distant flicker and the cost of overlapping foliage.

Build **0.10.150** adds [terraced hedges and stair foundations](terracing.md). Check shading under the coping and the trees behind the crest.

Build **0.10.149** rebalances [footfalls and breath](stride-load.md). Check the gallop on speakers and through headphones.

Build **0.10.148** adds [individual arena acoustics](reflections.md). Check the hall decay with the crowd and bell.

Build **0.10.147** adds [drag and a low rebound](rebound.md) to the sand spray. Check the last grains at the edge of the print.

Build **0.10.146** adds [grass cuttings and sand grains](cuttings.md). Inspect fine detail stability in hardware play.

Build **0.10.145** adds [grass that bends along the leaf](blades.md). Check the texture below the blades and frame cost on hardware.

Build **0.10.144** revises [lid shading and the moving neck](collar.md). Inspect the jaw in strong light.

Build **0.10.143** closes [the gap below the loose mane](roots.md). Review backlighting and the withers across builds.

Build **0.10.142** adds [neck muscle displacement](cervical.md) through the jump. Inspect the mane against the crest.

Build **0.10.141** adds [WebGPU shading at close surfaces](depth.md). Check frame times and edge stability across all cameras on hardware.

Build **0.10.140** revises [the nose, cheeks, lips and chin](profile.md) on both levels of facial detail. Review eyelids during a round.

Build **0.10.139** projects the [mast and lamp banks](mast.md) onto the field and moving subjects. Review long shadows in Rome.

Build **0.10.138** tracks the [rider from the stands on both renderers](glance.md). Review head movement and coarse hair at mid-distance.

Build **0.10.137** updates [seated spectators](forearms.md) in Quality and Cinematic scenery. Check cost and head motion on each backend.

Build **0.10.136** adds two [raised press booths and divided tiers](tribune.md) facing the course. Review the spectators from the bend.

Build **0.10.135** follows the [national flags behind the open tiers](colours.md). The service bays still need work.

Build **0.10.134** joins the [rider’s breeches](seat-panel.md) across the pelvis. Check the seam where it enters each thigh.

Build **0.10.133** separates the [gluteal and hamstring contours](croup.md). Review the rear camera at takeoff and on the bend.

Build **0.10.132** changes [the balance of loading and loose footing](shoe-colour.md). Listen at low volume and with the announcer active.

Build **0.10.131** changes [the sound of each planted shoe](verge-audio.md) on the trail. Check cuts to the outside of a turn.

Build **0.10.130** increases [canter inclination](banking.md). Inspect hard reversals on the slope and leg clearance at the saddle.

Build **0.10.129** adds [paired pectorals to the horse](pectoral.md). Check the midline as the forelegs unfold.

Build **0.10.128** adds [directional coat highlights](velvet.md) on WebGPU. Check the turn and shoulder in motion on hardware.

Build **0.10.127** changes [grass response in open-air arenas](canopy-grass.md). Check the transition under the Athens press stand.

Build **0.10.126** gives [each species a different shadow](tree-light.md). Inspect slopes and the edge of the visible grove.

Build **0.10.125** lights [the court and the trail](sky-probe.md) from the visible sky. Review the renderer brightness difference and check frame time.

Build **0.10.124** adds [a correction for side sway](steady.md). Inspect the helmet on both leads, turns and landing.

Build **0.10.123** revises [the lower leg and stirrup](irons.md). Check the heel during steep descents and the stirrup leather under the shin.

Build **0.10.122** includes [a contoured girth](girth.md). Inspect the lining during turns and at full reach.

Build **0.10.121** updates [the cross-country gallop mix](earth-sound.md). Check the hoofbeats against wind and crowd on small speakers.

Build **0.10.120** moves [the skin and guard hairs on each breath](inhale.md). Review the girth, the flank and the cost of the extra shape.

Build **0.10.119** updates [the WebGPU guard hairs](nap.md). Check fine strands moving past bright highlights at riding speed.

Build **0.10.118** adds [grass beside the cross-country course](verge.md). Check hillside views and visibility at the forks.

Build **0.10.117** changes [tail motion](tail-flow.md). Check the taper in side light and the speed of individual ends over combinations. Historical landing limits remain unmet.

Build **0.10.116** updates [the open water](ripples.md). Check the moving highlights and board contacts during play and in replay.

Build **0.10.115** revises [the gallop and the flying change](gallop.md). Review the hands in early flight and the foreleg release on slopes.

Build **0.10.114** includes new [open water scenery](oasis.md). Review flag visibility at speed and the transition to Trackside.

Build **0.10.113** includes a revised [chase camera](pursuit.md). Check the next fence on a turn, headroom in combinations and comfort at full speed.

Build **0.10.112** includes [turf contact audio](turf-sound.md). Check the walk and fast canter with the ambient sound on speakers.

Build **0.10.111** includes [jump pole hardware](poles.md). Check the paint at speed and inspect the standard edges in close views.

Build **0.10.110** includes the new [arena planters](planters.md). Inspect ground contact at the gate and at low fence cameras.

Build **0.10.109** includes [WebGPU eye shading](cornea.md). Inspect both eyes at night, with the head turned and in the shade.

Build **0.10.108** revises [the first landing beat](receiving-beat.md). Review low rails, water and rider motion on uneven courses.

Build **0.10.107** includes [individual markings on WebGPU](blaze.md). Check the forehead and shoulder from both sides during the turn.

Build **0.10.106** includes [daylight under cover](shelter.md). Check canopies at a gallop and in reflective glass venues.

Build **0.10.105** adds [WebGPU replay lenses](lens.md). Check movement around the mane and wings, transfer cost and memory at large resolutions.

Build **0.10.104** includes a [woven helmet and curved peak](helmet.md). Check the sunlit fabric and rear seams in moving close-ups.

Build **0.10.103** includes [WebGPU rider close-ups](complexion.md). Check the sun angle and transitions into shade on physical devices.

Build **0.10.102** improves [the arena lettering and hems](bunting.md). Review distant shimmer and the cost of the larger full-quality map.

Build **0.10.101** includes [the press walkway and the open gate](walkway.md). Check daylight under the printed panels.

Build **0.10.100** includes [sunlight at the rail](rail-shadow.md). Inspect the walkway and Rome shading across both renderers.

Build **0.10.99** adjusts [outer thigh weights](haunch.md). Check the crease on other mounts and the modest increase in stretched Performance edges.

Build **0.10.98** changes [how the hock opens in flight](gaskin.md). Review the skin crease and late-flight transition.

Build **0.10.97** fixes [missing shadows at entry](first-shadow.md). Check hardware shadows at the start and on course changes.

Build **0.10.96** includes a [clock line comparison and two challenge jumps](clock-line.md). Check the missing WebGPU shadow on entry.

Build **0.10.95** includes a [tail comparison against the rail](guard.md). Check transparency on bright backgrounds and glass.

Build **0.10.94** includes [matched stereo hoof recordings](sand-sound.md). Review long gallops, small speakers and the full arena mix.

Build **0.10.93** includes [a hoof close-up and riding view](horn-dust.md). Review the pastern transition and footing changes at gallop.

Build **0.10.92** includes [a grass release film](clippings.md). Inspect the divot and the hind hoof on faster turns.

Build **0.10.91** includes [close grass comparisons](tips.md). Check shimmer, blade density and colour in sunlight and under floodlights.

Build **0.10.90** includes a [sand spray comparison](sand-release.md). Review the contact shadow, hoof wall and airborne fragments from low angles.

Build **0.10.89** includes [four footing comparisons](grain.md). Check banding, aliasing, hoof impact, night response and the cost of extra texture reads on hardware.

Build **0.10.88** includes a [moving check on the reins](rein-wave.md). Verify contact with the neck during hard turns, the release at the glove and strap aliasing in the chase view.

Build **0.10.87** adds a [WebGPU coat study](gpu-coat.md). Compare the remaining lighting and markings differences and measure performance on physical GPUs.

Build **0.10.86** recesses both display cabinets and [corrects the WebGPU video orientation](relay.md). Check off-axis flicker, clock readability at a distance and frame cost on hardware.

Build **0.10.85** includes the [bay and grey eye study](orbit.md). Check the remaining brow shadow, rim at oblique angles and sorting of lashes under different lighting.

Build **0.10.84** separates the [national flags and Athens standards](standards.md). Check distant cloth in motion, screen interference and oblique views on hardware.

Build **0.10.83** includes a [WebGPU and WebGL presentation test](gpu-surface.md). Check driver support, performance under load and lighting differences on hardware.

Build **0.10.82** changes [the grass impact and landing mix](landing-sound.md). Check clarity on small speakers.

Build **0.10.81** changes [the timing signal](bell.md). Review the sound alongside the crowd at the finish.

Build **0.10.80** updates [the rider’s landing posture](follow.md). Watch the shoulder and hand as the horse comes down over a combination.

Build **0.10.79** updates [hoofbeat scheduling](pulse.md). Verify startup, stall recovery and speaker timing on hardware.

Build **0.10.78** adjusts [tail attachment and motion](dock-fit.md). Watch the rear view while turning after a combination.

Build **0.10.77** adds [an aqueduct vertical](aqueduct.md). Review the approach and the landing in Attica Marathon.

Build **0.10.76** keeps [distant silhouettes](tier-profile.md) at oblique angles with fewer triangles. Time it on hardware and watch the changeover in replay.

Build **0.10.75** adjusts [night blade lighting](tips.md). Inspect the dark grain on dense grass in motion, including indoors.

Build **0.10.74** adds [cross-cut turf](mowing.md). Inspect floodlit blade sparkle, especially on the turn, and check hardware motion.

Build **0.10.73** adjusts [hind leg shape](stifle.md) after IK. Review the remaining bulge under the belly and time the two morph channels on hardware.

Build **0.10.72** uses [hind leg clearance](clearance.md) to guide the tail. Watch the first two Athens fences and inspect the crease under the thigh.

Build **0.10.71** uses [simpler distant spectators](upper-tier.md). Check moving transitions at intermediate resolutions on a physical GPU.

Build **0.10.70** adds [Athens cross-lighting](crosslight.md). Review the silhouette on longer turns and measure texture upload time.

Build **0.10.69** adds [the gate signal](steward.md). Compare repeated starts and profile the distant stands.

Build **0.10.68** adds [rider eye motion](eyeline.md). Check the gaze at full speed and refine skin and lip detail.

Build **0.10.67** adds [mountain culling](ridges.md). Profile it on physical hardware before expanding coverage.

Build **0.10.66** separates [the simulation clock from slow drawing](cadence.md). Recheck gamepad input, visual pacing and sound on hardware.

Build **0.10.65** changes [footfall and tack audio](ground-load.md). The live software capture revealed late, grouped events. Separate the timing of simulation updates from rendering and retest.

Build **0.10.64** adds a [moving nostril fold](nostril.md). Review the edge under stadium lights and the lip and bridle at close range.

Build **0.10.63** improves [elbow motion](elbow.md). Inspect the back edge of the correction under load.

Build **0.10.62** adds [lighting to the long stands](long-stands.md). Check the spectator poses and press pavilion.

Build **0.10.61** reduces [menu backdrop cost](menu-portrait.md). Cold frame time still needs attention.

Build **0.10.60** changes [the hoof shell](hoof-wall.md). Review pastern load and the tucked forearm.

Build **0.10.59** adds [the Athens night session](attica-night.md). Check upper rows and load time.

Build **0.10.58** adds [grass wear and denser blades](sward.md). Review the distance transition on hardware.

Build **0.10.57** adds [openwork wings to fence nine](meander.md). Review oblique views and paint.

Build **0.10.56** changes [tail rendering](silk.md). Check overlap with translucent objects.

Build **0.10.55** adjusts [the rider’s balance on landing](arrival-balance.md). Check the brief acceleration peaks at touchdown.

Build **0.10.54** adds [motion to the passing scenery](pan.md). Check turning lines and GPU cost on real hardware.

Build **0.10.53** changes [leg contours](tendons.md). Check volume loss during deep flexion before increasing relief.

Build **0.10.52** adds [sand at impact and release](kick.md). Check grain scale in motion on hardware and compare against a sand competition.

Build **0.10.51** changes [harrowing and sand colour](harrow.md). Check all ten venues on native hardware and the ground response during takeoff and landing.

Build **0.10.50** changes the [rider’s grip and wrist](glove.md). The fingers still look too uniform. Check seams and contact with the strap, and profile the dynamic meshes on a native device.

Build **0.10.49** changes [rein slack at a walk](walk-contact.md). Check transitions on the other five mounts, rearward steps, lateral clearance and the grip. Dressage keeps its previous contact.

Build **0.10.48** changes the [ears and forelock](ears.md). Review coarse locks on the grey, ear attachment, shimmer at the tips, reins at a walk and the shape of the gloves.

Build **0.10.47** splits [loose hair from the dense mane](crest.md). Inspect shimmering tips against a bright floor, the shape of the parting and the ears in the saddle view.

Build **0.10.46** changes the [indoor arenas](halls.md). Check roof and ironwork aliasing, repeat flags, static reflections and sand contrast on hardware.

Build **0.10.45** changes [hind recovery](descent.md) with physics revision 17. Keep revision 16 playback. Recheck the join at fore contact and the stifle on shorter efforts.

Build **0.10.44** changes [spectators and head tracking](grandstands.md). Check dense stand cost and the transition to articulated models in hardware gameplay. Distant tracking is specific to WebGL 2.

Build **0.10.43** introduces [physics revision 16](hock.md). Keep revision 15 playback. Review tail clearance, stifle creases, shorter efforts and the four additional light rail touches in the Challenge checks.

Build **0.10.42** changes the [show coat, vest and saddlecloth](habit.md). Inspect saddle fit under the boot, the seat at full extension and the hind recovery over a rail.

Build **0.10.41** improves [hair and neck clearance](chignon.md). Recheck low detail shading at the jaw. Inspect the number, shoulder seams and saddlecloth in Follow.

Build **0.10.40** adds [focus to the rider study](visor-focus.md). Check fine edges and replay frame times on hardware. The hair bun, neck, skin and collar need another pass.

Build **0.10.39** raises [the Portrait camera in the ring](portrait-lens.md). Check refusals, manually adjusted cameras and oblique approaches. Distant faces, lighting, tack, audio and hardware performance still need work.

Build **0.10.38** changes the [highlight response](exposure.md). Check memory and performance on real hardware and the brightness of whites under indoor lamps. Rome’s portrait camera can pass behind a jump wing.

Build **0.10.37** carries [the croup over the receiving forelegs](receiving.md). Review the rider’s head through touchdown, the quick return of the hind pair and the flatter arc over water. Hardware, lighting, crowd detail and audio remain open.

Build **0.10.36** blends [muscle motion across the last ribs](flank.md). Check the remaining difference between sides through every gait, particularly while turning and receiving the rider. Hardware, lighting, audio and the broader visual review remain open.

Build **0.10.35** improves [guard hair lighting](coat-fibres.md). A separate line behind the pad is present with the outer hairs hidden. Check that area through the landing stride and compare the contact pass with the raw frame.

Build **0.10.34** revises [the turf at every Grand Prix venue](mowing.md). Check fine detail at hoof height and the dark flecks on the shoulder, barrel and legs. Review at actual speed on hardware. The roof shadow and course wear should be more prominent than the cut in Athens.

Build **0.10.33** changes [how the rider opens over a fence](opening.md). Check the arms on reception and the return from compression. The comparison covers four jumps and one camera. The crowd, arena finishes, surface transitions and equine anatomy remain open.

Build **0.10.32** carries the [tail over the landing stride](carriage-flight.md). Check the silhouette of the outer locks, the abrupt opening of the rider’s chest, and the foreleg release through two successive efforts.

Build **0.10.31** softens the [jaw, eyelids and brow](jaw.md). Check the under-chin shadow, helmet webbing, recovery of the upper body and tail carriage through the landing.

Build **0.10.30** revises the [rider’s ear, hair and strap](auricle.md). Check the neck seam, brow hairs and eye corners at close range through a landing. The ear and the head share a material but still have separate topology. Review lighting across the join and the helmet lining.

Build **0.10.29** updates the [Athens combinations](ionic.md). Check 4A and 4B from ground level and in shade. The latest camera sequence shows a flat ear, simplified skin on the rider and hard transitions between the cheek and helmet strap. Compare the reach and timing with the previous build notes.

Build **0.10.28** revises [foreleg movement over fences](flight-fold.md). Check the shape at the elbow, the shoulder under the saddle flap and the speed of the final reach. Look for a pinch behind the knee and check the gap between the forearm and cannon from low angles. The hardware and visual reviews remain open.

Build **0.10.27** revises [hoof contact on grass, sand and earth](foot-brush.md). Listen to the gait comparisons at a comfortable volume. The arena ambience and field recordings have the same sources as before. Verify on hardware, with particular attention to the timing and weight of landing after a long approach. The realism goal remains open.

Build **0.10.26** adds [spectator variants](spectators.md). Front rows still share a limited set of seated poses. Check close passes at the rail for changes of detail. Prioritise the folded foreleg, shoulder, poll and landing rhythm against the live event. Final visual review remains open.

Build **0.10.25** adds [screen-space contact shading](contact-light.md) to Cinematic rides on WebGL 2. Check for flicker at the silhouette, the lower hem of the saddle cloth and the near edge of the grass. Compare frame times at 1080p on hardware and check the distinct WebGPU presentation.

Build **0.10.24** changes the [horse’s eyelids and corneal reflections](eye.md). The lower lid still needs closer integration with the coat. Compare the shading where the rider, tack, legs and footing meet in the riding cameras.

Build **0.10.23** adds [independent ear movement and coordinated blinking](attention.md). Check the brow and eyelids in profile, especially on the grey. The ears respond to approach and landing but do not follow individual sounds. The neck, shoulder and folded front legs still need higher resolution comparisons against the competition video.

Build **0.10.22** adds [independent eye and head movement toward the next fence](sight.md). Review early head turns and sight lines on rollbacks, especially when a jump wing blocks the next fence. More work is needed on skin shading, the spacing of the shoulders and the way the horse's ears respond to the next obstacle.

Build **0.10.21** adds [terrain, planting and grass bank detail](skyline.md). Compare the horizon during a moving turn, look for shimmering leaves and measure the additional geometry on real hardware. The rider still needs more natural movement, especially in profile, and the crowd needs more varied silhouettes.

Build **0.10.20** adds [stadium light and moving coat highlights](stadium-light.md). Check reflections on sand, the blue cast of shaded leather and highlights at grazing angles on real hardware. The arenas still need convincing contact shadows, depth in the distant landscape and more individual crowd movement.

Build **0.10.19** combines [scanned turf and sand](surface-scans.md) with the arena wear maps. Check blade shimmer and the cost of the larger grass radius on physical GPUs. Compare WebGPU with WebGL at the same canter speed, particularly on worn turf and the edge of a hoofprint.

Build **0.10.18** adds [facial details, fitted stock and lapels and a softer impact mix](stock.md). Repeat the audio check in the full arena on speakers. Compare low light and check shoulder caps and the stock underside. Remaining priorities include muscle deformation at the elbow, gait transitions and foot loading, material variation across grass and sand, spectators, architecture, outdoor lighting and sustained performance on real hardware. Keep the visual goal open through these checkpoints.

Build **0.10.17** adds [tail motion, clearance and planting changes](plume.md). Check the hair in a tight turn on all six mounts and review leaf shimmer against pale sand. Next inspect the rider’s stock, lapels and head in profile. The visual goal is open.

Build **0.10.16** adds [light and shade across the grandstands](gallery-light.md). Inspect the gallery glass, roof transmission and the transition into shadow on real hardware. Next review the tail silhouette in Follow, the front of the jacket, the repeated flower beds and the forearm in deep flexion. The visual target is still open.

Build **0.10.15** adds [foreleg skin fitting, rider expression and arena wear](riding-lines.md). [Watch Athens and Monaco](../evidence/circuit/riding-lines.mp4). Review forearm extension, medium-distance turf, skin under the helmet, collar fit and the lighting where objects meet the ground. This is a development checkpoint. The goal remains PS5-level realism in sustained play across the whole game.

Build **0.10.14** adds [independent shoulder movement and fitted saddle panels](blade.md). [Watch the jump](../evidence/circuit/blade.mp4). The shoulder still stretches during the deepest fold. Use the edge comparison in the motion notes to retest any changes to the breast or elbow.

Build **0.10.13** opens Grand Prix with [ten longer Challenge rounds](challenge.md), pace prompts and per-horse gold targets. [See the briefing](../evidence/circuit/challenge.jpg) and [watch the approaches](../evidence/circuit/challenge.mp4).

Build **0.10.12** mixed [individual hoof and breath recordings](field-audio.md) with the existing simulated ground sounds. [Listen to four gaits](../evidence/circuit/field-audio.mp3) and [watch the two jumps](../evidence/circuit/recorded.mp4).

Build **0.10.11** added [pelvic movement and a quieter tail on landing](dock.md). [Watch the matching replay clips](../evidence/circuit/dock.mp4). Check the remaining shoulder distortion, hock clearance on turns and tail motion in close view.

Build **0.10.10** added [ten Masters rounds, a 205-joint Cinematic horse, new gait motion, softer hoof sounds and directional shade](masters.md). [Watch the jumps](../evidence/circuit/masters.mp4) and [compare hoof sounds](../evidence/circuit/footsteps.mp3).

Build **0.10.9** added [trees, glazing, roof shade and architectural details](park.md). [Compare five views](../evidence/circuit/park.jpg).

Build **0.10.8** added [twenty local courses, skies, terrain and footing](tour.md). [Compare matching cameras](../evidence/circuit/atmosphere.jpg) and [watch two in-game jumps](../evidence/circuit/tour.mp4).

Build **0.10.7** added [individual neck movement, turn response and leg markings](carriage.md). [Watch all six horses](../evidence/circuit/carriage.mp4).

## Current priorities

- **The entire environment.** Compare each approach at rider height, near the ground and from a wide broadcast angle. Use a current PS5 sports title or high-end Unreal Engine scene as a visual benchmark. This Three.js build still falls well short. The new distant ridges and clouds are static. The facades and seating still repeat. Tree silhouettes need more variety, and the grass banks are sparse. The exterior glass reflects the sky on WebGL. Add reflected surroundings and check WebGPU parity. Compare the lighting of faces under cover, stairways, grass grain, hoof contact, rake lines and moisture against the film. Improve landscape, vegetation, sky, surroundings, architecture, crowds, decoration, water, grass and sand together. Check material response, footing wear, contact shadows, reflections and atmosphere in full sun, sunset and artificial light.
- **Course variety and fun.** Each venue has Challenge, Masters, Classic and a jump-off plus seven shared choices. Challenge introduces 9–12 m gaps, pace changes and 21–23 efforts. Test the 90 × 120 m ring with human riders, especially line visibility at crossings and whether the gold targets feel fair. Test why 6.5 m requests penalise the agile profile more than the others. Add venue-specific scenic obstacles, larger grounds and longer related distances. Combine long galloping stretches, technical lines, tight rollbacks, doubles and trebles, and optional shortcuts with clear tradeoffs. Keep abundant jumps and vary the order, pacing and visual setting of successive challenges. Verify distances, turning room, sight lines, time allowed, faults, recovery after refusals and replay. Test all three riding profiles and both surfaces. Preserve old recordings with the original course geometry.
- **Horse and rider.** Review the coordinated movement and expression in the saddle, leg and hand contact, gait transitions and conformation on different lines. The 205-joint Cinematic horse reaches 200,001 vertex records including short hair. Check the pelvis, shoulder and tail on landing. Compare the rider face, gaze and joint motion to moving footage. Check the new hoof mix on speakers and headphones, especially the repeated sand diagonal, breathing at full pace and any lingering plastic quality. Record distinct mounted walk and canter takes on competition footing. See [audio checks](field-audio.md).
- **Replay durability.** Exercise a refresh immediately after retirement. One packaged check failed to find the entry after reloading. Confirming the IndexedDB write first passed. Test on slow storage before treating this as resolved.

## Earlier milestones

Build **0.10.6** gave [six horses different builds and selectable portraits](stable.md). Evaluate saddle contact under load, sharp turns and individual gaits on hardware. Build **0.10.5** added [a new mane, ear shaping and strand movement](mane.md). Review the tips against the shoulder in sharp turns, the gloves over the mane and the bridle behind the ears. Build **0.10.4** added [press crews and supporters](press.md). Check arm silhouettes, shade under the roof and the cost of the crowd on slower GPUs. Build **0.10.3** added [fence wings, two-sided flags and planting](wings.md). Review metal reflections and planted areas alongside the competition footage in daylight and at night. Build **0.10.2** includes the [Athens timing end and live screen](timing-end.md). Check the screen on hardware WebGL and WebGPU and review the two gate positions against other angles. Development resumed with 0.10.0. **0.10.1** adds the [press stand, lighting and foreleg study](markopoulo.md). Start with the [Grand Prix guide and open work](grand-prix.md) for the expanded scope. The material below covers the original Athens game. Final acceptance against the 27-section brief remains open. Start with the [section checklist](coverage.md#specification-checklist), [fixtures A–H](acceptance.md#fixture-checklist) and [build instructions](release.md). Older study results describe the revisions named in their headings.

## Run it

From the repository root run `python3 -m http.server 8008 --bind 127.0.0.1 --directory dist` and visit [localhost](http://127.0.0.1:8008/). Select **Ride → Guided → Start riding** and tap **W** three times. **Esc** pauses. Try Replays → The last stride for the first fence and Under the visor for the rider. Use Settings → Saves & guide to check the offline copy or export progress before changing origins. Saves are local to the browser and address.

The checkout includes the static game in `dist/`, Three.js and TypeScript in `web/`, courses in `content/`, C++ in `sim/`, the WebAssembly modules and assets in `public/`, and checks in `tests/` and `evidence/`. Jumping, dressage, eventing, training, progression, replays and offline play have working paths. Some competition outcomes are simulated. Use the current distribution for play. The large historical restoration archive predates this snapshot.

## Work to resume, in priority order

| Priority | Work | How to decide it is ready |
| --- | --- | --- |
| 1 · Frame pacing and input | Profile cold start, warm riding, grandstand, approach, landing, water, floodlights and results on integrated and discrete GPUs. Separate capture overhead. Investigate stalls before increasing detail. | Record median, p95, p99, worst frame, scene cost, memory and input delay per device. Test the 60 fps discrete 1080p and stable 30 fps integrated targets. Software WebGL runs do not establish either. |
| 2 · Horse and rider | Check extreme stretch in Cinematic, tiny edges in Performance and the chest fold through forefoot contact. Review fetlocks, hind-leg overlap, saddle fit, rein length, boot and glove contact on grades and tight turns. Inspect the rider's eyes, lips, collar and weight transfer in motion. | Repeat the [two-lead comparison](elbow.md), including reach and recovery, at each detail level. Check intersections and silhouettes at speed and slowed down. Compare to the moving sequences in the [reference ledger](reference-ledger.md) and review the [face study](expression.md). |
| 3 · Riding, rules and scoring | Re-approach a displaced jump, check wings, rail ends and body collisions, validate advanced dressage figures and judging with a qualified rider, then ride tired horses through alternative lines and water. | Record the precise decision, faults, finish clocks at a minute boundary, saved standings and replay after reload. Verify both leads, all three pairs and assistance levels against [fixtures B–F](acceptance.md#fixture-checklist). |
| 4 · Venue and art | Check period sight lines and pole height conventions. Improve spectator variation, lighting, sand contact, transitions between detail levels, brush, trees and reflections. | Match dated viewpoints, compare day and night in motion and review each of the seven findings in [art-review.json](art-review.json). Keep the gate open until each group has evidence for acceptance. |
| 5 · Audio and accessibility | Listen for repeated or sharp hits and masking in walk, trot, canter, gallop and landings on grass, sand, dirt, wood and water. Test headphones, speakers, physical gamepads, vibration, keyboard focus, assistive technology and small screens. | Check audible timing against hoof events, including frame drops and replay seeks. Confirm controls, cues and menus work throughout a competition. Keep the four selected [Suno edits](sound.md). No further spending is authorized. |
| 6 · Portability and release | Verify Safari, hardware WebGPU and WebGL parity, save migration, real storage exhaustion, offline update recovery and deterministic replays across devices. | Run [the build and browser checks](release.md), check fresh and upgraded installs, then publish a device matrix with remaining failures and current fixture evidence. Check licensing before any public distribution. No external deployment was requested. |

## What the numbers mean

- The Cinematic **body** has 205 weighted joints, 175,002 shared vertices and 350,000 triangles. The 21 primary joints drive 184 corrective joints. Body and guard hairs total 200,001 vertex records and 358,333 triangles. This excludes separate attachments, rider and tack. The body alone is below 200,000 vertices. Balanced and Performance use 21 joints.
- The 90 × 120 m grass arena, 40 × 80 m sand arena, 20 × 60 m dressage test and 5,570 m reference line use separate local layouts. Architecture, sight lines and surrounding scenery are reconstructions. Riders, horses and competitions are fictional.
- `npm test` checks the simulation and selected rendering behaviour. `node tools/quality.mjs` separately validates the manifest and reports **seven unresolved groups** with exit code 1. They are horse, feet, rider, tack, stadium, court and field. Review failures individually before changing this status.
- The two private reference videos are excluded from Git. Their time ranges and observations are in the ledger. Local caches, browser profiles and credentials are also excluded. Workspace previews are temporary. Use the Git checkout as the durable copy.
