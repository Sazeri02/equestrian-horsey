# The last fence · 0.10.294

In horse1.mp4 at 5758–5762 s, fans clap at chest height while neighbours keep waving flags or watching. The terraces in horse2.mp4 at 38.5–42.7 s are a useful check on how small those gestures appear behind a horse in Follow.

After the final landing in jumping and jump-offs, some upper-row spectators lift their forearms. The first responses begin about 130 ms later. Start times vary by up to 390 ms and rhythms range from 2.1 to 3.4 claps per second. People holding cameras, programmes and flags keep their props. Both shaders use the existing four signed bytes per vertex and the replay landing clock. No new crowd recording or sound trigger.

## Replay checks

- [WebGL2 Cinematic](../evidence/circuit/applause-294/gl.mp4) and [WebGPU Performance](../evidence/circuit/applause-294/gpu.mp4) show the upper bank under lights from a fixed inspection lens. The clips play at half speed from ticks 5549–5765. The 23 samples on each path also covered touchdown and the initial delay from tick 5477.
- [WebGL2 Performance Follow](../evidence/circuit/applause-294/ride.mp4) shows the same Schooling replay at normal speed, sampled at 4 Hz. The mounted camera faces the scoreboard on this line.
- TypeScript, audience geometry, distance ranges, spectator and press checks passed. The audience test also checks the active arm data, discipline, flight, touchdown and rewind.

With the inspection camera, five matched WebGL2 Cinematic samples drew 9,170 more triangles each to keep the raised arms solid, with unchanged draw counts (60–62). Software rendering only. The palm shapes have no individual fingers, contact is approximate, and the surface normals keep their resting orientation. The front bank and distant simplified silhouettes still need their own response. Check crowd cost and visibility in motion on hardware.
