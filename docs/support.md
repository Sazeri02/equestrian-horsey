# Thalia at fence 5 · Push off

Open **Replays → Thalia · Push off**. The camera looks from the left at the white sock. Switch between **Current** and **Earlier** to compare the same instant. Press Left for first hind contact, Right to return to takeoff, or use **Moments → Jump aid** and press Space. The camera and playback rate persist when switching. C cycles through the other views. The replay works after installing the offline copy.

Open **review/compare.html#driveRide** in the review archive for the paired side and Follow views. Each frame advances one 120 Hz simulation tick. Playback at 30 fps shows quarter speed. The separate **#fieldRide928** recording shows actual browser timing and game sound at fence 20.

## A fast approach

Thalia takes the wide line after the ditch. The recorded Expert inputs add pace inside 27 m and ask for the jump inside 7.1 m. On both runs the jump aid arrives at tick 1018. The jump starts at tick 1050, 4.008 m from the fence at 10.503 m/s. The pair finish the three efforts in 33.64 seconds with no faults.

In revision 12, Thalia was already airborne when the jump began. The lower hind shoe was 148.8 mm above the slope. In revision 13, the left hind lands at tick 1049 and pushes through tick 1055. Its centre is within 0.002 mm of the ground at 1050. The user can freeze this instant in the playable study and change the camera.

## What the horse anticipates

At a cross-country gallop in Expert, the horse estimates the remaining stride fraction from its speed, the angle to the fence, its dimensions and the stride length. An approaching fence can change when a hind leg finishes its swing even before the jump aid. This matters if the rider asks at the last possible moment. The correction leaves a range of phases alone around the expected push, tapers off when either stride count is equally plausible and changes by at most 0.003 cycle per tick during the approach. The snapshot stores that adjustment. Planted feet keep their existing ground anchors and reach limit. The jump request, alignment checks, refusal decision and judge use the same rules. An omitted aid still causes a refusal in the tested cases.

Earlier rides replay under their recorded simulation revision. Revision 12 is also the **Earlier** option for Thalia. The Orion heel study is retained as recorded under revision 12.

## Results and limits

Each row below is a separate fixture. The same approach may occur in more than one fixture. The counts are measurements on these inputs, not guarantees for arbitrary turns or speeds.

| Expert field fixture | Rides | Jumps | No hind contact in 12 | No hind contact in 13 | Refusals in both |
| --- | ---: | ---: | ---: | ---: | ---: |
| Standard approaches and omitted requests | 825 | 1,185 | 0 | 0 | 105 |
| Original pace and timing sweep | 900 | 870 | 20 | 0 | 30 |
| Additional pace and timing sweep | 1,728 | 1,637 | 94 | 0 | 91 |

The first sweep changes pace by ±0.32 at ten distances. The second changes it by ±0.27 and ±0.48 at eight other distances, with six jump thresholds from 3.9 to 7.1 m. The fixtures compare launch times, refusals and all events except footfalls. Both sweeps retain a minimum of 49 ticks between strikes by the same foot. The launch height error of a loaded hind sole stays below 0.48 mm. In the second sweep the largest change in hind position along the horse per approach tick rises from 101.57 to 102.24 mm. Vertical movement rises from 28.06 to 29.75 mm. Abrupt changes of pace still need visual review.

A separate browser check covers five previously unsupported launches, both mesh densities and 96 ticks around each launch per version. The current hind soles support all ten cases. Planted centres stay within 0.404 mm of the terrain and move at most 0.025 mm horizontally from the first supported position. The hands, trunk and four foot transforms reproduce at 40 backward and forward seeks per version. The upper foreleg still travels up to 168 mm in this smaller sample. The [earlier shoulder study](breakover.md) covers a longer window. See the [viewing record](reference-ledger.md) for the rider timing and the limits of the video comparison.

## Reproduce

Run npm ci in the source folder. Use Node 24, Chromium and FFmpeg. Start the current source using npm run dev on port 5173 for the browser studies. The production checks below assume the compiled distribution is served under /game/ on port 4228 and the separate review page under /kit/ on port 4218.

    npx --no-install tsx tests/expert.ts --stride
    npx --no-install tsx tests/push-timing.ts
    npx --no-install tsx tests/push-timing.ts --extra
    npx --no-install tsx tests/push-off.ts --write --record
    node tests/push-shoes.mjs
    node tests/push-film.mjs
    BASE=http://localhost:4228/game/ node tests/push-game.mjs --offline
    PAGE=http://localhost:4218/kit/#driveRide node tests/drive-page.mjs

The review archive contains reports/test928.log, reports/shoes928.log, reports/offline928.log, review/push928.json, review/push-shoes928.json and studies/source-0.9.27.zip. To regenerate the revision 12 reference hashes, set ARCHIVED_V12 to the earlier public/ride.wasm when running npx tsx tests/roundtrip.ts. Use the current module for the normal roundtrip check.
