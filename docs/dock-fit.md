# Tail roots and landing · 0.10.78

[Watch the matched side and rear views](../evidence/circuit/dock-fit.mp4). Left is 0.10.77. Right is 0.10.78. The upper views show the earlier return to a trailing position. The lower views show how the lock roots spread across the rump. These are 41 poses at half speed, from tick 8687 to 8847 of a recorded Attica Marathon ride at number eight. The views isolate the Cinematic horse under study lights and omit the ground and surroundings. For the setting, [see the previous ride](../evidence/circuit/aqueduct.mp4).

The horse turns away from the stone jump in horse1.mp4 at 54:05.5–54:08.5. The tail streams out then drops. The bay at 1:19:59.3–1:20:00.65 throws its tail much higher and the free ends lag as it falls. The short film at 21.5–23.5 seconds shows the side-to-side sweep from behind. The game retains a different kick by mount and flight duration, with less lift and an earlier return. The biggest real flick is still more pronounced.

## Skin and hair

At tick 8737 the centre of the old shaft was inside the rump. Some outer locks started in midair. Widening the rotating shaft alone made that worse. The first ring now follows a sloping curved surface inside the croup. A short transition restores the free shape. At 12 poses, a ray from behind toward the skinned croup checks the centre of the first triangle of each lock.

| Model | Roots outside before | After | Width before | Width after |
| --- | ---: | ---: | ---: | ---: |
| Compact | 36 of 576 | 0 | 76–77 mm | 135 mm |
| Regular | 79 of 1,392 | 0 | 78–79 mm | 138 mm |
| Cinematic | 74 of 1,392 | 0 | 78–79 mm | 138 mm |

[Root measurements in millimetres](../evidence/circuit/dock-fit.json) use positive depth for points inside the skin. Width is measured between outermost root centres. This measures one horse and excludes the radius of each lock. The test checks samples and cannot guarantee contact at every pose.

## Clearing the hind legs

The first revision failed a Rome landing. At tick 3555 one lock moved 139 mm in one tick. The leg solver was pushing it sharply sideways well outside the hock. A straight continuation tangent to the old clearance curve now limits the change at a distance. No sampled strand vertex entered the test volumes over the Athens night double in any of three modes. The minimum rounded margin to the leg envelopes remained 12 mm.

[Ten Challenge rounds](../evidence/circuit/dock-landings.json) covered 216 jumps, all clear, in 25,970 sampled poses. The maximum tip displacement over consecutive 120 Hz ticks was 103.4 mm, with 18.4 mm at sampled combination takeoffs. Peak central tip height ranged from 17 cm below the base to 46 cm above it, 92–125 ms after forefoot contact. The 2,012-pose replay check gave a minimum cross section of 116.85 mm. Quick tip motion, the heavy fan of the lower hair and the rider's early return upright still need work.

Run tests/dock-surface.mjs, tests/dock-views.mjs, tests/landing-tail.mjs, tests/tail-room.mjs and tests/hair.mjs --check against a Vite BASE. Use --baseline for the first test against 0.10.77 and separate OUT directories for the views. The studio playback gives no live performance result.
