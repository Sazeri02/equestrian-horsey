# The long stands at night · 0.10.62

At 54:06.9–54:10.7 in horse1.mp4, a rider in red comes round the green arches. The camera pans and tightens. Rows of pale blue seating, groups in white and orange, a dark blue rear barrier and the dark leading edges of the stairs remain readable behind the rider. The angle changes at 54:11 for the approach to the triple combination. This informed a pass on the two long Athens stands.

[Watch the game camera pass the east stand](../evidence/circuit/tiers.mp4) and [compare both stands from the rail](../evidence/circuit/long-stands.jpg). The upper images are the previous version. The left column shows the west canopy. The right column shows the press pavilion. The side view uses the same course approach as the [floodlight check](attica-night.md). It follows the player for 21 sampled frames, from tick 9947 to 10067 at 20 fps. It does not measure live frame rate.

The front rows get cross-light from the corner masts. Cover starts earlier on the west side. At the press pavilion it affects the deeper seats. A little light reaches the upper aisles. Spectators, seats and concrete now share this calculation, including at the transition to the distant crowd. The steps have two treads per row and a dark strip on each edge. A painted guard runs behind the upper row.

## Verification

- tests/athens-light.ts samples 453 positions across 14 rows on each side. Peak changes per seat width in the lighting multiplier were 0.069 west and 0.055 east. The brighter corners and different roof depths are checked separately.
- tests/long-stands.mjs uses two fixed diagnostic cameras. The new rails and steps added 2,160 visible triangles on each side in those views.
- For the approach, use tests/contact-views.mjs with NIGHT=1, KEYPLAY=1, LENS=3, PORTRAIT=1 and COMPACT=1. The film uses Cinematic actors on software WebGL 2.

This changes the Athens night session. Other venues, daylight and crowd attendance are unchanged. The light is calculated when the stands are built. It cannot cast a separate shadow for every spectator. At the rail, groups still share poses and the dark back of each step reads as a line. Review those details and the press glazing on native hardware.
