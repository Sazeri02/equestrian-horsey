# Grass at push-off

[Follow the white hind foot](../evidence/circuit/clippings.mp4). The top panel shows 0.10.91 and the bottom shows 0.10.92. The camera is deliberately low, with the first hind contact at 761 and the foot leaving at 782. Watch the patch below the shoe at release. The small flecks are much less apparent at normal riding distance.

The turning horse in horse1.mp4 at 54:21–54:23.6 passes over mottled, darkened turf. The broadcast view does not resolve the fragments themselves. In the previous game every dry step produced four identical green shapes, including walking. The revision ties the throw to the foot, speed and existing turf impression. A landing pushes loose material out at the toe and quarters. As a loaded hind hoof lifts, the short backwards spray follows the direction of release. Worn ground produces a greater proportion of dark soil. The cut and the free fragments share a release clock. Water keeps the splash.

## Verification

The paired film uses software WebGL 2, the compact horse and Athens on grass. A fixed camera samples the recorded ride every three ticks from 762 through 810. Playback at 20 fps is half speed. Run these commands from the updated tree with two development servers.

```
GRASS=1 GL=1 BASE=http://127.0.0.1:5408/ OUT=../old node tests/sand-release.mjs
GRASS=1 GL=1 BASE=http://127.0.0.1:5409/ OUT=../new node tests/sand-release.mjs
npx --no-install tsx tests/clippings.ts
```

All ten venues use the same schooling trace. Each run peaked at 18 visible fragments with 2,808 nonempty simulation ticks. The test checks quiet steps at 1.75 and 3 m/s, rearward travel, a full particle pool, the absence of a hind kick from a forefoot and exact matrix and colour recovery across 188 seeks per venue. The test replays a single trace under different surface parameters. It does not establish the maximum load on every route.

The pieces are small flattened shapes. They tumble in flight but do not bounce, accumulate or interact with each other. The hoof outline and the tail tips still look angular in this view. Check high-speed turns, slow motion and wet transitions on hardware.
