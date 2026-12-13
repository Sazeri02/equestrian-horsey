# Hand to bit · 0.9.41

Watch the first vertical in the workspace comparison or extract rein-study-941.zip. Choose **Reins**, then **Gather**. Step forward through ticks 734–737. In 0.9.40 the strap goes from almost straight to visibly looped in a few frames. The new curve starts gathering sooner. Try the forefoot buttons at 716 and 723 to see the cost of this change. On the near side at 716, the middle hangs 62.2 mm below the straight line between glove and bit, up from 25.4 mm. The hand still follows the neck. The leather can be hard to distinguish against the coat.

The [footage ledger](reference-ledger.md) records the two moving sequences that informed this check. The video shows the sequence of movements, but it does not give a physical measurement of slack. All distances below come from the game.

## What changed

Near a straight line a small change in the available length can cause a large change in how far the middle drops. During the jumping release, web/rein.ts sums the lengths of the same 20 spans used to draw each rein. It rounds the length limits over a 40 mm scale and uses 12 bisections to find a drop between 25 and 219 mm. The release weight in web/pair.ts blends back into the ordinary contact profile. The calculation is local to each pose so a replay can seek in either direction. This is a visual approximation. It does not calculate tension at the mouth.

## Measured change

The columns show the largest absolute change in one 120 Hz tick, in millimetres. Drop is vertical displacement of the midpoint relative to the straight line. Length follows the rendered centreline between the two ends. Each row includes both hands and both levels of detail.

| Sample | Measurement | 0.9.40 | 0.9.41 |
|---|---|---:|---:|
| Stadium | Drop | 40.902 | 9.816 |
| Cross-country | Drop | 37.788 | 9.449 |
| Stadium | Length | 13.785 | 11.495 |
| Cross-country | Length | 12.783 | 11.333 |
| Stadium, extended | Length | 13.785 | 12.683 |
| Cross-country, extended | Length | 13.344 | 13.112 |

The original 113 poses per landing run from 58 ticks before the recorded end of the jump to 54 ticks after it. Adding seven earlier poses leaves peak drop unchanged. It makes the improvement in peak length change much smaller on the field. The peak values do not establish a benefit in every pose.

Five revision 15 recordings include 30 stadium and 70 field landings, with repeated lines. The extended comparison uses 24,000 poses, 48,000 arms and 800 out-of-order seeks per build. Elbows, grips, bits and contact masks matched. Maximum endpoint error was below 0.000126 mm. The lateral guides were unchanged. The dense clearance test found zero centres inside the body in 48,360 samples from 620 poses. A separate 176-pose check including dressage found zero in 17,316. Neither proves clearance of every ribbon edge, buckle or finger.

The paired clip shows 120 consecutive rendered poses, ticks 656–775, at 24 fps or one fifth speed. Each side is a 680 × 384 WebGL 2 Compact render. Pose hashes for horse, rider, boots and bit, simulation hashes and draw counts matched. The [live run](release.md) is separate and includes audio and capture overhead.

## Reproduce

Use Node 24, Chromium, FFmpeg and npm ci in each checkout. Serve 0.9.40 at commit 831e336 with npm run dev -- --port 5360 and the new source with npm run dev -- --port 5330. Run the following in the new source folder. Reports and frames go in the sibling review folder.

    npx --no-install tsx tests/rein.ts
    BASE=http://localhost:5360/ VERSION=940 node tests/leather.mjs
    BASE=http://localhost:5330/ VERSION=941 node tests/leather.mjs
    node tests/leather-check.mjs
    BASE=http://localhost:5330/ REQUIRE_CLEAR=1 VERSION=941 node tests/strap.mjs
    BASE=http://localhost:5330/ node tests/leather-fit.mjs
    BEFORE=http://localhost:5360/ BASE=http://localhost:5330/ node tests/leather-film.mjs

The curve test checks 4,500 profiles, including symmetry and monotone payout. For the comparison controls, serve the extracted rein-study folder on port 8008 and run the following.

    PAGE=http://127.0.0.1:8008/#leatherRide node tests/leather-page.mjs
