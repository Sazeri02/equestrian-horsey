# The brush of grass under each hoof

[Listen to matched pairs](../evidence/circuit/grass-roll.mp3). Each pair starts with the earlier mix. The second pass uses identical timing, sample selections, playback rates and gain. Each excerpt runs for 3.5 seconds with half a second of silence between takes.

| Ride | Earlier | Revised | Listening gain |
| --- | ---: | ---: | ---: |
| Walk | 0 s | 4 s | 12× |
| Canter | 8 s | 12 s | 5× |
| Cross-country gallop | 16 s | 20 s | 5× |

In the second upload at 17–24.5 s the contact sounds short and low, with clear space before the next foot. The turf in the game carried a coarse rustle into this gap. Two damped filters now soften the contact, with a brief layer of higher frequencies as the shoe compresses the grass. A first trial sounded muffled and increased the walk level by 1.7 dB. The chosen mix keeps more of the fibres and less bass. The existing samples are unchanged. No generation or download credits were used.

## Matched audio checks

On each build set BASE to the local server address with a trailing slash and MIX to a fresh recording directory. Run these commands from the project root.

```
npx tsx tests/gaits.ts
node tests/mix.mjs --gaits
npx tsx tests/field-audio.ts
node tests/mix.mjs --surfaces
```

Compare the two directories using `python3 tests/grass-roll.py OLD NEW`. The earlier recordings here are from 0.10.184, the last change to the mix. These offline renders include the triggered sounds and exclude the continuous crowd, commentary and music.

| Sample | Change in RMS | Change in relative energy at 900–3600 Hz | Change in late vs early energy |
| --- | ---: | ---: | ---: |
| Walk, 22 windows | +0.33 dB | −6.28 dB | −4.65 dB |
| Canter, 29 windows | +0.10 dB | −5.26 dB | −3.71 dB |
| Grass acceleration, 43 windows | +0.22 dB | −5.61 dB | −4.25 dB |
| Cross-country gallop, mixed terrain | +0.07 dB | −1.10 dB | — |

The windows compare 50–100 ms after contact with the first 50 ms when no further grass contact starts within 100 ms. The sand and dressage trot renders matched the previous audio within one quantization step. All six event logs matched. The procedural fallback remains unchanged. Check live playback through a full crowd, especially at lower frame rates. The gallop on packed earth still has a harder attack.

## Live check

[Starting gates and results](../evidence/circuit/grass-live.jpg) show WebGL 2 above and WebGPU below. A keyboard ride in Chromium through The First Fence on automatic graphics finished in 6.50 s with no faults on both paths. The browser used SwiftShader at 720 × 405 with a 0.72 render scale. With the regression suite and other work running, WebGL 2 submitted 10 draws in 8.72 s and WebGPU submitted five in 8.60 s from the keyboard sequence through results. These are submission counts. Actual presentation timing and audio sync on hardware still need verification. The slow software runs make it difficult to judge foot placement by ear.
