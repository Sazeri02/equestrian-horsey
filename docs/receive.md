# Over the irons · 0.9.34

In the local review, open `/kit/#receiveRide` and choose **Rider**. Step between Reach, Left fore, Right fore and Absorb. The earlier build is on the left. [Viewing notes](reference-ledger.md) record the side and rear passes in the uploaded files. The game angles are artistic choices. Broadcast perspective limits measurement.

The rider rises out of the fold sooner. At second fore support on the first schooling vertical, the spine leans forward 15.9° from vertical, down from 25.6°. The rider closes again over 233 ms. As ballistic pitch stops, the pelvis and grip slide forward by up to about 2 cm while the irons stay with the saddle. The correction uses the flight duration and elapsed landing time, so jumping directly into the replay gives the same pose. On a downhill field approach the shoulder now starts yielding before the hoof reaches maximum extension. This avoids applying the entire reach correction on a single tick. The simulation, competition results and hoof anchors are unchanged.

## Measurements

For each recorded landing we measured the largest change in longitudinal velocity per 120 Hz tick from 20 ticks before the landing event to 36 ticks after it. Positions are relative to the travelling horse. Values are in m/s. Each column gives the median of those peaks, using the lower middle value for an even count. The high and low detail passes use the same 100 landing windows. Repeated rides include shared lines.

| Marker | Stadium, 30 windows, prior | Current | Field, 70 windows, prior | Current |
|---|---:|---:|---:|---:|
| Seat | 1.060 | 0.687 | 1.169 | 0.955 |
| Head | 1.110 | 0.675 | 1.266 | 0.955 |
| Near hand | 1.000 | 0.257 | 1.025 | 0.438 |
| Near elbow | 1.172 | 0.388 | 1.218 | 0.658 |

Across 35,110 sampled poses and 800 random or reverse seeks per build, the pose reproduced on seek. On the downhill approach to tick 45,794, the head peak fell from 2.968 to 1.002 m/s. The maximum three-dimensional head velocity change across all field landings remains 3.166 m/s. In the stadium the highest longitudinal head change still reaches 2.104 m/s. Some landings still look abrupt. At first support the elbows approach full extension.

The 120 paired Trackside frames for Thalia’s first fence matched on simulation state, horse bone and hoof transforms and listener state. The forefeet took support seven ticks apart. Both rein endpoints stayed at the hands. In a separate 100-landing geometry pass the greatest shoulder socket displacement was 0.217 m and the smallest projected knee to bit gap was 0.269 m.

## Reproduce

Extract studies/source-0.9.33.zip from the review and the current source download into separate directories. Install using npm ci in each. Run npm run dev -- --port 5353 in the earlier source and use port 5330 in the current one. Run these commands in the current source.

    BASE=http://localhost:5353/ VERSION=prior node tests/receive.mjs
    BASE=http://localhost:5330/ VERSION=final node tests/receive.mjs
    node tests/receive-check.mjs
    node tests/receive-film.mjs
    BASE=http://localhost:5330/ VERSION=934 node tests/landings.mjs --check
    BASE=http://localhost:5330/ VERSION=934 node tests/pace.mjs
    BASE=http://localhost:5330/ BEFORE=http://localhost:5353/ REPORT=../review/receive934.json node tests/stands-cost.mjs --sun

The review contains motion/receive934.mp4, review/measures934.json, the two frame logs in review/receive934, reports/receive934.log and reports/landings934.log. The stadium timing run recorded 96 renders per version on software WebGL. Median frame time rose from 105.3 to 111.6 ms and p95 from 153 to 263 ms. Machine load varies. The timing and paired stadium renders preceded the field-only shoulder adjustment. See [the release record](release.md) for the production run and hardware limitations.
