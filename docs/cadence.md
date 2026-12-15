# Footfall timing under display load · 0.10.66

The opening ride made it possible to hear a timing fault that the offline audio reel could hide. A long wait for a rendered frame let several hoof contacts accumulate. A short scheduling window then squeezed much of a stride into a fraction of a second.

A timer and the view now consume elapsed time from the same accumulator. The riding model still advances in fixed 1/120 s steps. A timer can process input, advance the horse and schedule its actual hoof contacts between slow frames. No steps are predicted. A nonblocking check on software rendering keeps normal draws from queuing behind a busy frame. A paused ride, the first-frame hold, navigation and a stopped replay prevent background steps. The three-second live interruption check watches both the clock and the last display submission.

## Opening ride

The test observed the tick and limb at each simulation contact and the corresponding scheduled start in the browser audio context. Both rides cleared the fence at 1,016 ticks and produced the same 47 contacts. The comparison measures the error in the gap between each pair of successive contacts at different simulation times. Diagonal contacts on the same tick are omitted from this interval calculation.

| Build | Gaps within 25 ms | Median error | Worst error |
| --- | ---: | ---: | ---: |
| [0.10.65](../evidence/circuit/cadence-before.json) | 0 of 35 | 123 ms | 865 ms |
| [0.10.66](../evidence/circuit/cadence-after.json) | 27 of 35 | <1 ms | 133 ms |

One run per version on Chromium 156 with SwiftShader, WebGL 2, 720 × 405 viewport and automatic quality. Other tasks shared the CPU. This is a diagnostic comparison with variable load. The 21 browser callbacks in each log include preparation and do not measure completed draws. Audio scheduling timestamps cannot verify actual speaker latency. Eight large deviations remain. The opening ride still renders far too slowly in this environment.

Two more runs cleared the same fence and matched all 47 contacts. One paused with Escape. One deliberately delayed a display callback by 3.5 seconds and verified the interruption message. Both held the tick counter during the pause and resumed. No run advanced under the preparation overlay.

Run the test on the development server. The raw hits in the JSON are ordered by tick, limb, scheduled start and audio clock at dispatch. The last two values are in seconds. The instrumentation observes the loaded modules and requires Vite.

```sh
export BASE=http://127.0.0.1:5330/?graphics=gl
OUT=../timing.json node tests/cadence.mjs
HOLD=1 node tests/cadence.mjs
STALL=1 node tests/cadence.mjs
```

The timer still shares the main thread with rendering. A blocked main thread, delayed gamepad polling, CPU audio underruns and the low rate of visual updates remain concerns. Check on actual hardware, at high refresh rates and with the 30 fps cap. Recheck the relationship between sound and visible footing after rendering optimizations.
