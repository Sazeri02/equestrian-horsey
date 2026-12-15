# Looking through a fence · 0.10.68

[Watch the blink in Close-up](../evidence/circuit/eyeline.mp4). The 640 × 360 clip presents 33 consecutive ticks from the balanced schooling replay at quarter speed. It uses the in-game lens, regular rider and compact scenery on software WebGL 2. It is a frame-by-frame inspection of movement. It does not measure real-time playback speed.

In horse1.mp4 at 3294–3303 seconds, the elevated arena view cuts to a rider whose head stays relatively steady while the horse moves underneath. The rider then reaches towards the neck. The film resolves this larger motion better than it resolves the eyes. The blink timing and smaller shifts in gaze are authored approximations.

The longer turn towards the next fence still leads the helmet. Both eyes share small shifts between steady points, with less movement at speed. The pupils drop as the chin lifts over a fence. The upper and lower margins follow part of that vertical motion. Closing is quicker than reopening. Committing to takeoff, folding and receiving the landing suppress the blink. Timing comes from simulation time and rider identity.

## Checks and remaining work

- In two quiet simulated minutes per rider, the three schedules produced 26, 25 and 24 blinks. Tests cover changes in direction, holds, rates of closure and reopening, and suppression through flight and contact.
- The face test exercises both mesh densities, including dry closed eyes, lashes at higher detail and returning to the same geometry after another expression. The film test compares the JPEG at tick 441 with the image on a backward seek from tick 463.
- Run tests/eyeline-film.mjs using Node with BASE set to a running Vite URL including a trailing slash and OUT set to a scratch directory. FFmpeg encodes the film.
- The mouth and cheeks still look smooth in frontal light. Check skin detail, eye highlights, eyelash aliasing and asymmetry at larger display sizes and during live turns. Review the eye motion at full speed on a physical GPU.

## Live follow camera

[End of the introductory ride](../evidence/circuit/intro-68.mp4) and [animation callback intervals](../evidence/circuit/intro-68.json) come from a separate live keyboard run. The video begins 56.5 seconds into the browser recording at normal speed. Audio comes from the game's output bus, aligned using the ends of the two recordings. The start offset is an estimate. The run used tests/live.mjs with a 720 × 405 viewport, a longer startup timeout and WebGL 2. The canvas started at 518 × 292.

The round scored clear, but the video skips the airborne pose entirely. Only 16 animation callback intervals were recorded on the ride HUD, with a maximum interval of 2.52 seconds. Several callbacks can share one pending draw. The browser was running on SwiftShader while tests were running. Watch the repeated frames and listen for the hoof rhythm across the long visual holds. The current build cannot be judged smooth on this path.
