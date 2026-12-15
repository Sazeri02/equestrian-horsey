# Open water in motion · 0.10.116

[Watch the pool at Athens](../evidence/circuit/ripples.mp4). Look at the white edge and the highlight moving across the surface. One recorded test input is a hoof in the pool on the near left. The second is a fault on the far board to the right. The test injects both events into a game scene to make the response visible without the horse blocking it. The 30 frames are sampled six ticks apart on the WebGL 2 software path with full scenery.

The open water now has moving highlights driven by the surface slope. Short wind waves cross at different angles. A footfall in the pool sends a ring across them. A water fault at the takeoff or landing board also sends a wave, projected onto that edge from the offending hoof. Near coincident contacts merge. The boards stay fixed, and the physics, scoring and cross-country water are unchanged.

Run tests/open-water.ts with tsx to exercise 54 pools in both scenery settings. It checks the normal length, fixed edges, colour range, rejected contacts outside the pool, overlapping strikes, clearing, expiry and out-of-order sampling. The largest measured displacement from rest was 29.8 mm. Run tests/water-motion.mjs against Vite with BASE and separate OUT directories. Use RICH=1 on WebGL and GPU=1 on WebGPU. Tick 42 should reproduce the surface positions after the forward and reverse passes.

This is an analytic ripple approximation. The light probe does not show the moving horse, the rail or the palms as local reflections. A change of graphics setting during a pause can discard recent waves. Check live play at low sun and in indoor arenas for sparkle, aliasing and frame cost.
