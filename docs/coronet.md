# The sole and coronary band

In the earlier landing close-up the lifted hind hoof showed a sharp projection above the shoe. An oval filled most of the underside but missed part of the wall. The new sole cups inward around the two branches of the frog and shares the exact perimeter of each foot. Short tapered hairs overlap the horn below the pastern. The wall has faint growth lines that change height across the quarters.

![Sole and hairline before and after, with two frames from Footwork](../evidence/circuit/coronet.jpg)

The top two rows compare 0.10.185 at left with this build at right, in WebGL 2 diagnostic views of Athens Schooling tick 746. Look at the heel on the right edge of the middle row. The lower row follows ticks 734 and 746 through the WebGPU Footwork camera. Both runs used Cinematic on SwiftShader. The texture change is subtle at playing distance. The hair is attached to the capsule and does not flex independently with the pastern. The frog still has a simplified V profile.

Run `npx --no-install tsx tests/horn.ts`. All 16 combinations of foot, marking, mesh and surrounding detail checked out. The outer loop matches the wall at all 36 or 96 samples. Each of the 84 or 266 tufts faces outwards and measures between 4 and 24 mm. The test also checks for ground clearance and verifies the reversible pickup of sand and soil. The shoe and its bearing edge are unchanged. Five WebGL 2 ticks and three WebGPU ticks returned the same recorded speed, lean and rider hand and boot positions as the earlier build.
