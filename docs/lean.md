# Watching a pole fall · 0.10.302

Each spectator in the first rows has a response delay based on distance and individual attention. The previous update copied the entire rest buffer for three and a quarter seconds near a fallen fence, even when the spectators had not started moving or had already settled. Now a block skips work outside the possible response window. It restores rest positions only if a previous reaction changed the geometry, and computes each spectator’s lean direction once per update.

[WebGL2](../evidence/circuit/lean-302/gl.mp4) and [WebGPU](../evidence/circuit/lean-302/gpu.mp4) use a test camera on the first rows. A simulated rail event at tick 300 in a copy of the Schooling pose isolates the crowd motion. The clips show the bank from ticks 336–576 at 5 Hz.

## Verification

The geometry check exercised direct seeks, entry into the articulated range, rest, recovery and a rewind into the reaction. The front bank position buffers from 16 sample poses across 16 test blocks had identical SHA-256 digests before and after, in both scenery settings. TypeScript, audience, perimeter, tier range and spectator checks passed.

One local paired CPU run alternated the former and current implementation on an artificial line of 16 blocks near the rail, each with 48 people. Each interval covered 300 updates at simulation ticks 300–599. After two warm-up pairs, the median time per update over eight pairs fell from 2.68 to 0.65 ms in compact scenery and 7.32 to 1.29 ms at full detail. Rendering and tests were running on the same machine, so these timings are indicative. No GPU time is included. The comparison deliberately concentrates seats around a fault. It does not predict a whole-round speedup.
