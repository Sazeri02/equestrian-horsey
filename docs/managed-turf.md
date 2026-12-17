# Wear on the competition line

The competition footage in horse1.mp4 at 5219–5222 seconds shows the grey horse leaving the cool shadow of the stand. Notice how the playing surface stays green across the open part of the ring. The chase view in horse2.mp4 at 36–42 seconds shows how much space that surface takes up on the way to a fence.

In these matched Athens Challenge views, look left of the line for uninterrupted grass, right for the shaded turf and immediately in front of 1B for scuffs. Both are WebGL 2 renders of tick 691 on the bay.

| 0.10.224 | 0.10.225 |
| --- | --- |
| [![Previous approach](../evidence/circuit/grass-225/before.jpg)](../evidence/circuit/grass-225/before.jpg) | [![Updated approach](../evidence/circuit/grass-225/after.jpg)](../evidence/circuit/grass-225/after.jpg) |

[Trackside at takeoff](../evidence/circuit/grass-225/track.jpg) · [Check Aachen in daylight](../evidence/circuit/grass-225/aachen.jpg) · [WebGPU chase view at fence 11](../evidence/circuit/grass-225/webgpu.jpg)

The surface map now separates pale grass from exposed soil. The driest parts can yellow without turning brown. Traffic around the track and at each fence breaks through the turf more easily. A tight curve shifts part of the wear to the outside of the bend, based on the change of heading per metre. The simulated wear from prior rounds stays fixed when you change horse. Your own hoofprints and flying clippings still follow the replay.

## Recheck

Run `node_modules/.bin/tsx tests/sward.ts` for 110 course and venue combinations plus an eight-metre turn. The bend should concentrate wear on the outside compared with a straight line. Repeat with `tests/summer.ts`, `tests/clippings.ts`, `tests/mowing.ts` and `tests/athens-light.ts` for the grass colour, debris, mowing and lighting checks. Review tight reversals at speed for bald spots that merge too readily where several lines cross.
