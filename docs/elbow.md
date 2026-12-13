# Foreleg loading · 0.9.58

The lower chest shares the pull of both upper forelegs in `web/skin.ts`. The blend tapers towards the shoulder and away from the breastbone. At tick 874 in the Deep replay, the crease across the near foreleg appears softer in the close inspection view. A narrow fold remains where the limb meets the chest. The change is subtle in Grandstand.

## Measurements against 0.9.57

An observation is one edge in one pose. The test counts lengths below 50% or above 150% of rest length. It measures deformation, without detecting all intersections or judging anatomical accuracy. Counts include repeated observations of the same edge across different ticks.

| Graphics | All body outliers, 44 poses | Forequarter outliers, 308 poses | Compressed elbow edges during reach | Compressed elbow edges with a forefoot down |
| --- | ---: | ---: | ---: | ---: |
| Cinematic | 175,748 → 173,482 | 973,413 → 949,023 | 77,367 → 83,070 | 22,297 → 17,434 |
| Balanced | 37,538 → 37,308 | 226,358 → 223,917 | 22,019 → 22,904 | 6,296 → 4,043 |
| Performance | 7,201 → 7,166 | 38,282 → 37,513 | 5,298 → 4,831 | 1,513 → 784 |

The full body test uses 20 poses each from Balanced and Deep and four from cross-country. The landing test covers the forearm, elbow and shoulder for 77 consecutive ticks per approach and lead, from 840 through 916 at 120 Hz. The elbow region has rest midpoint x above 0.26 m and height from 0.87 m up to 1.081 m. Lead changes are requested at tick 500. First forefoot contact is tick 868 for Balanced and 871 for Deep on both leads. Tick 874 is already under load. The reach ends immediately before first contact. Recovery ticks with neither forefoot down are included only in the overall count.

**Remaining tradeoff.** During reach, compression worsened in Cinematic and Balanced. Across the full landing window, Cinematic elbow compression rose slightly from 110,963 to 111,174 while stretch fell from 402,447 to 379,013. Assess both phases before accepting further changes. The 44 posed Cinematic meshes had a minimum triangle area of 0.0418 mm². The independent contact check found peak loaded shoe gaps of 0.028 mm in Balanced, 0.044 mm in Deep and 0.244 mm in cross-country. The sampled rein endpoint gap was zero. These checks cover selected traces.

## Reproduce from Git

Serve this revision on port 5330 and a separate checkout of 881ff46 on 55358 using `npm ci` and `npm run dev -- --port PORT --strictPort` in each. From the current checkout run the following with Chromium installed. Both revisions use the current measurement script.

    mkdir -p ../elbow958
    BASE=http://localhost:55358/ node tests/strain.mjs > ../elbow958/prior.json
    BASE=http://localhost:55358/ LANDING=1 node tests/strain.mjs > ../elbow958/prior-land.json
    node tests/strain.mjs > ../elbow958/current.json
    LANDING=1 node tests/strain.mjs > ../elbow958/current-land.json
    python3 tests/elbow-report.py ../elbow958 > ../elbow958/summary.json
    BASE=http://localhost:55358/ LABEL=prior node tests/elbow-views.mjs
    node tests/elbow-views.mjs
    npx --no-install tsx tests/rig-surface.ts
    node tests/rig-motion.mjs
    node evidence/checks/contact955.mjs

There are 18 inspection frames per version across all three presets. The close cameras are test views. To inspect in play, open Replays → The last stride, slow the approach to the first fence and compare Balanced and Deep from Grandstand.
