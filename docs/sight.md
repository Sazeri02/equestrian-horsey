# From the grandstand · 0.9.39

Select **Ride → Guided → Start riding**. From Follow, press C six times. In a replay starting in Trackside, press C four times. From Footwork press C once. Press C again to return to Follow.

Grandstand travels alongside the horse from a higher position. It keeps the horse’s working side in view throughout a lead change. The camera sits 6.4 m to the side, 1.55 m ahead and 3.65 m above level ground. It rises by 41% of jump lift. The target is 0.19 m ahead at 1.26 m plus 74% of lift. The 30.5° vertical lens widens for narrow screens and reserves space above replay controls. The starting angle is an original tracking view. The [reference ledger](reference-ledger.md) records the sight lines that motivated it.

## First vertical

In the workspace comparison, select **Hind feet** and step between **Over rail**, **Left fore** and **Right fore**. Both views follow the same input recording, from tick 626 to 745. The white sock separates from the nearer hind leg as the shoulders receive weight. At the first support the new view puts the front shoes closer together. At the second support the forefeet separate again. Trackside remains useful for the low approach and for judging the height of the bar.

| Tick | Trackside hind gap | Grandstand hind gap | Trackside fore gap | Grandstand fore gap |
|---|---:|---:|---:|---:|
| 675 | 13.0 px | 13.7 px | 3.7 px | 15.0 px |
| 716 | 16.9 px | 29.0 px | 29.8 px | 14.4 px |
| 723 | 17.6 px | 29.2 px | 39.2 px | 38.3 px |

The figures are distances between projected sole centres on a 680 × 384 WebGL 2 canvas. At this scale a gap below 13 pixels flags a possible overlap. From tick 673 through 722, 23 Trackside images and zero Grandstand images were flagged for hind feet. The figures for front feet were 16 and one. All 120 paired hashes of simulation state, horse bones, torso, hands, feet and rein endpoints agreed. The comparison plays one second over five seconds. The separate recording uses the production game at live speed with the HUD and game sound.

## Both leads

The automated projection check samples flight progress 0.46–0.99 from 38 efforts. The right-lead inputs include schooling, a back-rail touch and round C. The left-lead ride uses a fresh schooling run. Of 2,042 samples, 637 Trackside hind pairs and six Grandstand hind pairs were closer than 13 pixels. For forefeet, the counts were 647 and 17. The test also projects every hoof into 12 frame and control layouts. It uses the straight course-relative camera model with heading lag and no user rotation. Actual fence wings, shadows, limb width, the horse’s body and the arena boundary can affect visibility. The numbers cannot certify a clear image at every effort.

## Repeat the checks

Use Node 24, Chromium and FFmpeg with libx264. Start the current checkout with npm run dev -- --port 5330 --strictPort. Serve the earlier source at commit fab70ff on port 5358 using the same command with that port. Run the following from the current checkout. For the final three commands serve the built distribution on the path shown in [the release notes](release.md).

    npx --no-install tsx tests/trackside.ts
    node tests/sight-film.mjs
    BASE=http://127.0.0.1:4340/game/ node tests/stand-game.mjs
    BASE=http://127.0.0.1:4340/game/ node tests/orion-page.mjs
    BASE=http://127.0.0.1:4340/game/ node tests/live.mjs --grandstand --stadium

The paired coordinates are in review/sight939/prior and review/sight939/now in the full review. For the smaller download, extract camera-study-939.zip and serve the camera-study folder with python3 -m http.server 8008 --bind 127.0.0.1.
