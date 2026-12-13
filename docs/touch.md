# Taking the weight · 0.9.52

Open **Replays → The last stride**. Select **Balanced**, **Moments → Before landing**, then **0.05×** and Play. Use Space to pause and the arrow keys to move one tick. The landing is at tick 875. Switch to **Deep** and select **Before landing** again to follow the same phase of that effort at tick 878. The Late line ends in a refusal and offers no landing. Regular jumping replays also list each landing by fence.

## What changed

The last airborne pose and the beginning of the next display interval share a timestamp. The display previously adopted the new grounded stride, so the horse’s shoulders and rider could move even before the clock advanced. The display now carries the last airborne phase through to first support and interpolates the remaining flight. Knee and clavicle adjustments use the same fraction of the last interval even when the physical flight ends between simulation ticks. Scoring and recorded hoof targets stay unchanged.

The Grandstand comparison begins with two images of that single instant. Each following step advances 2.08 ms. Watch the glove and white cuff or choose **Full frame** to follow the whole pair. The slider reports one glove relative to the horse. The comparison uses the game renderer in Chromium with SwiftShader WebGL 2 at full detail. The three replay screenshots below it show two landings and a refusal. The separate video records a live round.

## Measurements

Largest position jump in millimetres across the shared instant in 0.9.51. Each row includes both arms at full and reduced detail. All six columns measured 0.00 mm to two decimals in 0.9.52.

| Group | Efforts per setting | Glove | Elbow | Shoulder | Bit | Hip | Head |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Stadium | 30 | 20.81 | 19.54 | 19.66 | 1.41 | 18.33 | 20.91 |
| Field | 70 | 19.61 | 17.11 | 16.99 | 11.25 | 16.50 | 16.63 |
| Balanced | 1 | 15.20 | 14.19 | 14.29 | 1.02 | 13.05 | 15.06 |
| Deep | 1 | 15.29 | 15.36 | 15.77 | 0.57 | 14.61 | 16.67 |

The largest stadium glove displacement over a quarter tick fell from 12.98 to 3.96 mm. A field bit now moves up to 2.82 mm in one quarter tick, up from 0.99 mm, as its previous instantaneous change spreads across the interval. At 99.999% of the interval the largest remaining difference from the landing pose was below 0.001 mm at these landmarks. Both arm lengths and glove attachment held. All 204 cases reproduced the midpoint after a reverse seek. The simulation states, whole poses, support masks and 1,224 sets of four hoof matrices matched the previous build. These checks cover Thalia on five course traces and two recorded lessons. They do not guarantee correct force, timing or joint shape for all horses.

## Horse rig

The shipped horse body uses 21 joints at both detail levels. The main mesh has 40,002 vertices and 80,000 triangles. The compact one has 9,002 vertices and 18,000 triangles. The new full-detail target is about 100 functional bones, 200,000 vertices and 350,000 triangles. Track that mesh separately from the rider, tack and lighter models. Test visible detail, deformation and frame times before making it a default.

The inverse kinematics in web/limb.ts solves a three-link leg from a moving shoulder or hip to a fetlock anchored by the hoof pose. On uneven terrain web/pair.ts samples four points to orient the shoe. The rider uses two-link knee and elbow solutions in web/equitation.ts to reach the stirrups and grips. A reach limit and moving shoulder allow the elbow to stay bent. These constraints need to remain intact when adding skin and muscle controls.

## Reproduce

Serve 0.9.51 with Vite at 127.0.0.1 port 5372 and the current source on localhost port 5330. Run these commands from the current source with Playwright, Chromium, Python and NumPy. The earlier source is included in the review archive under studies.

    mkdir -p evidence/checks
    BASE=http://127.0.0.1:5372/ VERSION=prior952 node tests/touch.mjs
    BASE=http://localhost:5330/ VERSION=touch952 node tests/touch.mjs
    python tests/touch-check.py
    node tests/touch-views.mjs
    BASE=http://127.0.0.1:4379/game/ node tests/land-game.mjs
    node tests/touch-page.mjs

The last two tests use the staged game and workspace review page. See the [release report](release.md) for the extracted archive command and the [reference ledger](reference-ledger.md) for the observed landing sequences and their limitations.
