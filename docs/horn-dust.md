# Sand on the hoof

[Watch the landing and release](../evidence/circuit/horn-dust.mp4). The earlier shoe is above and the revised one below. Look just above the metal rim when the hoof leaves the ground. [Compare the same change from Follow](../evidence/circuit/horn-distance.jpg). The effect is barely visible at this distance.

The compact wall now has 36 points around the toe instead of 12. More height samples follow the growth of the wall towards the heel. The shoe and its bearing points are unchanged. Each foot picks up traces of the arena material from its own accepted contacts. There is a six-tick rise and a gradual loss over the next few strides. The tint comes from local sand colour and dampness on sand and a fixed loam on turf. The marks stay in local coordinates while the hoof rolls, and rewinding rebuilds them from the same impressions.

## Checks

The paired film uses compact WebGL 2 on SwiftShader in Athens. The replay advances by three simulation ticks per frame from 718 to 754. Playback is half speed. Four matched Follow frames at 717, 734, 747 and 771 showed 51, 64, 24 and 8 pixels respectively with a change greater than nine in any JPEG colour channel, out of 292,320 pixels. This measure includes compression and any changes in shadow. Look at the Footwork camera to inspect the surface.

```
SMALL=1 GL=1 BASE=http://127.0.0.1:5409/ OUT=../old node tests/sand-release.mjs
SMALL=1 GL=1 BASE=http://127.0.0.1:5410/ OUT=../new node tests/sand-release.mjs
RIDING=1 GL=1 BASE=http://127.0.0.1:5410/ OUT=../follow node tests/sand-release.mjs
npx --no-install tsx tests/horn.ts
```

The wall test checks the shoe outline for both foot types, pigment variants and detail switches. In the sand and turf tests only the planted forefoot changes. Its lower wall changes at 164 compact or 857 full vertices. The upper wall, sole and bulbs keep their original colour. Seeking to a previous contact and clearing the history restore the original arrays exactly.

The deposit is a colour treatment. It does not build thickness, transfer dirt onto the pastern or simulate water washing the foot. The compact bulbs and the transition into the leg still need close review. Check the cost of updating vertex colour on actual GPUs.
