# Hoof wall · 0.10.60

[Compare the landing at 60% speed](../evidence/circuit/horn.mp4) and [inspect the heel and coronary band](../evidence/circuit/horn.jpg). The previous wall is above in the clip and on the left in the close view. The new shell removes the dark cylinder around the pastern and the spherical heel silhouette. Look at the shape of the toe as the leg unfolds and the gap behind the shoe as the forefoot leaves the ground.

The wall now grows towards the pastern in a curved profile. The coronet drops towards the heel. A pair of bulbs joins the back of the capsule. Fine growth lines vary in height and strength along each side. The colouring follows the wall, with a lighter band just below the hairline and dust near the bearing edge. The same contact coordinates drive both versions. Shoe dimensions, sole clearance, breakover, hoof events and physics remain unchanged.

## Checks and limits

- tests/horn.ts checks front and hind outlines, two pigment choices and independent parent and hoof detail switches. All 16 combinations retain the existing bearing curve. The bottom of the wall assembly is 5 mm above the bearing surface. The top is about 105 mm high. The usual compact and full assemblies contain 536 and 6,345 vertices respectively, including the sole and heel.
- Run tests/contact-views.mjs on a development server with BASE pointing to it, WALL=1, PORTRAIT=1 and COMPACT=1. The film compares the same Athens day ride at ticks 798 through 874, spaced four ticks apart, using Footwork. The baseline uses the pre-change hoof in 0.10.58. Both strips use the Cinematic pair with compact staging on software WebGL 2. Playback at 18 fps is for inspection only.
- tests/turf-view.mjs with FEW=canter,hoof,compact,landing checks the schooling ride. The side-by-side crop is a diagnostic camera at tick 731, closer than the normal riding lens.

The difference is subtle at chase distance. The horn still has regular streaks in close views, and the change does not simulate weight spreading the heels, individual hairs on the coronet, or live dirt accumulation. Check for pinching at the elbow in flight, flattening of the pastern on loading and sliding during fast turns using unassisted hardware recordings. The full acceptance review remains open.
