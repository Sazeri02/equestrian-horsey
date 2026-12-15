# Game evidence

## Grand Prix Challenge · 0.10.13

[Watch Athens and Monaco](circuit/challenge.mp4) · [Full plan](circuit/challenge.jpg) · [Phone layout](circuit/sector.jpg) · [Riding notes and verification](../docs/challenge.md)

## Foreleg loading · 0.9.58

See the [handoff](../docs/HANDOFF.md), [measurement method](../docs/elbow.md), [paired observations](checks/elbow958.json) and [test output](checks/elbow958.txt). The study includes 36 matched frames, a live Guided round with audio, reports and the comparison page. Run `python3 evidence/restore-958.py` from a Git checkout to extract it into a new folder. To review it locally, run the following from the repository root and visit [the comparison](http://127.0.0.1:8008/#elbowRide). The earlier full review archive is separate.

    python3 -m http.server 8008 --bind 127.0.0.1 --directory local-review-958/elbow-study-958

## The landing stride · 0.9.57

Run `node evidence/checks/glint957.mjs` from the repository with the development server on port 5330. This WebGL 2 check compares paired 384 × 192 draws of the right eye with the reflection mask on and off. It uses the active portrait model, a fixed hemisphere light and three camera angles. In the detailed mesh the centroid of the stronger blue-channel changes moved from +14.12 to −19.00 pixels relative to the socket landmark. The compact mesh tracked within 0.02 pixels at all three angles. In the closed-eye draws no pixel changed by more than two blue levels. This measures the shader response to camera movement under test lighting.

See the [method and limits](../docs/expression.md), [face and neck measurements](checks/expression957.json) and [test output](checks/expression957.txt). The review ZIP includes 24 matched views, the Close-up replay, mobile layouts and the live Guided round.

## Over the first vertical · 0.9.56

Run `node evidence/checks/crest956.mjs` with the development server on port 5330. The weight sums for the jumping mane and dressage knots stayed within 0.00000003 of one on all three presets. In the sampled jump the furthest vertex moved 64 mm away from the position it would have had on a rigid neck. That checks the deformation path. It does not measure root clearance.

See the [method and limits](../docs/strain.md), [paired measurements](checks/strain956.json) and [test output](checks/strain956.txt). The workspace study ZIP includes all 36 photos, full edge reports and the live Guided round.

## Under the visor · 0.9.55

See the [method](../docs/visor.md), [eyelid and capture measurements](checks/visor955.json), [test output](checks/visor955.txt) and [Cinematic foot and rein contact](checks/contact955.md).

## The Cinematic horse · 0.9.54

See the [method](../docs/rig.md), [per-joint and per-pose measurements](checks/rig954.json) and [test output](checks/rig954.txt).

## Hoofbeats and the rider · 0.9.53

See the [method](../docs/hoof.md), [contact and audio measurements](checks/hoof953.json) and [test output](checks/hoof953.txt).

## Taking the weight · 0.9.52

See the [method](../docs/touch.md), [boundary distances](checks/touch952.json), [24 frame records](checks/frames952.json) and [test output](checks/touch952.txt).

## The first instant of lift · 0.9.51

See the [method](../docs/blend.md), [boundary distances](checks/transition951.json), [24 frame records](checks/frames951.json) and [test output](checks/blend951.txt). The [earlier experiment](checks/transition950.md) applies to the previous source.

## Following the withers · 0.9.50

See the [method](../docs/wrist.md), [measurements](checks/wrist950.json), [prior frame records](checks/wrist-prior.json), [current frame records](checks/wrist-now.json), [twelve gameplay frames](checks/release950.json) and [test results](checks/wrist950.txt).

## Three horses over one fence · 0.9.47

The [browser test](checks/mounts947.mjs) records one Guided approach for each horse with the same three gait cues. Orion took off at tick 604, Thalia at 629 and Sienna at 653. Each landing event followed 94 ticks later. The [frame records](checks/mounts947.json) include five camera samples and one reverse seek for both detail levels on each mount. All 36 paired pose hashes matched. One full-detail Sienna image had two changed pixels, with a maximum channel change of three levels. The other 35 PNGs were identical. Every return to takeoff reproduced the same pose and image within each build. See [results](checks/mounts947.txt).

Serve 0.9.46 on port 5366 and 0.9.47 on 5330 with Vite. From the 0.9.47 repository root run these commands to reproduce the interactive gallery. The Python comparison uses Pillow and NumPy.

    node evidence/checks/mounts947.mjs
    python3 evidence/checks/mounts947.py
    python3 evidence/checks/mounts-gallery947.py
    python3 -m http.server 8008 --bind 127.0.0.1 -d ../review/mounts947/gallery

Open [the local gallery](http://localhost:8008/mounts.html). In a second shell, run the following command.

    PAGE=http://localhost:8008/mounts.html node evidence/checks/mounts-page947.mjs

## Three views of Thalia · 0.9.47

Read the [method](../docs/locality.md) and compare the [stadium](checks/track947.json) and [dressage and field](checks/country947.json) timings. The browser frames have separate [prior](checks/track-prior.json) and [current](checks/track-now.json) records and a [pixel comparison](checks/pixels947.json). See the [gallery probe](checks/sport947.mjs), [twelve frame records](checks/sport947.json) and [test output](checks/track947.txt).

## The trailing edge · 0.9.48

See the [method](../docs/hair.md), [tail measurements](checks/hair948.json), [prior frame records](checks/hair-prior.json), [current frame records](checks/hair-now.json), [all three horses](checks/mounts948.json), [twelve gameplay frames](checks/locks948.json) and [test results](checks/hair948.txt).

## From briefing to saddle · 0.9.49

Read the [method](../docs/entry.md), [four browser timing records](checks/ready949.json) and [test output](checks/ready949.txt). Use the selector in the review to compare immediate entry with reading the briefing for seven seconds.

Run `node evidence/checks/entry949.mjs` with Vite on port 5330 to repeat the [twelve views](checks/views949.json). The 960 × 540 browser JPEGs matched the previous version in all twelve cases, including the stadium, dressage diagonal and water. Draw and triangle counts also matched. The preceding release used the same script with the output folder set to ../hair948/angles. These checks cover fixed replay ticks. They do not measure live frame pacing.

## Controller recovery · 0.9.46

For fixture G the [controller probe](checks/disconnect946.mjs) starts a Guided ride with three simulated D-pad presses. It disconnects the controller twice. After the first pause, Start on the reconnected pad resumes the ride. After the second pause, Enter resumes with the controller absent. Both [Chromium runs](checks/disconnect946.txt) held the displayed clock and finished clear in 6.50 seconds. An initial attempt timed out waiting for a specific displayed second. The probe now checks when the clock crosses each threshold. This exercises the browser gamepad API with synthetic input. Physical controllers and Bluetooth reconnects remain untested.

    BASE=http://127.0.0.1:4356/game/ node evidence/checks/disconnect946.mjs

## A shallower loop

[The comparison](../docs/loop.md) describes how to reproduce the [paired measurements](checks/give946-summary.json). Inspect [0.9.45](checks/give-prior.json) and [0.9.46](checks/give-now.json) one tick at a time. [Test output](checks/give946.txt) includes the live timing. The [gallery probe](checks/curve946.mjs) records [twelve views](checks/curve946.json).

The [edge probe](checks/edges946.mjs) checks all six longitudinal edges of both reins at each interior cross section and halfway along each span. We found no samples inside the measured neck surface out of 971,568 points in 2,076 Thalia poses. This excludes the two end rings at the bit and glove. Other horses, space between samples and contact with the rider still need inspection. With Vite running, use the following command to repeat the [clearance check](checks/edges946.txt).

    BASE=http://localhost:5330/ node evidence/checks/edges946.mjs

## Releasing the reins

[The takeoff study](../docs/soften.md) describes how to reproduce the [paired measurements](checks/contact945-summary.json). Inspect [0.9.44](checks/contact-prior.json) and [0.9.45](checks/contact-now.json) one tick at a time. [Test output](checks/contact945.txt) includes the live timing. The [gallery probe](checks/give945.mjs) records [twelve views](checks/give945.json).

### Storage recovery in Chromium

The [quota test](checks/quota945.mjs) uses a fresh browser profile and the production game. It puts one ride on disk, limits the origin to 1 KiB, then imports 16 entries from four replay revisions. Chromium refused the larger write. The export contained all entries and the earlier save survived a reload. After removing the limit, reimporting and reloading, the inputs, ticks and results matched. [Both runs](checks/quota945.txt) used a browser quota override. They do not measure physical disk exhaustion. Run from the Git checkout with the static game on port 8008.

    BASE=http://localhost:8008/ node evidence/checks/quota945.mjs
    BASE=http://localhost:8008/ node evidence/checks/quota945.mjs --disk

## Following the neck

[Both arms at both detail levels](checks/arms944.txt) showed lower peak changes in forward elbow and hand velocity. Run `python3 evidence/checks/arms944.py` with NumPy after the two landing runs in the study.

The [HUD comparison](checks/sleeve944.txt) returned to tick 656 after the landing. Every pixel matched the earlier view with each HUD setting. Serve the current game on port 4350 under /game/ and run `node evidence/checks/sleeve944.mjs`, then `python3 evidence/checks/sleeve944.py` with Pillow installed. The ten original screenshots are in screens/sleeve944 in the review archive.

[The shoulder comparison](../docs/arms.md) includes the reproduction steps for [0.9.43](checks/release-prior.json) and [0.9.44](checks/release-now.json). See the [motion and clearance checks](checks/arm944.txt), [twelve camera frames](checks/reach944.json) and [release checks](checks/release944.txt).

## Fence four under lights

[Six rendering samples](route943.md) include the night course. A Guided ride through The silver drachma cleared all 14 efforts in 1:05.39. At tick 3213 turning the HUD on changed 22,842 pixels. Turning it off restored every pixel.

[The night study](../docs/lantern.md) explains the fourth fence and the paired measurements for [0.9.42](checks/lantern-prior.json) and [0.9.43](checks/lantern-now.json). The [frame report](checks/lamps943.json) covers twelve views including the glow comparison. See the [light and geometry checks](checks/lantern943.txt) and [release record](checks/release943.txt).

## Turning after landing

[The landing study](../docs/settle.md) describes the changes to lean, pitch and knee travel. Compare [0.9.41](checks/settle-prior.json) with [0.9.42](checks/settle-now.json) at ticks 5751–5753. Each file covers the same 120 frames behind the rider. The [measurement report](checks/settle942.txt) includes all 100 landings and reverse seeks. The [release report](checks/release942.txt) includes the live keyboard ride, offline restart and clean build.

With Vite on port 5330 run `node evidence/checks/balance942.mjs` to reproduce [twelve camera views](checks/balance942.json). Look under screens/balance942 in the workspace review or extract balance-study-942.zip to watch the paired comparison and the live schooling round with sound.

## Hand to bit

[Rendering and frame timing](route941.md) covers a second clear round without recording and six views including the water and floodlit arena.

[The rein study](../docs/leather.md) explains the comparison and how to repeat it. The [motion report](checks/leather941.txt) tracks both hands over 100 landings. Frame records from [0.9.40](checks/leather-prior.json) and [0.9.41](checks/leather-now.json) include the forefoot contacts at 716 and 723 and the recovery at 734. The [release report](checks/release941.txt) covers the live ride, browser checks, offline update, simulation, build and outstanding art review.

Serve the source with Vite on port 5330 and run `node evidence/checks/bridle.mjs` to reproduce the [twelve browser views](checks/bridle941.json). They include a clean effort, a falling rail, dressage, a water landing and a second stadium under lights. Look in screens/bridle941 in the workspace review or open rein-study-941.zip for the paired comparison and continuous ride with sound.

## Through the rider’s back

[The rider study](../docs/flex.md) gives the commands and definitions. [0.9.39](checks/flex-prior.json) and [0.9.40](checks/flex-now.json) use the same Grandstand camera. The [motion report](checks/flex940.txt) covers 100 landings, 45,200 arms per build and 120 matched frames. The [release report](checks/release940.txt) includes browser, offline, native and build checks.

The [twelve views](checks/back940.json) include four frames from behind at the first vertical and three consecutive frames around the landing in water at tick 24878. At the downhill fence the visible right rein had changed by just over 14 mm between consecutive ticks in an earlier trial. The quicker recovery brought the largest field step to 12.78 mm. With Vite on port 5330, run `node evidence/checks/back.mjs` to capture the images. In the workspace review look in `screens/back940`. The small rider-study-940.zip contains the comparison and live ride with sound.

## From the grandstand

[The camera study](../docs/sight.md) explains the raised lens. Compare [Trackside](checks/sight-prior.json) with [Grandstand](checks/sight-now.json) frame by frame, see [the four runs](checks/trackside939.txt) and [the release checks](checks/release939.txt). The workspace review contains the paired camera film and the live recording with sound. The playable build is in [dist](../dist).

The [nine additional views](checks/grandstand939.json) cover dressage, cross-country water, a floodlit jump and two levels of detail. The back-rail replay shows zero faults at tick 1270 and four at tick 1306. Run `node evidence/checks/grandstand.mjs` with Vite on port 5330 to recreate the views. In the full review, look in `screens/grandstand939` for these images and in `screens` for the mobile controls.

## The tail in flight

[The motion study](../docs/wake.md) includes the commands for the paired browser capture and the independent landing checks. Compare [0.9.37](checks/wake-prior.json) and [0.9.38](checks/wake-now.json) by simulation tick. See [the landings](checks/landings-938.json), [replay and volume checks](checks/hair938.txt) and [browser results](checks/release938.txt). The workspace review holds the recordings and the new ZIPs. The historical restore command below remains at 0.9.36.

The first [ground report](checks/ground938.json) uses saved revision 8 traces, including the cross-country minima in the study notes. Repeating those inputs on [revision 15](checks/ground-current938.json) gave cross-country minima of 44.34 mm and 68.19 mm. The closest approach overall was 22.69 mm in round C for both revisions. Repeat with `node evidence/checks/wake-ground.mjs` and then append `--current`. Both passes check 793,100 positions. The new gallery uses revision 8 traces on the current renderer. The two-camera film and live round use revision 15.

With Vite on port 5330, run `BASE=http://localhost:5330/ node tests/survey.mjs` and `BASE=http://localhost:5330/ node tests/gallery.mjs` for the geometry report and the eighteen captures. Run `node tests/update.mjs` against a fresh build for interrupted installation and session handover. In the workspace review the gallery is under screens/gallery938. The smaller tail-study-938.zip includes the paired comparison, live ride and tables. Extract it and serve the tail-study folder with `python3 -m http.server 8008 --bind 127.0.0.1`.

## Light on the rail

[The sun shadow study](../docs/light.md) compares 120 paired frames, records 32 fixed camera samples and measures six riding views on software WebGL. The current game is in [dist](../dist). The 0.9.37 movies and ZIPs are in the workspace review. The repository contains [readable test results](checks/) and [the checksums of those downloads](checks/workspace-downloads937.txt). The older archive below remains at 0.9.36.

Comparing 1,100 successive frame pairs in the central part of each 44-second recording window, 347 changed by more than one grey level on average in 0.9.37, up from 314 in 0.9.36. At a threshold of two levels, the counts are 330 and 298. The longest gap between changes at the first threshold grew from nine video frames to ten. Recorder timing and compression influence these counts. The HUD and score sheet are visible in both films. Aligning their separately recorded in-game audio by end time gives approximate synchronisation.

In a [separate switch test](checks/light-modes.mjs) the same Trackside landing image returned byte for byte each time a detail level was restored. Run `node evidence/checks/light-modes.mjs` from the checkout with Vite on port 5330 to repeat [the check](checks/light-modes937.txt). The stress run cycled through four venues four times. Each venue reported one extra texture for the filtered depth attachment compared with 0.9.36. Geometry, texture and program counts repeated across all passes. The stress test ran alongside other tests, so its intervals reflect contention. For the isolated draws use the timing table in the study. See [resource counts](checks/stress937.txt) and the [schooling](checks/light937.json) and [field](checks/field937.json) timings.

## Archived version 0.9.36 review

The latest playable web build is already in `dist/` at the repository root. You can play without assembling this evidence.

To restore a copy of the original review site and its three downloads, run these commands from the repository root. This uses the Python 3 standard library. Allow 2 GB for the restored files. Choose a new output folder if you already have one.

    python3 tools/restore_review.py
    python3 -m http.server 8008 --bind 127.0.0.1 --directory local-review-0.9.36

[Play locally](http://127.0.0.1:8008/) · [Ground in view](http://127.0.0.1:8008/kit/#drawRide) · [Live ride with sound](http://127.0.0.1:8008/kit/#arenaRide936) · [Following the neck](http://127.0.0.1:8008/kit/#elasticRide) · [0.9.35 live ride](http://127.0.0.1:8008/kit/#arenaRide935) · [Over the irons](http://127.0.0.1:8008/kit/#receiveRide) · [0.9.34 live ride](http://127.0.0.1:8008/kit/#arenaRide934) · [First contact](http://127.0.0.1:8008/kit/#sunRide) · [0.9.33 live ride](http://127.0.0.1:8008/kit/#arenaRide933) · [Through the turn](http://127.0.0.1:8008/kit/#tiersRide) · [0.9.32 live ride](http://127.0.0.1:8008/kit/#arenaRide932) · [Into gallop](http://127.0.0.1:8008/kit/#extensionRide) · [0.9.31 live ride](http://127.0.0.1:8008/kit/#arenaRide931) · [Hind contact](http://127.0.0.1:8008/kit/#stanceRide) · [Earlier stadium ride](http://127.0.0.1:8008/kit/#arenaRide930) · [First vertical](http://127.0.0.1:8008/kit/#riseRide) · [Stadium film](http://127.0.0.1:8008/kit/#arenaRide929) · [Push off](http://127.0.0.1:8008/kit/#driveRide) · [Heel lift](http://127.0.0.1:8008/kit/#rollRide) · [After the ditch](http://127.0.0.1:8008/kit/#gatherRide) · [Live ride](http://127.0.0.1:8008/kit/#fieldRide928) · [Foreleg fold](http://127.0.0.1:8008/kit/#foldRide) · [Expert approach](http://127.0.0.1:8008/kit/#expertRide) · [The last ground stride](http://127.0.0.1:8008/kit/#hindPush) · [Cross-country takeoff](http://127.0.0.1:8008/kit/#push) · [Compare the rider](http://127.0.0.1:8008/kit/#hips) · [Compare the canter](http://127.0.0.1:8008/kit/#canter) · [Compare the takeoff](http://127.0.0.1:8008/kit/#poll) · [Listen to the selected sound designs](http://127.0.0.1:8008/kit/#sound919) · [Full round with live audio](http://127.0.0.1:8008/kit/#ride922)

To get only the ZIPs, run `python3 tools/restore_review.py --archives-only local-zips-0.9.36`. For an integrity check without additional disk space use `python3 tools/restore_review.py --verify-only`.

The archive is stored in parts because it exceeds the size of a single GitHub file upload. Each part is at most 3,300,000 bytes. The historical set contains the 0.9.18 review. The data, update920, update921, update922, update923, update924, update925, update926, update927, update928, update929, update930, update931, update932, update933, update934, update935 and update936 sets hold the changes for 0.9.19, 0.9.20, 0.9.21, 0.9.22, 0.9.23, 0.9.24, 0.9.25, 0.9.26, 0.9.27, 0.9.28, 0.9.29, 0.9.30, 0.9.31, 0.9.32, 0.9.33, 0.9.34, 0.9.35 and 0.9.36. Their maps point at unchanged compressed records. Python reads these ranges in place without writing any intermediate archives. The extras, extras920, extras921, extras922, extras923, extras924, extras925, extras926, extras927, extras928, extras929, extras930, extras931, extras932, extras933, extras934, extras935 and extras936 sets hold the two smaller downloads and distinct review assets. The script verifies all thirty-seven sets and reconstructs the exact ZIPs listed in [sha256.txt](sha256.txt). It also builds the local site without downloading anything. All movies here are captures of the game. The private reference material was used for comparison only.

The larger ZIP includes prior builds, recorded inputs, films, measurements, flags still open in the art review and the experimental comparisons. The source ZIP is the tested development distribution. This checkout also contains archival test utilities, the restoration tool and evidence data. See [the measured release record](../docs/release.md) for environment limits.

## Ground in view

[The ground visibility study](../docs/draw.md) compares 120 paired frames and measures six views on software WebGL.

The live recordings show similar cadence. The middle of the picture changed by more than one grey level on average in 311 of 1,100 successive frame pairs in 0.9.35 and 314 in 0.9.36. At a threshold of two levels the counts fall to 303 and 298. Each window lasts 44 seconds and ends two seconds before the end of the film. Compression and camera motion affect this comparison. See reports/flow-live936.log and review/flow-live936.json in the review archive.

The browser stress run repeated daytime schooling, dressage, night jumping and cross-country four times. Geometry, texture and shader program counts repeated for each scene across all four passes. These are renderer resource counts. The test does not track process memory. See reports/stress936.log and review/performance936.json. The stress run shared the machine with the native and simulation suite, so use the isolated draws in the study for timing comparisons.

To repeat these checks after restoring the review and starting Vite on port 5330, run

    python3 tests/flow-live.py local-review-0.9.36/kit/live-trackside935.mp4 local-review-0.9.36/kit/live-trackside936.mp4
    BASE=http://localhost:5330/ node tests/stress.mjs

## Following the neck

[The elbow and rein study](../docs/elastic.md) includes a frame comparison, mesh checks and 100 recorded landing windows.

## Over the irons

[The rider study](../docs/receive.md) includes 120 paired frames, 100 landings in both detail levels and the change to downhill shoulder motion.

## First contact

[The landing study](../docs/sun.md) includes the fixed-camera check, paired captures, simulation measurements and two timing runs.

## Stadium performance

[Through the turn](../docs/tiers.md) documents the paired timings, capture conditions and remaining slow frames.

## The last push

The [0.9.28 study](../docs/support.md) includes the Thalia comparison, the wider timing sweep and the results for the earlier 20 takeoffs listed below. The old CSV describes revision 12. Use tests/push-timing.ts to compare that simulation to the current revision 13.

## Over the toe

The [0.9.27 study](../docs/breakover.md) uses the same seven approaches with both detail settings, including the moments before takeoff. Use Orion · Heel lift in Replays to inspect the motion from the new camera.

## How far the shoulder moves before the jump in 0.9.26

After packaging, I repeated the [Ditch and fork measurements](../docs/gather.md) with an earlier start. Extract studies/source-0.9.26.zip from the review archive, run `npm ci` in that source directory and start `npm run dev -- --port 5226`. From this repository root run `node evidence/shoulder926.mjs`. The test uses Chromium, the full model, both forelegs and the same seven approaches. It measures the foreleg attachment relative to its rest position in the trunk frame. This includes motion of the shoulder blade. It does not measure a visible gap in the skin.

| Window around the jump, inclusive | Revision 11 maximum | Revision 12 maximum |
| --- | ---: | ---: |
| −44 to +51 ticks | 202.05 mm | 215.16 mm |
| −100 to +99 ticks | 215.05 mm | 215.16 mm |
| −100 to +99 ticks, planted only | 209.79 mm | 212.18 mm |

Both longer samples peak on Orion's wide line at fence 5, on the first tick the right forefoot is free. The old peak at tick 1027 fell two ticks before the original sample began. In revision 12 the limb releases at 1030, inside both samples. The apparent 13 mm increase in the short sample almost disappears over the longer interval. The excursion itself remains a concern. At 1030 the ankle is 188.94 mm beyond the reach of a fully extended chain from its rest attachment. Simply pinning the shoulder would break the leg lengths or move the foot. Review the timing of the support, ankle trajectory and trunk position together.

## Reproduce the remaining Expert takeoff gaps in 0.9.27

Run `npx --no-install tsx evidence/timing927.ts > /tmp/timing927.csv` after npm ci and compare with [timing927.csv](timing927.csv). The sweep drives 900 deterministic revision 12 approaches. It counts 30 refusals and 870 jumps. Each row records one of the 20 launches without a planted hind foot. The pace change and jump request columns are distance thresholds in metres. The steering and all other commands are generated by the script.

* Nine have only the left forefoot on the ground (mask 2). The last hind contact was 2–5 ticks earlier. The lower hind sole is 3.92–46.02 mm above the local ground.
* Eleven have no foot on the ground (mask 0). The previous hind contact was 34–35 ticks earlier. The lower hind sole is 1.60–34.18 mm above the ground. In these cases the rider asked 0–13 ticks before the launch.

The simulation runs at 120 ticks per second. The gap column counts ticks since the last support flag on either hind leg. Height is the simulated sole centre above the analytic terrain. Neither measure includes a visual estimate from the animation.

## Performance samples for 0.9.31

The live ride in the [release report](../docs/release.md) measures actual browser frame intervals with recording enabled. A separate probe rendered seven warm frames per scene at 680 × 384 on WebGL 2 with SwiftShader. It waited for a pixel readback on every draw. These samples include the time to wait for the software renderer. They do not measure a hardware GPU. Draws and triangles below refer to the fourth sampled frame.

| Scene | First draw (ms) | Warm median (ms) | Submissions | Triangles |
|---|---:|---:|---:|---:|
| Schooling | 3,053 | 127.7 | 194 | 227,256 |
| Course C | 2,739 | 146.2 | 204 | 192,045 |
| Cross-country | 4,476 | 149.4 | 180 | 190,163 |
| Dressage | 1,878 | 102.3 | 150 | 136,479 |

The schooling sample counted 65,842 triangles across the front and rear seating tiers in the last frame. The terrain accounted for 52,816 triangles on the cross-country sample. These are candidates for distance-based simplification. The counts alone cannot establish how much time a reduction would save.

Run the following with Vite serving the source on port 5330 and a separate server hosting the staged game on port 4311.

    BASE=http://localhost:5330/ node tests/resources.mjs
    BASE=http://localhost:5330/ VERSION=931 node tests/pass-times.mjs scenes-short
    BASE=http://127.0.0.1:4311/game/ node tests/delivery.mjs

See reports/scenes-short931.json, reports/resources931.json and reports/delivery931.log in the review ZIP. The memory report estimates geometry buffers, mapped textures and shadows from scene data. Driver allocations can differ.
