# Hoof spacing under load · 0.10.79

[Listen to the opening ride](../evidence/circuit/pulse.mp4). The first and last high notes mark the timing line. The landing is followed by quick paired contacts. The thuds still sound heavy in this view. In horse1.mp4 at 54:05–54:14 the audience and commentary mask much of the sound on grass. That broadcast cannot provide a clean reference for each strike.

This is a live clear round in the packaged build using three W presses and the normal following camera. The clip retains the final 12 seconds of wall time, including held frames. The recording combines browser video with a copy of the game audio output aligned by estimated start time. It cannot measure exact synchronization or speaker latency. On Chromium 156 with software WebGL2 the browser recorded only 32 display callback intervals around the ride, including preparation. The canvas was 518 × 292 in a 720 × 405 viewport. The longest interval was 1,683 ms. The picture jumps past the airborne pose. The replay movies elsewhere show much more of the movement.

## Listening clock

Under CPU load, elapsed time in the audio context fell behind the simulation. In one run, 982 ticks between the first and last sound batches corresponded to about 7.37 audio seconds instead of 8.18. A single late scuff could also move the scheduled time of the next contact. Footfalls now track the rate between the two clocks over windows of at least 45 ticks. Rate corrections are smoothed, with smaller timing corrections on individual batches. Scuffs, breathing, tack and competition effects use a separate queue. Simultaneous hooves retain one start time. The maximum scheduling horizon remains 96 ms. No new samples were generated or purchased.

## Repeatable checks

Two separate rides produced the same 47 contacts across 1,016 ticks with no simulation steps during preparation. Each log also contains every dispatch of the sound queue. Replay both clocks on each log to remove differences in CPU load between runs. Compare successive hoof starts against the 35 nonzero simulated intervals, in milliseconds.

| Dispatch log | Clock | Worst error | Mean error | Within 25 ms |
| --- | --- | ---: | ---: | ---: |
| [Heavier load](../evidence/circuit/pulse-before.json) | Earlier | 103.6 | 22.8 | 25 |
| Same log | New | 55.5 | 23.0 | 24 |
| [Lighter load](../evidence/circuit/pulse-after.json) | Earlier | 78.8 | 4.8 | 32 |
| Same log | New | 20.3 | 3.3 | 35 |

The largest errors decreased in both traces. The mean and the count within 25 ms got slightly worse in the heavier run. When audio time is lost, preserving the full simulation spacing forever would create a growing delay. Sustained stalls, more varied gaits, actual hardware timing and the tonal balance of the landing still need review.

Run tests/pulse.ts with tsx for the recorded comparison. The script verifies the recorded scheduler exactly on its own log and checks that both start times of a diagonal agree. Run tests/cadence.mjs with BASE pointing to a Vite page and OUT pointing to a new JSON file to measure another ride. The normal impact tests exercise all four surfaces, late effects and resets.
