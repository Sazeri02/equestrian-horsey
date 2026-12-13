# Through the rider’s back · 0.9.40

In the workspace review, open `/kit/#flexRide`, select **Rider**, then step through **Reach**, **Left fore**, **Right fore** and **Recovery**. Use **Full frame** to see the entire effort. Both versions show Thalia from the Grandstand camera. The separate live round includes the actual frame delays and game sound.

## What moves

The pelvis still follows the saddle. Two additional pivots move the lower back and chest. The jacket, collar, bib and neck deform with them. The head and shoulder targets use the chest frame. The arms then solve to the grips. Canter and rising trot allow the back to flex with the stride. Formal sitting trot uses a smaller movement at twice the stride frequency. The jump motion follows the order observed in the [moving references](reference-ledger.md). Pivot heights, response curves and rotation limits are design choices.

At the end of a flight the last fraction of a simulation tick may contain very little saddle motion. The knees now allow up to 9 mm more clearance as the rider descends. The amount depends on the fraction of the flight remaining at the last airborne sample. The rider returns to the original seat height within four ticks of landing. The lower back also allows the saddle to slide under the shoulders. Cross-country uses a quicker return to avoid a sharp pull on the reins. The system uses the current pose, flight duration and recorded contact time. Seeking needs no animation history.

## What changed

These are changes in velocity between consecutive 120 Hz simulation samples, in m/s, relative to the travelling horse. Each window runs from 20 ticks before the landing event to 36 ticks after. Each median is the lower middle of the per-landing peaks. The field measurements include repeated approaches.

| Head motion | Stadium 0.9.39 | Stadium 0.9.40 | Field 0.9.39 | Field 0.9.40 |
|---|---:|---:|---:|---:|
| Median peak along direction of travel | 0.675 | 0.438 | 0.955 | 0.667 |
| Highest peak along direction of travel | 2.104 | 1.124 | 1.701 | 1.110 |
| Highest peak across all three axes | 2.390 | 2.027 | 3.166 | 2.063 |

Across 30 stadium and 70 field landings, both detail levels gave 35,110 sampled poses and 800 successful out-of-order seeks per build. On the first vertical the largest fore-and-aft head movement in one tick fell from 22.02 to 17.46 mm. At first fore support the line from the seat to the near shoulder inclined 17.8° from vertical, previously 20.4°. At second support the angle was 17.9°, previously 18.8°. At tick 736 it reached 26.0°. The two forefeet still took weight at ticks 716 and 723. All 120 paired hashes of horse bones, boots, bit anchors and simulation state matched.

A second pass measured 45,200 arms per version. The elbow stayed below 148° and the largest rein endpoint error was under 0.001 mm. The highest one-tick change in visible rein length went from 11.80 to 13.79 mm in the stadium and from 12.82 to 12.78 mm on the field. The stadium grip’s peak forward velocity change also rose from 0.453 to 0.490 m/s. Fast movements remain visible. Two pivots still simplify the back. The rein curve does not model tension or continuous sliding through the fingers.

## Repeat

Serve commit 61c63d2 on port 5359 and the current checkout on port 5330 with `npm run dev -- --port 5330 --strictPort`, changing the port for the earlier build. Use the current checkout for these commands.

    npx --no-install tsx tests/back.ts
    BASE=http://localhost:5359/ VERSION=flex939 node tests/receive.mjs
    BASE=http://localhost:5330/ VERSION=flex940 node tests/receive.mjs
    node tests/flex-check.mjs
    BASE=http://localhost:5359/ VERSION=flex939 node tests/elastic.mjs
    BASE=http://localhost:5330/ VERSION=flex940 node tests/elastic.mjs
    node tests/flex-arms.mjs
    BASE=http://localhost:5330/ node tests/hips.mjs
    BASE=http://localhost:5330/ VERSION=flex940 node tests/rig.mjs
    node tests/flex-film.mjs

The review archive contains reports/landing940.json, reports/arm940.json and review/flex940. For just the comparison, extract rider-study-940.zip and serve its rider-study folder using `python3 -m http.server 8008 --bind 127.0.0.1`.
