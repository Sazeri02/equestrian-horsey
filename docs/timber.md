# A rail down · 0.10.322

[Compare the sound](../evidence/circuit/timber-322/impact.mp3) · [Watch on WebGL2](../evidence/circuit/timber-322/gl.mp4) · [Watch on WebGPU](../evidence/circuit/timber-322/gpu.mp4)

The recordings follow the early aid at the second Schooling fence. Listen for the hoof catching the back rail and the quieter rattle at the support. Then listen for the pole falling and bouncing under the sound of the horse landing. The comparison plays the previous version first and the new version at 3.5 s. All three clips use 3.5× listening gain and omit continuous ambience, commentary and master compression.

In horse1.mp4 at 5882.2–5884.25 s, several short sounds accompany the bay over the orange and blue spread. The recording mixes the hoof, apparatus and broadcast sound. It cannot reliably identify each source. The short wooden attack and quickly fading higher frequencies informed the new voices. The earlier cup rang for too long. The first trial made the ground strike too bass-heavy. The final mix brings back some higher vibration in the pole. All three sounds use original synthesis on both the recorded and fallback paths. No reference samples or additional Suno credits were used.

## Timing and levels

The two videos use 32 Trackside frames at 20 samples per game second from tick 1199 on the Performance path. Each renderer reproduced the release tick and score. Audio comes from offline Web Audio at 24 kHz aligned to the same ticks. These captures cannot verify real-time output latency.

| Event | Simulation tick | Time in the video |
| --- | ---: | ---: |
| Hind shoe strikes the back pole and releases it | 1271 | 0.600 s |
| Four penalties | 1306 | 0.892 s |
| Pole hits grass | 1321 | 1.017 s |
| Rebound | 1343 | 1.200 s |

In the first 75 ms from tick 1271 the strongest frequency in the summed stereo mix shifted from 2015 to 292 Hz. Energy between 1.5 and 6 kHz fell from −0.3 to −21.1 dB relative to total energy in that window. The same measure on the pole hitting grass fell from −11.7 to −17.6 dB. Both use a Hann window and a one-second zero-padded transform. The final six-second impact mix peaked at 0.151 before listening gain. The result still has an audible pitch. Check the cup at grazing contact on speakers and listen to the bounce on sand with the full crowd.

## Repeat

Set BASE to a local Vite URL with a trailing slash. Set MIX to an empty recording folder. Run `npx tsx tests/impacts.ts` then `node tests/mix.mjs`. The five event logs were identical across versions. Schooling without contact, dressage and cross-country samples matched within one 16-bit step. All 98 buffers passed repeatability and level checks. The regression also checks the attack and decay of all 18 rail sounds. TypeScript and the field audio test passed. The 56 aid timings in tests/backrail.ts produced four drops, three touches and 49 clear efforts.
