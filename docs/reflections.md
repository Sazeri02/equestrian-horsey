# Open rings and indoor halls · 0.10.148

[Listen to four spaces](../evidence/circuit/reflections.mp3). Rome begins at 0 seconds, Athens at 5, Paris at 10 and Geneva at 15. Headphones help. All four use the same dry canter performance on grass. Each passage includes a short pause so the decay can be heard. The clips use the game’s Web Audio nodes offline at six times the normal amplitude without a crowd, commentary, music or master compressor.

The first upload at 4950.6–4957.6 seconds has a subdued hoof rhythm, a sharp near landing, a rider call and then a crowd swell. The second at 42.3–49.3 seconds has much closer footfalls and breath with distinct spaces between the contacts. These are listening references. The original broadcasts are absent from the game.

Each of the ten rings has four early reflections shaped by an estimated path length, direction and frequency cutoff. The two indoor halls also have darker, decaying returns on different delays in each ear. Hoof, horse and bell buses feed the space. The menu, music and audience have separate paths. The room disconnects at the end of a ride and on a seek or course switch. A new room is built only when the course changes or playback restarts.

The paths are artistic estimates of the locations. Moving through one arena does not change them. Arena-to-arena differences are subtle outside. There is still audible repetition in the dry gait rhythm. No new generation or downloads were used.

## Checks

The pulse test in tests/reflections.mjs visits multiple rooms before rendering each one at 24 kHz. All ten had different total energy and their first returns were within one sample of the expected time. Only the two indoor halls had measurable energy after 200 ms. The cleared room was silent. The existing landing audio test passed. The four comparison mixes peaked between 0.100 and 0.102 before review gain.
