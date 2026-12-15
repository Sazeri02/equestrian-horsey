# Watching from the far rows · 0.10.71

[Compare the turn](../evidence/circuit/upper-tier.jpg) at ticks 1780, 1870 and 1995. The upper row uses the previous version. [Per-frame counts and timings](../evidence/circuit/upper-tier.json) include the opening approach and the side camera as controls.

In Compact, the farthest spectators keep their seats, colours, individual poses and head tracking. The same mesh now has a third index range. It connects fewer rings across each torso and head, retains sleeves and omits small details. An eight-person front section uses 1,390 triangles nearby, 378 far away and 200 in the most distant view. A rear section uses 1,294, 354 and 184. The geometry keeps all the vertices and needs a larger index buffer.

Selection uses camera focal length in drawing-buffer pixels and the distance to the near side of the tier's bounding sphere. Beyond 30 metres and below roughly eight pixels per metre, front-facing rows can use the new range. Near, reverse and sharply oblique views keep full shapes. Increasing zoom or drawing height restores detail. Regular and Cinematic keep the original shapes.

## Measurement

Run tests/tier-range.ts with tsx for range checks. Run tests/tier-follow.mjs with BASE set to the Vite server including a trailing slash and OUT to a scratch folder. The camera follows a recorded schooling ride, alternating the order of two renders per tick. Each time includes one synchronous pixel readback. The scene runs on Chromium software WebGL 2 at 518 × 292, alongside other checks. The standalone harness does not update the scoring display.

- The first 24 pairs barely exercised the far rows. The expanded set of 48 pairs includes 29 affected views. Total triangles fell from 12,746,883 to 12,565,845 with identical call counts. At tick 2005 the count fell from 279,412 to 267,776. The 1,588 pixels changing by more than 8 levels in any colour channel there were confined to the top 61 lines.
- Median time was 324.45 ms before and 320.5 ms after. Only 26 pairs were faster. A reliable speedup remains unproven. These times are far too high for fluid riding. Inspect transitions on hardware at higher resolutions, especially where the simplified faces reveal the seats behind them.
