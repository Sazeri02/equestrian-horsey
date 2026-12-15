# Hoof weight and tack · 0.10.65

[Listen to four pairs of game recordings](../evidence/circuit/ground-load.mp3). The first clip in each pair uses 0.10.64. The second uses the same commands, hoof events, sample choices and listening gain with the revised processing.

| Gait | Old / new start | Listening gain | RMS change | Peak change | Change in 300–700 Hz share |
| --- | --- | ---: | ---: | ---: | ---: |
| Walk on grass | 0 / 4 s | 15× | −0.65 dB | −1.01 dB | −9.80 dB |
| Trot on sand | 8 / 12 s | 10× | −0.09 dB | +0.75 dB | −7.00 dB |
| Canter on grass | 16 / 20 s | 6× | −0.18 dB | −1.10 dB | −9.28 dB |
| Gallop on earth | 24 / 28 s | 5× | −0.64 dB | +0.16 dB | −7.43 dB |

The listening reel alternates 3.5 seconds of audio and half a second of silence. Measurements cover six seconds per stereo render before gain and MP3 encoding. RMS measures signal level. It cannot establish perceived loudness or realism.

## Listening notes

The shorter upload around 19.4–25.8 seconds has a round, low impact with a little movement on top. The competition broadcast around 54:07–54:15 has much more surrounding noise and commentary. In the prior game mix a brittle edge and an equally prominent puff repeated on almost every stride. Listening separately to contact, release, breath and tack revealed the bright tick in the buckle and leather layer.

A damped band-pass filter now responds to the recorded shoe and simulated weight of each step. This replaces a delayed copy of the impact. Its centre varies by take, surface, gait and fore or hind foot. The pressure falls away more slowly in sand. The high brush of loose material fades separately. Exhalations have a gentler onset and different strengths. Tack is quieter. The original recordings, fallback voices, simulation and source event times remain intact. The game includes no audio from the videos. No further Suno credits were used.

## Live check and outstanding issues

The opening ride reached a clear result in Chromium with the arena output recorded at the compressor. The crowd, bell, landing and finish were audible. Software WebGL 2 during recording was extremely slow. At 720 × 405 with a 518 × 292 canvas the median of just 12 animation intervals was 683 ms. The largest interval was 2.35 s. The game grouped late hoof events closely together, making the live mix less regular than the listening reel. Check timing independently of rendering, then retest under load and on hardware. The trot can still sound repetitive. Compare on small speakers and headphones, especially the lows and repeated breath.

Run these commands on both versions with their own output directories. The comparison script ships with 0.10.65.

```sh
export BASE=http://localhost:5330/
export MIX=../after
npx tsx tests/gaits.ts
node tests/mix.mjs --gaits
node tests/foot-buffer.mjs
npx tsx tests/field-audio.ts
python3 tests/hoof-mix.py ../before ../after
```

The cache check counted 192 contact buffers occupying 5,680,920 bytes. The field checks exercised 68 contacts and 12 breaths on each of turf and sand. Full live recording used tests/live.mjs with the viewport changed to 720 × 405 and extended page and results timeouts.
