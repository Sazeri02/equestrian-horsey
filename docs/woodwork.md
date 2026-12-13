# Reading the fence · 0.9.11

Choose **Training → Cross-country school → Water complex → Fence 10**. Select Guided, start riding and tap W four times. From Follow, look between the flags for the blue line across the lower face. Ride **Ditch and fork → Fence 4** as a second exercise. To continue to the choice of two routes at 5, ride the connected sector.

Open **review/compare.html#timber** in the extracted review archive. The film uses two portions of one saved round. The ten views below it compare the same camera and tick in 0.9.10 and 0.9.11. Drag the division or use the slider with the keyboard. The pictures and films are real browser output from original game scenes.

## How to read the evidence

| Time in motion/country911.mp4 | Camera and game ticks | What to look for |
| --- | --- | --- |
| First three seconds | Follow, bank 10, 18783–19138 | The right number comes into view beside the horse. The painted edge remains visible until the horse passes over it. At 2 s the crest is below the tail. Both ends of the bank stay visible. |
| Last three seconds | Tactical, ditch 4, 7461–7816 | The dark opening appears before the takeoff. At 5 s the bed and both lips are visible behind the horse. The two routes to 5 separate ahead. |

Each shot has 72 frames. One frame advances five 120 Hz simulation ticks. The film plays at 24 frames per second and is silent. The clips jump between two parts of the round at 3 s. The review used the full six seconds at 3 samples per second and a closer look at 1.92–2.55 s at 12 samples per second. The preview also offers live keyboard recordings with game audio. Those recordings retain slow frames and startup time.

For the 1120 × 630 pictures, seven inspection views place the camera beside a question. The other three use the riding cameras. Tick 18971 is the chase approach, 19055 is the side view just before fore support and 7665 shows the choice beyond the ditch. The last inspection view uses Performance at 13. All others use Full. The stills and film use Chromium, WebGL 2 and SwiftShader. See review/country-910.json, review/country-911.json and review/country-movie911.json. The inputs are in tests/traces/xc.json.

## Design and limits

The two uploaded films show stadium jumping. The chase passage reveals how a cluster of flowers and the high ends of a fence enter a turn. The broadcast shows the blue and green end panels obscuring the horse during a lateral pan. Those observations support keeping the number outside the jumping lane, keeping flowers low and carrying a narrow light edge along the bank. The country design and construction details are interpretations of sections 06 and 16. Neither film establishes the historical shapes or positions of these obstacles. See the [recording ledger](reference-ledger.md).

The loop has 35 numbered questions and three alternative ways through. The 38 models comprise 23 timber profiles, including the water entries and three wider branches, four banks, eight brush tops and three ditches. The raised bank is a timber-faced obstacle on the original slope. Its core spans 35 cm. The top meets the two scoring planes at the nominal front and back heights. Packed fill and uprights extend into the hillside. Wood grain, knots, checks and wear use a repeating generated material with roughness 0.83. Full uses a 512 × 128 tile and a 0.006 bump scale. Performance halves both tile dimensions and omits bump mapping. The geometry uses one extra colored, textured draw per visible fixed obstacle. The red triangular and white rectangular markers move in the same prevailing direction as the tree tips. The wider line retains a separate amber collar.

The field has its own chalk and earth tiles, with a darker approach to the two water complexes. Ditch openings are cut through both the variable-width track and the rolling terrain. A sloped wooden lining and uneven bed occupy the opening. They are visual geometry. Simulation revision 7 still tests the two lips. The judge does not simulate a foot falling into a hole or rolling on individual rocks. There is no new drop in the landing surface at a bank. The 5,570 m reference distance still measures the continuous analytic terrain along the main line. No new measurement is claimed for the historical venue.

The chase study shows stronger separation between the fence and its surroundings. Brush still looks angular close up. The flags read more clearly against dark ground than pale sky. The tail foreshortens quickly on the bank landing and spectator designs recur. The distant hillside, water reflection and temporal stability on real graphics hardware remain open.

## Measurements

- tests/woodwork.ts rebuilt 38 shapes in each detail setting and checked replayable wind. The new geometry totals 94,330 triangles in Full and 35,376 in Performance across the whole course, with a maximum of 4,450 and 1,428 on one question. Only nearby questions render.
- The test sampled 486 timber and bank heights per setting, 108 track rays and 300 streamed terrain rays. Twenty-one cuts over a four-tile corner had a maximum area error of 0.000031 m². Sampled ditch bed depths were 0.238–0.342 m in Full and 0.256–0.346 m in Performance. Reports are in reports/wood911.log and reports/test911.log.
- tests/over-country.ts ran six Guided rounds using three horses and both line choices. Across 4,337 samples above the 38 models, the lowest separation between an airborne simulation point and the drawn Full surface was 0.193 m over timber, 0.476 m over a bank, 0.354 m over brush and 1.625 m above a ditch bed. These measurements refer to the contact point at each simulation tick within the spread. They exclude hoof volume, wing collisions and the intervals between samples. Read reports/over911.log.
- The reference ride on Thalia took 571.08 s on the direct route and 571.58 s taking the three wider branches. Both earned each question once. The three horses also finished 153 direct and wide practice variations. The release report covers frame timing, memory estimates and unverified hardware targets.

## Commands

Run the ordinary build and test commands in [release.md](release.md). Start the source development server at port 5173. For a historical comparison use the 0.9.10 tree on port 5199 and the current capture script. The previous pictures are preserved in the review archive. Use the staged web distribution for the continuous recordings.

    npx --no-install tsx tests/woodwork.ts
    npx --no-install tsx tests/over-country.ts
    BASE=http://localhost:5199/ VERSION=910 node tests/country-study.mjs
    VERSION=911 node tests/country-study.mjs
    VERSION=911 node tests/country-study.mjs --film
    PAGE=http://localhost:4201/kit/#timber node tests/country-page.mjs
    BASE=http://localhost:4201/game/ PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --bank
    BASE=http://localhost:4201/game/ PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --ditch

The page test also works with PAGE pointing at the extracted review/compare.html#timber on a local HTTP server. It checks all twenty images, both time cues, speed, dragging and keyboard adjustment at desktop and 375 px widths. The browser path above belongs to the test environment. The recording scripts need Playwright's video binary, FFmpeg and FFprobe.
