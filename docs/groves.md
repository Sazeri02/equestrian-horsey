# Between the water entries · 0.9.3

## Ride the line

In **Training → Cross-country school → Water complex → Fence 11**, choose Guided, enter and tap **W** four times. Look across the far bank for the cypresses. At **Second crossing → Fence 26**, pines frame the approach. Follow the red and white flags. The scenery is decorative. The judge continues to use the original gate planes, route and simulation clock.

For slow inspection open review/compare.html from the extracted review archive. Select First splash. Drag left to reveal the new view or right to reveal the earlier view. Use the arrow buttons to compare the two approaches, the banks, the open meadow and the fork. The version numbers open the full frames.

## Landmarks

The field now has 1,468 olives, 600 umbrella pines, 349 cypresses and 1,061 scrub plants. Each uses a seeded position, scale, colour and rotation. Both detail levels sample the same plan, even when a single practice ride takes a straighter line. The course includes lighter planting at 13–16, dark spires at 11 and a pine stand near 26. The low olive groups at 29–32 mark the way back. These locations are original choices for orientation.

web/groves.ts uses a spatial grid to exclude the full course, 35 individual approaches, ten linked sectors, wide alternatives, spectators, ropes and officials’ stations. Each broadleaf crown uses angled textured sprays around branching stems. The four original leaf patterns are drawn into one local texture at 512 × 512 or 256 × 256. Eight instance batches carry the foliage. The vertices at the tips move in the same prevailing direction with different phases. Ground shade follows the local slope and the sun direction. The lower preset shortens the view range and removes small branches.

tests/groves.ts measured the nearest centre of a planting minus its width parameter. Over 48,110 direct and wide samples the minimum was 5.801 m. This count includes common route points and repeated lines. The corresponding distances from the spectators’ centres and the rope lines were 1.426 m and 2.949 m. The widths approximate canopy radii. These figures do not bound each moving leaf. The initial test found −0.566 m at the end of a rope. Extending the reservation to cover the last posts fixed that case.

## Water

web/shallows.ts places tapered sedges and rounded stones in eight pockets per bank. The nearest vertex to the centre line in the four combinations of fence and detail was 4.706 m away. Each pair of banks has 16,176 triangles at full detail and 5,712 at reduced detail. The cut timbers have individual markings. The edge of the water has a finer mesh, muted colour near the margin and a translucent surface over the course.

An accepted hoof contact inside a water rectangle creates a low crest, a dark inner wave and a bright outer ring. The centre is anchored to the ground with a small drift along the direction of travel. The wave expands and decays over 88 simulation ticks, approximately 0.73 seconds. It uses a fixed buffer with space for 18 rings. The surface colour, wake and droplets are approximations. No fluid solver runs. The visual margin is irregular while wet contacts use the rectangular wet region. Very shallow contacts near the sides can differ from the visible edge.

The revision 7 full event replay produced eight wet contacts at each fence. Both sets included all four limbs. Replaying 90 ticks before the sample reproduced the positions and colour attributes from a 600-tick run at ticks 21,488 and 53,144. On the tested Chromium WebGL 2 renderer, the two 1280 × 720 captures also matched their original image bytes after seeking away, switching detail and returning. The replay test measures this renderer and input sequence only.

## Review the cost

The matched full-detail first splash rose from 573,455 to 610,804 submitted triangles at 157 draws. The compact version rose from 286,607 at 125 draws to 294,850 at 130 draws. The first approach used 661,593 triangles and 175 draws, down from 663,709 and 183. Visibility, movement and camera angle change the cost.

The field’s geometry and instance arrays use 51,294,920 bytes in full detail and 24,802,484 bytes in Performance. The estimated map sizes including mip levels are 20,818,084 and 19,769,508 bytes. See review/resources.json and the [measurement limits](banks.md). Resource counts settle on repeated scene entry. These estimates omit the driver, short-lived buffers and browser composition.

## What remains visible

The trees can repeat their branching shape. Leaf clusters stretch on cypresses and flattened shadows can detach on slopes. Distant scrub can appear abruptly. Wind does not yet drive all objects together. The open meadow still shows repeating ground detail. Reflections and soil response remain simplified. Field spectators repeat eight designs. The stadium still uses the earlier distant vegetation.

The silent 24 fps water film in motion/water.mp4 shows the simulation timeline from tick 21,240 through 21,595. The separate live recordings preserve browser delays. See the [release report](release.md) for reproduction commands and the [reference ledger](reference-ledger.md) for historical limits.
