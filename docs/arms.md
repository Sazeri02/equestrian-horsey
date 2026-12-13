# Following the neck · 0.9.44

In the workspace review open **Following the neck**, choose **Shoulder** and pause at **Release**. Look at the top of the sleeve above the white cuff. At tick 656 the right shoulder is 31.9 mm forward of its rest point in the upper chest frame. Previously it was 2.1 mm forward. The elbow keeps more bend here, 126.3° compared with 134.5°. Play through the first two forefoot contacts to see the elbow open and close again.

The [moving footage ledger](reference-ledger.md) records the bay in profile and the grey from behind. The rider’s shoulders now rotate separately around the upper chest. Each joint responds to the reach demanded by its own hand. The elbows widen at the beginning of flight. The sleeve caps move with the shoulder, while the collar, number, head and seat retain their own motion. The hand still has a reach limit and the bit follows the horse. A short correction spreads the ending fraction of flight across the last two poses. The lightest and heaviest releases use the same shoulder model. This is an original animation system.

## What changed

Both builds replayed the same 30 stadium and 70 field landings, including repeated lines. The full and compact models each contributed 120 poses per landing. All 24,000 simulation and shoe hashes matched across versions. Hip, head and bit coordinates matched exactly. Per build, 800 out-of-order seeks returned identical poses. The 48,000 arms retained their segment lengths to less than 0.001 mm. The largest sampled gap between a rein endpoint and its target was 0.000122 mm.

The table gives the largest absolute change of velocity between adjacent 120 Hz steps in the direction of travel, in m/s. The sampled joint is on the rider’s left in the travelling frame. The full-model measurement window begins 20 ticks before the recorded end of flight and ends 36 ticks after it. It includes the transition between the two. The film shows the other arm.

| Joint | Stadium 0.9.43 | Stadium 0.9.44 | Field 0.9.43 | Field 0.9.44 |
|---|---:|---:|---:|---:|
| Shoulder | 0.888 | 0.521 | 1.321 | 0.767 |
| Elbow | 0.787 | 0.582 | 1.022 | 0.563 |
| Hand | 0.491 | 0.462 | 0.687 | 0.498 |

The largest three-dimensional shoulder change also fell, from 0.895 to 0.810 m/s in the stadium and from 1.339 to 1.184 m/s in the field. The largest sideways shoulder change in the field increased from 0.272 to 0.430 m/s. The largest one-step change in rein midpoint drop rose from 9.87 to 10.06 mm in the stadium. The maximum one-step length change in the field rose from 13.11 to 13.66 mm. Across 1,002 selected poses, none of the 78,156 sampled rein centre points fell inside the tested neck and body cross sections. This checks the centreline only. Cloth contact, shoulder width and finger pressure still need close review.

## Reproduce

Serve the previous source from studies/source-0.9.43.zip in the review archive with Vite on port 5363. Serve this revision with Vite on port 5330. Use Chromium and FFmpeg.

    BASE=http://localhost:5363/ VERSION=arm943 node tests/settle.mjs
    BASE=http://localhost:5330/ VERSION=arm944 node tests/settle.mjs
    node tests/release-check.mjs
    BASE=http://localhost:5330/ node tests/release-fit.mjs
    npx --no-install tsx tests/clavicle.ts
    npx --no-install tsx tests/back.ts
    node tests/release-film.mjs
    node evidence/checks/reach944.mjs

The last command uses the Git evidence directory. The paired clip uses the Portrait camera on first-vertical ticks 628–747. One second of riding plays in five seconds at 24 fps. Both versions have the same camera, simulation, shoe hashes and draw counts. The gallery includes twelve browser captures. For actual riding speed use the continuous Guided ride with sound and the [performance figures](release.md).
