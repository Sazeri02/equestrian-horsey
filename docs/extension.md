# Into gallop · 0.9.31

Open **Replays → Orion · Into gallop**. Compare **Current** and **Earlier** at tick 425. Step back five ticks to see the left hind plant, or select **Extend** and play at quarter speed. The **Footwork** camera follows the lower leg. Use **Broadside** on the review page to see the horse and rider together.

## First vertical

The rider opens the stride at tick 355 with eight metres left. Gallop starts at 368. The left hind, right hind, left fore and right fore strike at 369, 378, 399 and 410. The left hind plants again at 420 and stays through 428, nine samples at 120 Hz. At 425 the horse commits at 7.862 m/s, 3.336 m out. The foot releases at 429. The horse passes the fence at 476 and lands at 527.

At commitment the lower hind shoe was 153.44 mm above the grass in revision 14. In revision 15 the white sock is over a grounded shoe. The browser test checks the rendered shoe transforms over 96 ticks per version at both detail settings. Both new windows show support at takeoff. Neither old window does. Across 58 planted samples in the new windows, the largest measured slide was 0.00171 mm and the maximum vertical error was 0.149 mm rounded up. Ten reverse seeks also passed. These results cover one approach. Overlap in profile and quick changes of swing speed still need review.

## What changed

The canter diagonal separates gradually into gallop beats from 7.1 to 7.86 m/s. The duration of support and the height of swing change with speed. The stadium approach uses the requested pace to estimate the upcoming stride. It carries existing contacts across the gait change, lets the hind feet settle sooner after a landing and limits fore-and-aft hind swing near full extension. The clock and scoring use the same cadence as before. Saved rides retain their original revision.

The earlier trial lost support on 59 of 1,036 acceleration jumps. It also changed 191 rail readings and shifted two events. An intermediate revision still missed one of 11,544 launches on course D. When the pace increased from +0.55 to +1 at 5.5 m, only eight ticks of gallop preceded takeoff at tick 4580. The advancing hind was 8 mm high on the preceding tick. Allowing an extra 0.015 cycle of advance under extension fixed the gap. The cap on backward adjustment is unchanged.

## Six stadium courses

Identical Guided inputs drive the archived and current simulations. The test compares every event except footfalls, including the exact tick and depth of a rail contact. It also checks the final result, clock and effort count. A supported launch requires the same hind foot grounded on the previous tick and on the takeoff tick.

| Test | Rides finished | Jumps | Unsupported in revision 14 | Unsupported in revision 15 |
|---|---:|---:|---:|---:|
| Three horses at five pace settings | 78/90 | 1,022 | 22 | 0 |
| Orion at 31 extended settings | 186/186 | 2,294 | 489 | 0 |
| Orion accelerating at 5 to 18 m | 84/84 | 1,036 | 372 | 0 |
| Four starting paces, acceleration at 4.5 to 14 m every 0.25 m | 936/936 | 11,544 | 4,025 | 0 |

Some input settings overlap. The 12 incomplete rides in the first set also failed to finish in the archived simulation. The competition events matched exactly across all sets. The shortest strike interval for the same foot ending in gallop was 36 ticks. Maximum measured hind swing per tick on the sampled gallop approaches reached 95.01 mm along the body and 61.17 mm vertically, rounded up. These are simulation measurements. The [moving references](reference-ledger.md) do not establish exact loading, clearance or forces.

## Reproduce

From the source root after npm ci, use the [study commands](../tests/studies/README.md). For the WebGL recordings run the following in separate terminals with Chromium, Playwright and FFmpeg installed. The film uses a fixed camera and one render per tick, independent of live frame rate.

    npm run dev -- --port 5330

    BASE=http://localhost:5330/ node tests/extension-shoes.mjs
    BASE=http://localhost:5330/ node tests/extension-film.mjs

In the review download open review/compare.html#extensionRide through localhost. The film is motion/extension931.mp4. The measurements are in review/extension931.json and reports/shoes931.log. The intermediate miss and the final sweep are in reports/firstgrid931.log, reports/remaining931.log and reports/grid931.log. The discarded experiment is in reports/trial931.log.
