# Light at the edge of the coat · 0.10.360

[Under the chest and belly](../evidence/circuit/coat-edge-360/chest.jpg) · [Trackside](../evidence/circuit/coat-edge-360/lights.mp4) · [Paired draw records and pixel counts](../evidence/circuit/coat-edge-360/light.json)

When the grey gathers her legs, the chest briefly picked up a solid black outline. The [hindquarter study](thigh-roll.md) caught it on both sides of that comparison. On the real bay at 6225.12–6228.12 seconds in horse1.mp4, the crest and shoulder stay lit as the horse changes angle. The light slides across the neck. The grey in horse2.mp4 is also useful for judging how readable the outline stays against the turf and rails.

## What changed

In Three.js r180 the direct sheen calculation on WebGPU has a zero denominator when the groomed surface normal faces away from both the viewer and a lamp. Multiplying by zero illumination afterwards can leave an invalid colour. A normal can point that way on a visible triangle, especially at a silhouette or the inside of a fold.

The coat shader now bounds the denominator before division to match the capped visibility used in WebGL. It keeps the same sheen distribution, underlying directional reflection, environment response and combed highlight. This change applies to the detailed WebGPU coat. The geometry, lighting rig, animation and WebGL path are unchanged.

## Verification

The left side is 359, the right side 360. The clip shows 13 matched samples spaced 150 ms apart on the same clear Athens Challenge ride on sand, with Selene under floodlights. The inspection views at ticks 14992, 15010, 15154 and 15172 use a camera fixed relative to the horse. Across the 13 samples, pose landmarks, scores, headings, draw calls and triangle counts matched. These are software renders at 720 × 405 on Balanced.

In the inspection view the region starting at (330, 140) measures 266 × 116 pixels. It covers the lower barrel, girth, foreleg and chest. Across the 13 JPEG pairs, 622 pixels with all channels below 8 fell to zero. Pixels with at least one channel over 235 changed from 1,296 to 1,297. Across the entire Trackside frame, including the crowd and dark tack, the low count went from 257 to 22. The crop test checks a known artifact on one mount. It cannot establish the absence of dark seams in every pose or on other hardware.

Run `COAT_EDGE=1 OUT=../review/coat-edge node tests/hind-profile.mjs` with the [development server](HANDOFF.md#repeat-the-checks). The regression test checks the four close views in lossless PNG before video encoding. It requires lit and midtone detail in addition to limiting black pixels. Repeat with a physical GPU and check the opposite side, other horses and strong daylight.
