# From briefing to saddle · 0.9.49

On the compact software WebGL renderer, the game now prepares the stadium if you stay on the briefing for just over a second. You can still start immediately. Preparation waits for the menu draw to finish, builds the arena, yields and submits one stationary view. Changing screens cancels pending work. The live ride starts with a fresh simulation and retains its own first-frame check. The grass texture now reuses one seeded 1024 × 1024 canvas across visits. Each material still has its own texture settings. At four bytes per pixel this keeps about 4 MiB of pixel data available when visiting other venues. No new storage goes into the offline pack for the tile.

## How long did entering the ring take?

The same keyboard sequence ran on each packaged version in fresh Linux Chromium 156 sessions, with WebGL 2 on SwiftShader. The viewport was 960 × 540. The driver selected Ride, Quick round and Guided, waited for the specified duration and selected Walk in. One run per condition. All times in milliseconds.

| Time on briefing | Build | Setup | First draw | Display wait | Total after click |
|---|---|---:|---:|---:|---:|
| Immediate | 0.9.48 | 3,689 | 648 | 1,935 | 6,272 |
| Immediate | 0.9.49 | 4,059 | 626 | 1,932 | 6,617 |
| 7 seconds | 0.9.48 | 767 | 536 | 2,529 | 3,832 |
| 7 seconds | 0.9.49 | 5 | 21 | 538 | 564 |

Setup runs from the click to the first observed riding display. First draw ends when the game marks that display busy. Display wait ends when the renderer signals completion and the game removes the busy flag. Browser timing includes scheduling. It cannot measure the physical monitor. The clock read 0:00.00 in all four cases before three gait requests.

After seven seconds on the briefing, 23 of the 25 program links moved ahead of the click. That saved 3.268 seconds after the click in this sample. Immediate entry took 345 ms longer. There is no reason to wait deliberately. The seven seconds are additional reading time. Preparation itself still caused main-thread tasks of 652 and 575 ms on the briefing. The next target is to split construction and upload into smaller parts. Loading and frame times vary by machine and browser.

## Repeat the measurements

Serve each staged build separately. These tests use the production page, with no source-only debug API. Change the URLs to match your servers.

    BEFORE=http://127.0.0.1:4363/game/ BASE=http://127.0.0.1:4366/game/ OUT=../paired.json node tests/entry.mjs
    BASE=http://127.0.0.1:4366/game/ node tests/brief-ready.mjs
    BASE=http://127.0.0.1:4366/game/ node tests/startup.mjs

The raw [timing records](../evidence/checks/ready949.json) in Git include browser callback gaps, long tasks and graphics calls. The separate [live recording](release.md) includes the original game mix and recording overhead. Its frame sampler starts after the riding display appears, so it excludes most setup. The timings here are independent of the motion references. No new video segments were used for this performance change.
