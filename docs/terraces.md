# From the saddle · 0.9.13

Open **Game files → See the stadium** or the extracted review archive at review/compare.html#stadium. Play Both to compare the same canter in two versions. For a larger image, choose either version and switch at any time. The slider, frame buttons and three shortcuts work at a standstill. Use **Full round** for the live browser ride.

### The view through a right turn

I used the grey horse's turn in horse2.mp4 and three different pans in horse1.mp4 as the primary visual references. The [four observations](reference-ledger.md) explain which windows I watched. Three features of the earlier ride were distracting. The arena opened out into empty sky through the stands, a single coloured wall moved as one strip, and a fine regular dot pattern slid across the grass. The stands now have a bank underneath, the white boundary runs in front of fabric screens with a lane between them, and the grass has irregular fine flecks. Check the end of the turn at 3.75 s, then follow the near wing past the rider in the side view.

The six-second film joins two excerpts of a clean guided ride. Chromium used SwiftShader WebGL 2, the full 80,000-triangle horse and a 960 × 540 draw buffer per version. Every fifth simulation tick was rendered. The paired film preserves both uncropped views at 24 fps. There is one cut. The live recording keeps loading, frames that lasted longer than expected, game sound and the HUD.

| Frames, counted from 1 | Ticks | View |
| --- | --- | --- |
| 1–96 | 1660–2135 | Follow, right after fence 3. The next target is 4, the heading changes by 93.35°. |
| 97–144 | 514–749 | Trackside, the approach to fence 1 through first landing. The over-rail shortcut goes to tick 664. |

The 32-bit fingerprints of the state, body transforms, rein ends and camera agreed for all 144 samples. The ten additional pairs of views have matching ticks, camera indices and foot probes. For this particular film, mean draw submissions increased from 156.0 to 170.0 and triangles including shadow work from 540,360 to 586,567. Detailed frame reports are in review/stadium-912-movie.json and review/stadium-913-movie.json. The performance setting and the larger model have separate costs in [release notes](release.md).

### Fabric and seating

The documented 90 × 120 m rectangle is unchanged. A 5.6 m entrance interrupts 414.4 m of white fencing. Forty-nine animated fabric sections wrap the perimeter 2.96 m outside the field line. Four pins keep each section attached while it sags and catches the wind. The free edges of 36 flags move above the stands. The dimensions of this lane, the crest rail, tents, stairs, flags and number of rows are design choices. This is a reconstruction. The historical dimensions and race distance have separate entries in the ledger.

In the nine-second fabric test the largest sampled movement in depth was 8.48 cm. The seating test samples 143 positions in each of three venues at two detail levels. The number of people is constant when the camera moves or the detail changes. There are 2,973 in schooling, 4,351 at night and 618 at dressage. These are designed attendances. The seats visible through the groups of spectators are intentional. At close range some spectators follow the horse. The upper seating still shows repeated poses, faces and spacing.

### When a pole falls

The second fence uses the stored contact ride. At tick 1271 the back rail comes off its cups. The penalty is still zero at tick 1290 and four by tick 1310. The front sections lean after a short delay. Sample responses at 18, 40 and 62 m begin after 40, 60 and 79 ticks. In the full scene two blocks had moved at 1310, five at 1330 and nine at 1390. Compact showed four, seven and twelve. Detail levels group spectators differently. Both returned to rest by 1700. Rewinding to 1350, 1310 and 1270 reproduced the recorded transforms. The character state agreed across both settings. The crowd close-ups in the viewer hide the horse so the front row is visible. The clothes and lean are artistic choices. The videos did not provide measured reaction times.

### Reproducing the views

Use the installation steps in README.md. Start the current Vite server on 5173. For the previous build extract studies/source-0.9.12.zip from the review archive separately, install its dependencies, build it and run npm run dev -- --port 5199 in that folder. Run the comparison commands in the current source. Chromium and FFmpeg are required. The tests write to ../review. Avoid running multiple rendering jobs during a timed measurement.

    npm test
    VERSION=913 node tests/terrace.mjs
    BASE=http://127.0.0.1:5199/ VERSION=912 node tests/terrace.mjs
    node tests/rail-crowd.mjs
    VERSION=913 node tests/pace.mjs --stadium
    VERSION=913 node tests/pace.mjs --stadium --film
    BASE=http://127.0.0.1:5199/ VERSION=912 node tests/pace.mjs --stadium
    BASE=http://127.0.0.1:5199/ VERSION=912 node tests/pace.mjs --stadium --film
    node tests/stadium-compare.mjs 912 913 --join
    VERSION=913 node tests/pass-times.mjs scenes-short
    BASE=http://localhost:4203/game/ node tests/live.mjs --stadium
    PAGE=http://127.0.0.1:4281/review/compare.html#stadium node tests/stadium-page.mjs

The production game in that example is staged on 4203 per release.md. For the last command, serve the extracted review root on 4281. The viewer is only in the review archive and development preview. The single-view helper and the side-by-side encoder both select all 144 samples in stadium mode. Earlier compact comparisons still select 120. The archive preserves the first timing run as passes-913-overlap.json because a second renderer was running. Use passes-913-scenes-short.json for the repeat. The short probe includes a readback and seven warm draws per scene. The [continuous ride](release.md) is more informative for playback.

The improved separation between posts, fabric and the back row makes the turn easier to read. Remaining work includes the repeat in distant spectators, fine grass shimmer, abrupt changes in grade at the edge of the bank and the stiff folds of the front knees. Software frame delivery still leaves large gaps between poses. The visual review remains open.
