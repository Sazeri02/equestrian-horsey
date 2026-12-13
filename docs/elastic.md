# Following the neck · 0.9.35

In the local review open `/kit/#elasticRide`. Choose **Arms** and step between Over rail, Left fore and Right fore. The prior ride is on the left. The readout measures the interior angle at the near elbow from the arm joints in three dimensions. A straight arm reads 180°. [The reference ledger](reference-ledger.md) describes the two moving sequences. Perspective, occlusion and broadcast resolution limit what can be inferred from them.

On Thalia’s first vertical the elbow starts bent over the crest, opens through first support and bends again as the withers rise. The shoulder can travel up to 24 mm towards a distant target. A smooth reach limit keeps flexion available. The two arm segments retain their existing lengths of 304 and 284 mm. The bit stays attached to the horse.

The visible rein follows a curve from the mouth to the actual glove with a lateral guide outside the neck. During a jump a bounded search varies sag with the length available, collection, speed and stage of the jump. Eight midpoint samples approximate curve length in each of eight iterations. The target varies as the rider pays out and gathers leather. When the end points are too far apart or slack exceeds the sag limit, the visible length can differ from the target. This is an approximation. It does not simulate tension forces, unrestricted sliding through the fingers or all collisions.

## Browser measurements

The same revision 15 ride produced 120 paired Trackside frames. The horse, torso, head, legs, listener and simulation hashes matched. At ticks 675, 716 and 723 the earlier elbow angles were 151.5°, 163.5° and 163.2°. They are now 129.9°, 146.4° and 143.6°.

Five saved routes provided 30 stadium and 70 field windows. Some rides share approaches. Each window runs from 58 ticks before landing to 54 after at 120 Hz. Both mesh densities yielded 22,600 poses in total, 45,200 arm samples and 800 out-of-order seeks per build. Joint and leather geometry was read directly from the rig. The largest measured rein endpoint error was below 0.001 mm. The bit coordinates, contact masks and tick numbers matched across builds.

| Maximum per step | Stadium 0.9.34 | Stadium 0.9.35 | Field 0.9.34 | Field 0.9.35 |
|---|---:|---:|---:|---:|
| Elbow angle change | 6.88° | 4.05° | 7.24° | 5.05° |
| Elbow travel | 30.42 mm | 29.94 mm | 42.04 mm | 41.18 mm |
| Glove travel | 33.89 mm | 35.17 mm | 44.18 mm | 45.06 mm |
| Visible rein length change | 12.42 mm | 11.80 mm | 12.75 mm | 12.82 mm |

The table reports full-detail maxima in the travelling horse frame. Glove travel increased slightly. A separate check of 176 poses found zero rein centreline points inside the horse among 17,316 tested points. This samples the centre, so leather edges and other poses can still intersect. The shoulder timing remains similar across the roster.

A 96-frame software WebGL test per build measured a median of 100.1 ms in 0.9.34 and 101.6 ms in 0.9.35. The 95th percentile rose from 133.6 to 136.3 ms. See [the live run](release.md) for recording overhead and platform limitations.

## Reproduce

Extract studies/source-0.9.34.zip from the review and the 0.9.35 source ZIP in separate directories. Run npm ci in each. Start the older source with npm run dev -- --port 5354 and the newer one on port 5330. Run these in the newer source.

    BASE=http://localhost:5354/ VERSION=prior node tests/elastic.mjs
    BASE=http://localhost:5330/ VERSION=final node tests/elastic.mjs
    node tests/elastic-check.mjs
    node tests/elastic-film.mjs
    BASE=http://localhost:5330/ VERSION=935 REQUIRE_CLEAR=1 node tests/strap.mjs
    BASE=http://localhost:5330/ VERSION=935 node tests/balance.mjs --quick
    BASE=http://localhost:5330/ node tests/fit.mjs
    BASE=http://localhost:5330/ VERSION=935 node tests/rig.mjs
    BASE=http://localhost:5330/ VERSION=935 node tests/pace.mjs
    BASE=http://localhost:5330/ BEFORE=http://localhost:5354/ REPORT=../review/elastic935.json node tests/stands-cost.mjs --sun

The review includes motion/elastic935.mp4, review/measures935.json, review/strap-935.json, both frame logs under review/elastic935, and the corresponding reports.
