# Orion at fence 5 · Heel lift

Open **Replays → Orion · Heel lift**. The replay starts paused at the end of right fore support. Press Right once to see the release, then Left to go back. Use **Moments** to return to the approach or skip to takeoff. Press Space for quarter speed and C to change camera. Footwork is the seventh replay view. The six riding views are unchanged. Installing the current offline copy includes this replay.

For a direct comparison open **review/compare.html#rollRide** in the review archive. Choose Broadside and Side by side, then Toe support. Watch the dark front hoof pass under the chest. A post crosses the approach. The low in-game camera gives a clearer view of the leg. The film shows one simulation tick per video frame at 30 fps. Use **#fieldRide927** for a separate wall-clock Expert ride with sound at fence 20.

## How the foot leaves the ground

As a cross-country horse gallops over a trailing forefoot, the heel now rises around the front of the shoe. This lets the leg swing through with less pull on the shoulder. The pivot sits 78 mm forward of the sole origin in the local terrain plane. The turn increases smoothly above 6.6 m/s as the foot comes back past 0.56 m in the horse’s frame. It fades out as the free leg flexes. The maximum rotation of 0.57 radians is an artistic choice. See the [motion references](reference-ledger.md) for what was visible in each recording.

The game uses the existing revision 12 run and support flags. The visible foreleg changes on both meshes. The same inputs give the same competition outcome.

## What changed

Orion takes the wide line from sector 4 to the Ditch and fork at a steady pace in Expert. A tick is 1/120 second. Travel means the distance of the upper foreleg attachment from its rest position in the moving trunk frame. It includes shoulder blade motion. It cannot tell us whether there is a visible gap in the skin.

| Measurement | 0.9.26 | 0.9.27 |
| --- | ---: | ---: |
| Right shoulder travel at tick 1029, last toe support | 212.18 mm | 130.55 mm |
| Right heel clearance at tick 1029 | 0.00 mm | 75.59 mm |
| Right shoulder travel at tick 1030, first free tick | 215.16 mm | 128.96 mm |
| Largest travel under load across the seven approaches | 212.18 mm | 190.67 mm |
| Largest travel including swing across the seven approaches | 215.16 mm | 213.82 mm |

On the last supported tick the toe was 0.005 mm above the ground in both versions. The loaded maximum has moved to Thalia at tick 1153. The largest remaining excursion occurs on Thalia at tick 1129. Both warrant closer review around landing. The drop in the maximum over the full movement is small.

The comparison covers seven approaches, two detail levels and 200 ticks around each jump, or 2,800 poses per version. Of 828 loaded forefoot observations, 246 have less travel and none have more at a 0.001 mm tolerance. Horizontal toe movement from the first loaded sample had a median of 0.046 mm, p95 of 1.890 mm, p99 of 2.193 mm and maximum of 2.302 mm. Absolute toe height stayed below 0.270 mm and penetration at sampled rim points below 0.005 mm. The simulation fields, trunk, hands and hind feet gave the same SHA-256 digest in both runs. Each version reproduced the poses at 84 reverse seeks. The [wider timing sweep](gather.md) still has 20 of 870 takeoffs without hind support.

## Reproduce the comparison

Use the current source on port 5173 and the extracted studies/source-0.9.26.zip from the review archive on 5226. Run npm ci in each source folder. Start each server in its own terminal with npm run dev, adding -- --port 5226 for the older version. From the current source folder run the following commands with Chromium and FFmpeg available.

    npx --no-install tsx tests/orion.ts --write
    node tests/roll-probe.mjs
    node tests/roll-film.mjs
    VERSION=927 node tests/rig.mjs

The first command recreates the packaged control recording. The second writes the measurements to ../review/roll927.json. See reports/roll-probe927.log, reports/rig927.log and reports/film927.log in the review archive. For the staged game and review page, serve their parent on port 4217.

    BASE=http://localhost:4217/game/ node tests/orion-page.mjs --offline
    PAGE=http://localhost:4217/kit/#rollRide node tests/roll-page.mjs
