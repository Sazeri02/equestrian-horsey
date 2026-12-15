# Athens timing end · 0.10.2

[View six renders](../evidence/circuit/timing.jpg) · [Earlier film study](markopoulo.md) · [Grand Prix guide](grand-prix.md)

Enter Grand Prix, choose Athens and start a Schooling round. In Follow, the two boards sit beyond the line of the first fence. The left screen carries a side view of the pair. The right board shows the clock, faults and entry. The south collecting gate is behind the rider. The new geometry applies to Athens jumping, including the original competition. Dressage, cross-country and the other nine circuit settings keep their layouts.

## Film observations

These are direct sequential samples of the uploaded MP4s. The [overview](grand-prix.md#competition-film-study) gives the intervals used across the longer film. Neither film is packaged in the game.

| Passage | Sampling | What changes in view |
| --- | --- | --- |
| horse1 · 1:28:04–1:28:12 | 1 fps, including closer passes over 04–07 and 10–13 | The grey enters shade. As it travels left, the dark results board leaves the right edge and a yellow lower floor, slit windows, blue parapet and white roof pass behind it. A video display on a broad blue plinth and a blue opening appear further left. |
| horse1 · 1:28:09.9–1:28:15.4 | 1.4 fps | The cut along the front rail shows the display changing, light and dark groups of tall banners behind it, round white post tops and cream latticework. The shot then changes to spectators waving flags. |
| horse1 · 1:44:05–1:44:09.5 | 1 fps | A bay clears a fence with large circular wings under lights and turns away from a busy corridor behind the white rail. The metal barrier and standing people break up the broad blocks of colour. This area needs more work in the game. |
| horse1 · 1:44:10–1:44:15 | 1 fps | After the bay turns, the shot cuts to a low view. A bright point hangs above the open grandstand, groups of blue and warm banners rise over the aisles and a yellow wing briefly hides the pair. Matching the floodlit spectator rows and warm flag groups remains open. |
| horse2 · 00:24–00:26 | 3 fps | From behind the grey, the camera turns onto a pale wall between planted islands. The stand and tall pole line move across the upper part of the frame. This is a useful check for sight lines above the rider. |

## Construction and limits

The game replaces the six north seating bays with a timing complex. Three flights of steps cross two rows of planting. Thirty fabric banners hang from individual spars. Their motion comes from the absolute competition tick. The control booth has separate glazing, terminals, occupants, a balcony, inclined supports, a shallow roof and a warm interior at night. White rail caps also appear along the long sides.

The board positions follow the order in the pan. Dimensions and orientation are estimated. The blue opening at camera left is a scenic service entrance with a dark recess. The working entry stays aligned with each existing course on the opposite end to preserve the riding line. The upper bank, small figures, plant shapes and surfaces are simplified. Gaps remain in the individual banners, rail-side photographers, crowd motion, fence decoration and reflected light. The arena still needs other views to confirm the actual passage through the bank.

The live screen reuses the current skinned horse, clothing, rider and equipment. A second camera tracks the pair with a separate light rig, a simple floor and painted stands. It omits other jumps and spectators in motion. It renders to 192 × 128 on compact scenery and 384 × 256 otherwise, at most once every ten advancing simulation ticks (12 Hz). The camera skips updates outside the main frustum, during a cached menu view and when another render target is active. It refreshes on backwards seeks. The rider stays on the screen even in first person. No external stream or network service is needed.

## Verification

The image sheet uses Chromium software WebGL 2 with Cinematic geometry at 960 × 540. The first row compares daytime grass and an inspection configuration with the same course on sand at night. The second row shows a rail view and the actual collecting gate. The third shows the two screen textures in place. The first and third rows use simulation tick 848. The inspection views use fixed lenses outside the normal camera selector. The night variant overrides daylight for this test only.

The browser test checks the ordinary chase view first, then seeks from 848 to 748 and back. An early implementation left the body behind after the jump. The preceding shadow pass and the next draw shared Three's WebGL upload cache key. The secondary camera now starts a fresh upload frame before drawing the skinned body and animated equipment. The test compares all relay pixel bytes by hash, compares the wind geometry, checks that the two poses differ, checks the refresh limit and offscreen skip, and checks the original camera's rider visibility and scene ownership. It changes venues to check removal and re-entry. Hashes are comparisons within a run. Different drivers can produce different pixels.

Run from the repository root with a Vite server on port 5173 and Chromium installed. Set CHROME to override the executable.

```sh
OUT=../timing-performance node tests/timing-end.mjs
RICH=1 OUT=../timing-cinematic node tests/timing-end.mjs
VERSION=102 node tests/rail-crowd.mjs
```

For the compiled game, serve dist locally on port 8008, then run the following.

```sh
BASE=http://127.0.0.1:8008/ node tests/play.mjs
BASE=http://127.0.0.1:8008/ node tests/arena-clock.mjs
```

[Saved screen and wind checks](../evidence/circuit/timing.json) cover Performance and Cinematic. Both returned the same image and fabric hashes after a backwards seek and a repeat of the jump. The separate rail and crowd test also passed on both levels.

The guided first fence finished in 6.50 seconds. All 17 sampled board updates matched the HUD and the result showed the same final time. The compiled replay test matched all 74 time and penalty readings, including a fallen rail, ten seconds, the one-minute boundary and the finish. The play test also opened a replay, dressage, cross-country and a night ride.

The WebGPU probe reported a destroyed device during startup. The browser switched to WebGL 2 and loaded the first ride without page errors. Device frame pacing, WebGPU output, floodlight glare and the cost of the secondary camera on integrated and discrete GPUs remain unverified.
