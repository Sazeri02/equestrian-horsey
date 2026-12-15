# The venue light · 0.10.178

[The First Fence on both rendering paths](../evidence/circuit/sun-link.jpg). WebGL 2 is on the left and WebGPU on the right. The top row shows the starting gates. The bottom row shows the score after the keyboard ride.

During the clothing review a development server loaded the main scene and the WebGPU lighting code with different Three.js constructors. Looking for the shadow light by constructor returned no match. The first outdoor draw then failed when projecting the shadows of the fences. A separate development cache worked. The venue now passes its own directional light to the WebGPU shaders for both the rider's face and the canopy, so the lookup is unnecessary.

The WebGPU test in tests/sun-link.mjs checks that the light belongs to the scene, follows the horse from tick 566 to 1815 and returns to the original target on rewind. In a second run, the browser loaded the updated scene, venue and cover code against the original development server’s separate constructors. All four light targets matched the unified build, including the return to tick 566. The tests of the Athens light banks, cover projection, fixed fence shadows, shadow filtering and sky probe also passed.

## Live play on the available machine

Both runs used Chromium with SwiftShader, a 720 × 405 viewport, automatic software detail and a drawing scale of 0.72. A test hook recorded the time and tick just after the main loop submitted each riding view. The observation window started before the three forward key presses and ended as the results appeared. It includes time outside the competition clock. It excludes the first preparation draw and the separate draw on the finish tick.

| Renderer | Clock | Faults | Window | Animation callbacks | Live draw submissions |
| --- | --- | ---: | ---: | ---: | ---: |
| WebGL 2 | 6.50 s | 0 | 8.695 s | 64 | 20 |
| WebGPU | 6.50 s | 0 | 9.170 s | 30 | 9 |

The simulation can advance between submissions. Browser callbacks overstate how often the view changes. Even the submission rates of 2.30 and 0.98 per second do not measure frames reaching a physical screen. The starting frame and final score cannot establish playability at those rates. A development server with a shared dependency directory also denied several static file requests during an earlier WebGL 2 run. The two runs here used an isolated cache with access to the local project dependencies and completed without console errors.

A separate WebGL 2 diagnostic at 680 × 384 on the Athens Schooling approach measured the cost of drawing groups alone with shadow updates frozen. Median times including a synchronous one-pixel read were 132.5 ms for the floor and grass group and 54.0 ms for spectator tiers and flags. The groups share setup costs. These times do not add directly. Test occlusion, texture sampling, stadium geometry and shadows, then retest sustained play on real graphics hardware.
