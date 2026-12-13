# A turn and a jump · 0.9.12

Use **Compare motion** in Game files or open review/compare.html#pace in the extracted review archive. Start with Both, then choose one version and switch at the same frame. The right turn shows the stadium in motion. First fence follows a canter from the side. Over the rail pauses at tick 661. The slider and the two single-frame buttons let you follow the rider's hands through the landing. Under the film are nine native-resolution scenes, each captured in both versions.

### What to look for

The [reference ledger](reference-ledger.md) logs the passages from horse1.mp4 and horse2.mp4 I watched for this change. The side-on bay and the pursuit camera behind the grey were the two main visual references. In the new browser frames the rider stays slightly to the left through the bend while the board goes past. At the first fence, the hands travel forward with the neck and the leather remains visible against the shoulder. At 680 pixels wide, a small adjustment to the apparent thickness of the narrow edge of each rein helps hold that line. The centre of the leather still runs through the same attachment points.

The main limitation in live play on the test machine is the distance the leg travels between frames. In the recording of the guided ride, compare 14.93 s and 15.27 s. The horse is at the base of the fence and then over it. Slowing down live video cannot recover an omitted pose. A separate recording samples the simulation every five ticks, so the approach can be inspected at regular intervals. It has no sound. For actual cadence, startup, game audio and the HUD use motion/live912.mp4, live-bank912.mp4 or live-ditch912.mp4. The generated game mix was captured at the output bus, then joined to browser video by duration. The offset is approximate.

The rear seats are simpler and the far stands have larger gaps than in the references. Some grass detail shimmers at distance. Fine edge contrast is softer at the compatibility resolution. The upper arm and folded knees and close hair still need independent visual work. High-end hardware and prolonged live play remain unmeasured.

### Same inputs

Both halves of motion/pace912.mp4 use the schooling input log, Chromium 156 with SwiftShader WebGL 2, the 18,000-triangle compact horse and a 680 × 384 draw buffer. The 1,360 × 384 movie joins the two native frames horizontally. One edit at 2.50 seconds goes back to an earlier fence.

| Frames, counted from 1 | Simulation ticks | Camera |
| --- | --- | --- |
| 1–60 | 1660 through 1955 | Follow, after fence 3, 60.84° heading change |
| 61–120 | 466 through 761 | Trackside with a −0.095 rad offset, fence 1 |

The camera is reset once per section. For each clip the harness restores the earlier hoofprints and starts 110 ticks before the first sample. At all 120 samples, 32-bit FNV-1a fingerprints matched across builds for the simulation array, horse joint matrices, rider torso and hands, feet, rein endpoints and camera listener properties. The test is a regression check on those values. It cannot certify pixel identity, visibility at every angle or correct anatomy. See reports/pace912.log and the two sets of review/pace-*-movie.json. Mean calls for these frames increased from 113.43 to 129.28 while mean submitted triangles fell from 197,393 to 117,200. The renderer statistics include shadow passes. The 18 PNG captures have separate camera and tick records in review/pace-*-photos.json.

### Work per frame

The short test presents seven measured samples per scene after two discarded iterations in each mode, with a forced one-pixel read after each draw. The two builds ran separately. Figures below are medians in milliseconds. The first draw begins after constructing the scene. Variation from software scheduling and driver work is included. These intervals are wall time, and cannot isolate GPU time.

| View and starting tick | 0.9.11 warm | 0.9.12 warm | 0.9.12 first draw |
| --- | ---: | ---: | ---: |
| Schooling 545 | 305.6 | 148.4 | 2,934 |
| Night 2730 | 281.6 | 132.8 | 2,301 |
| Field 21305 | 259.5 | 112.6 | 3,595 |
| Court 3120 | 191.1 | 99.3 | 1,563 |

The [release report](release.md) has the separate 36-sample timing run, resource checks and actual keyboard recordings. The 80-batch CPU check measured 0.838 ms per pose at the compact median and 1.700 ms for the full model. The simulation median was 0.0006 ms per tick in both cases. The CPU check excludes rendering.

- The venue now keeps common indexed vertices. Spatial sections in the camera and shadow frusta let the renderer skip invisible track. All 63,130 triangles of the loaded trail sample are accounted for across 55 sections, including cuts at ditches. The compact setting simplifies the underside of seating, the most distant spectators, ground lighting and distant contours.
- The compact software WebGL 2 path draws the world into a single-sample colour target and evaluates the current pixel and its four neighbours. The effect operates on 3D edges and bright points without blending earlier frames. The HUD stays at page resolution. Hardware retains its existing multisampling path. The software target requires additional colour and depth storage, roughly 2.09 MB for 680 × 384 at four bytes each per pixel.
- Auto collects 21 frame intervals. An isolated slow frame can no longer trigger a reduction on its own. At the first level background spectator updates are limited to 20 Hz. The next level limits vegetation updates to 15 Hz and narrows the shadow area to 22 m. Only hardware then reduces internal scale, in up to three steps. An effort holds the current level through the first 0.38 seconds of recovery. The controller uses a cooldown after changes and requires three good windows before restoring detail. Manual presets and replay keep fixed scale. The simulation stays at 120 Hz.
- The first repeated course test found one additional texture per change. The cause was a map on the new diffuse ground material. The release disposes that map when switching venue. reports/stress912-diagnostic.log records the failure. reports/stress912.log records the four subsequent successful cycles. The change concerns resource disposal and leaves the images and ride inputs unchanged.

### Reproduction

Run the current development server on 5173. For the historical side use an extracted 0.9.11 source tree served with Vite on 5198. Execute both sets of harness commands from the current tree. Chromium, Node and ffmpeg are required. Run the timing probes sequentially. The supplied JSON files and paired recording allow comparison without the earlier installation.

    BASE=http://localhost:5198/ VERSION=911 node tests/pass-times.mjs scenes-short
    VERSION=912 node tests/pass-times.mjs scenes-short
    BASE=http://localhost:5198/ VERSION=911 node tests/pace.mjs --film
    BASE=http://localhost:5198/ VERSION=911 node tests/pace.mjs
    VERSION=912 node tests/pace.mjs
    VERSION=912 node tests/pace.mjs --film
    node tests/pace-compare.mjs 911 912 --join
    node tests/cost.mjs
    node tests/resources.mjs
    node tests/stress.mjs

The comparison script can join the 120 PNG pairs via the same ffmpeg command used separately for the review archive. All the study files are separate from the playable distribution. For the review page, serve the extracted review folder with a local HTTP server and set PAGE to its review/compare.html#pace. The release check used the following commands.

    PAGE=http://localhost:4202/kit/#pace node tests/pace-page.mjs
    PAGE=http://127.0.0.1:4281/review/compare.html#pace node tests/pace-page.mjs
    BASE=http://localhost:4202/game/ PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --bank
    BASE=http://localhost:4202/game/ PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --ditch
