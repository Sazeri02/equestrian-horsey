# Keeping the two arena screens readable

[Follow the approach](../evidence/circuit/relay.mp4) or [inspect the two boards](../evidence/circuit/relay.png). The crops show the far end of Athens in the software WebGPU replay from ticks 510–710. The first image in each pair comes from the flag update. The second includes the new housings and the eye change. The 41 views are shown at two thirds of simulation speed. Magnification uses nearest neighbour sampling to preserve the affected rows.

The feed showed the horse upside down. The texture origin on the WebGPU render target is at the top. The display now flips its vertical texture coordinates when it first receives that feed. On WebGL 2 it keeps the original orientation. The main camera and input directions are unchanged.

The old screen face stood 23 mm ahead of a solid wall. For the results board the separation was only 10 mm. With a 4 cm near plane, distant surfaces can land at the same stored depth, so the wall sometimes covered the image. Both cabinets now have narrow surrounds and recessed backs. The exterior depths and positions are unchanged. The gap behind each active area is now 213 or 200 mm respectively.

## Review method

Use a Vite server on port 5330 and run the following commands.

```
node tests/crest-views.mjs
node tests/timing-end.mjs
npx --no-install tsx tests/cabinet.ts
```

The geometry test casts rays through the panels and beside their active areas. It also compares projected 24-bit depth values at 80, 120, 150 and 200 metres. In the 800 × 450 replay, the inspection follows the top edge of the relay and counts rows near the centre with more than 85% slate-coloured pixels. The scan checks 28 rows and 36 columns. It can miss partial interference and does not measure the text on the right board.

In the earlier 41 frames, 56 sampled rows in eight frames matched the housing. Zero rows matched after the change. Turf shifted from above the horse to below it. This covers one straight approach on software WebGPU.

The feed still uses a simplified competition background and a capped update rate. Distant small lettering breaks up, particularly on mobile. Verify shimmer at grazing angles, different aspect ratios, hardware depth precision and accessibility of timing information during an actual ride.
