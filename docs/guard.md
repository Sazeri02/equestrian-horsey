# Tail tips against the rail

[Watch the compact horse pass the white rail](../evidence/circuit/guard.mp4). Above is the old tail. Below, a separate layer of softer hairs at the edge lets some of the background show through. The difference is easiest to see against the rail in the middle of the clip. The main locks remain quite pointed.

In the second upload around 11–13 seconds the tail reads as a continuous mass with a broken outline as the horse moves away. In the competition at 54:21–54:23.6 the tail swings clear during a change of direction. The source resolution and broadcast angle give a silhouette reference. They do not resolve the individual hairs.

Compact detail previously drew every lock as solid geometry. Now the 34 inner locks cast a shadow. The 14 outer locks use the existing hair texture with two-sided colour and alpha in one additional draw. They share the position and normal buffers of the core. The compact tail has the same total of 3,744 triangles. Balanced and Cinematic retain their existing division into 81 and 35 locks.

## Checks

```
GL=1 GRASS=1 BASE=http://127.0.0.1:5411/ OUT=../old node tests/sand-release.mjs
GL=1 GRASS=1 BASE=http://127.0.0.1:5412/ OUT=../new node tests/sand-release.mjs
npx --no-install tsx tests/silk.ts
```

Software WebGL 2 replays the Athens hind-foot view for 17 frames at half speed. The test checks the index ranges, transparency, buffer sharing, root attachment, finite normals and ten reverse seeks for each of six mounts at both tail detail levels. Recheck transparency over glass and bloom, coverage while turning and the additional draw on lower-end hardware. This treatment still uses groups of hairs and a simplified light model.
