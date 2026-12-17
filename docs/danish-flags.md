# Two hands on the flag

In horse1.mp4 at 5403–5407 seconds, a row of small Danish flags gives way to a much larger piece of red and white cloth held by two people. The two sizes read differently even from a distance. In horse2.mp4 at 17.5–20.5 seconds, the stands are further away behind the horse. The competition and fences still need to dominate the mounted view.

In Athens jumping, look in the upper section by the press stand, centred around world X 58 and Z 10.25. Six people carry small flags and two hold the outer corners of a larger Danish flag. They use existing seats where possible. The shared cloth sags under its own weight and turns in the breeze. Each strip follows a constant vertical arc length. The cross and field share edge positions. The hand anchors stay fixed and the material can stretch laterally. No collision solver handles neighbouring patrons. The people in front sometimes obscure the cross.

[Before](../evidence/circuit/danish-246/before.jpg) · [After](../evidence/circuit/danish-246/after.jpg) · [Moving cloth](../evidence/circuit/danish-246/party.mp4) · [Compact WebGPU](../evidence/circuit/danish-246/compact.jpg)

The WebGL comparison uses a 19° inspection lens on the schooling replay at tick 870. The 18° clip holds the horse in place and advances the venue clock every six ticks through 1008. Compact WebGPU was sampled every 36 ticks through 978. The close view exposed disappearing arms on some flag holders. A three-sided sleeve, forearm and hand now remain in all compact draw ranges for the raised arms.

The press test checks five flag designs, including 41 poses of the banner in each detail setting, with pinned corners, exact seams, unbroken lengths down each column, visibility bounds and repeatable seeking. TypeScript, spectator, tier range, audience and reservation checks also passed. These tests use software rendering where applicable. A crowded arena still needs native frame-time measurements, better faces, active hand movement and more natural draping.

With the flag and sky visibility optimization enabled, all 14 WebGL frame comparisons in tests/sky-flag-frame.mjs matched the unculled PNGs exactly across both settings. The savings ranged from 17,436 to 19,196 triangles per frame.
