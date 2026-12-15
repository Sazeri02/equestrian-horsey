# Spectators and photographers · 0.10.4

[View the comparison sheet](../evidence/circuit/press.jpg). The first two rows compare 0.10.3 on the left with 0.10.4 on the right in Performance. The bottom row shows Cinematic in the current build under floodlights and in Rider view. The close shots use inspection cameras placed in the rendered arena.

To see the changes while playing, select **Grand Prix → Athens → Schooling round**, switch to **Rider** and look down the long stands on the approach to the second jump. Use **Trackside** in the replay to watch the press crews turn. All ten jumping venues share the press lane, detailing on the front barrier and groups of supporters.

## Reference observations

I reviewed sequential samples from the uploaded films at these timestamps. The earlier [overview of the competition](grand-prix.md), [stadium work](markopoulo.md), [timing end](timing-end.md) and [fence studies](wings.md) document other parts of the films. Coverage is sampled throughout the competition. No footage is distributed with the game.

| Film | Interval | Requested fps | Observed motion and detail |
| --- | --- | ---: | --- |
| horse1.mp4 | 52:47.9–52:51.6 | 1.5 | Orange caps and shirts form a compact group. A red, white and blue flag passes in front of several faces before the camera cuts to the rider. Empty rows break up the seated crowd behind the horse. |
| horse1.mp4 | 1:28:13–1:28:16.2 | 1.5 | Black, red and gold flags swing at different rates, with a blue and white flag higher up. Sunglasses, stripes and programmes break up the light shirts. |
| horse1.mp4 | 1:44:07.8–1:44:10 | 1.7 | As the bay turns away from the rail, the camera passes a line of press staff. The white fence, paved strip, coloured fabric panels, closely spaced upright bars and seats are distinct layers. |
| horse2.mp4 | 00:22–00:23.4 | 3 | From behind the grey, the pale crowd reads as a bank split by a stair. The horse and paired route marks remain visible through the turn. |

## Implementation and checks

The crew size and positions are design choices. Nine photographers per side stand or sit with fixed feet. Each turns at the waist toward the horse, with a separate pitch adjustment for the telephoto lens. Equipment includes badges, bags, folding seats and shaded lens barrels. Soft pavement contact is independent of the moving horse shadow.

Flag poles attach to raised hand vertices in the upper rows. The cloth folds and the pole sweeps in staggered bursts based on the replay clock, with extra movement during a jump. The test round gives 29 flags in daylight and 44 at night owing to attendance differences. Greek, German and Dutch colours reflect the sampled scenes. Faces, cap crowns, clothing and forearms use additional geometry. The compact rear tier uses 266 triangles for eight spectators at distance and 750 at close range in the range fixture.

| Check | Result |
| --- | --- |
| tests/press.ts | Both levels kept 18 cameras within the lane for nine horse positions. All three flag types stayed attached at five replay times and on return to zero. |
| tests/press.mjs | Day and night, Performance and Cinematic. At ticks 870 → 1250 → 870, the first camera's yaw changed from 0.431 to 0.610 radians and returned. Flag position hashes returned exactly in both light conditions. |
| tests/rail-crowd.mjs | Delayed front-row response to a dropped rail, return to rest and backward seeks passed at both detail levels. |
| tests/play.mjs | Packaged game in Chromium with software graphics. All 15 sampled HUD clocks matched the board, including the 0:06.50 finish. Pause, replay, dressage, cross-country and night scenes opened. |
| tests/circuit.mjs | 34 views across ten sites with six mounts, five grass and five sand venues in Performance. The wider pairing checks are documented in [the previous milestone](wings.md). |

Run `npm test` for the geometry and simulation checks. For comparison captures start Vite and run `BASE=http://localhost:5173/ OUT=../press-low node tests/press.mjs`. Repeat with `RICH=1` and a different output directory for Cinematic. Use a static server for the packaged play test.

## Open work

The stands are still a visual approximation. At close range, faces and fingers are simple, arm poses repeat and supporters remain seated while waving. Clothing does not respond to wind. Camera operators share the same tracking response, and a short lens pitch adjustment can separate a hand from the barrel. Review this at the rail and refine the poses. Check the cost of the additional faces and transparent shadows on integrated GPUs, including camera turns, before visual acceptance. These runs used software WebGL.
