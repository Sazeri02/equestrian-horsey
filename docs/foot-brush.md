# Hoof contact and release · 0.10.27

[Listen to the four pairs](../evidence/circuit/footing-mix.mp3)

Each pair plays the previous mix first. The timings come from the simulation. Each excerpt contains 3.5 seconds of game audio followed by half a second of silence. Both clips within a pair use the same playback gain. For listening, the gains are 15× for walk, 10× for trot, 6× for canter and 5× for gallop.

| Gait and surface | Previous | Revised | Peak change | RMS change | 300–700 Hz change |
| --- | ---: | ---: | ---: | ---: | ---: |
| Walk on grass | 0 s | 4 s | −0.93 dB | −0.69 dB | −0.35 dB |
| Trot on sand | 8 s | 12 s | −0.94 dB | −0.94 dB | −1.04 dB |
| Canter on grass | 16 s | 20 s | −0.90 dB | −0.89 dB | −0.87 dB |
| Gallop on earth | 24 s | 28 s | −1.38 dB | −0.81 dB | −1.00 dB |

Front and hind contacts now select different recordings of disturbed footing. For the same impact take, the hind foot brushes the surface ten milliseconds later. The actual impact still starts on the original tick. The mix reduces rumble, preserves more of the brush at higher frequencies and compresses the loudest peaks. The effect is subtle. Compare on speakers as well as headphones, particularly the regularity of the trot. Hoof release, leather, water, breath, the missing-recording fallback and the source WAV are unchanged.

Measurements use the original six-second stereo renders before listening gain or MP3 encoding. The contact and sound event files matched byte for byte. The cache test exercised all 192 possible recorded contact buffers, about 5.42 MiB of sample data when all are loaded. The two feet in each pair reuse the same buffer. The generator tests also cover 24 scuffs and eight breaths.

With the Vite server on port 5330, run the following commands. Generate old-gaits from 0.10.26 before comparing.

```sh
export BASE=http://localhost:5330/
export MIX=../new-gaits
npx tsx tests/gaits.ts
node tests/mix.mjs --gaits
python3 tests/hoof-report.py ../old-gaits ../new-gaits
node tests/foot-buffer.mjs
npx tsx tests/field-audio.ts
npx tsx tests/impacts.ts
```
