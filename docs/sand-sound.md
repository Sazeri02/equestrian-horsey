# Hooves on sand

[Hear the same eleven seconds twice](../evidence/circuit/sand-sound.mp3). The first pass uses 0.10.93. After a half-second gap the second begins at 11.5 seconds. Both are amplified fivefold. Listen for the extra tick after the hind foot and the heavier cadence as the horse accelerates. These are the triggered sounds from the game rendered in a stereo OfflineAudioContext. They exclude the steady crowd, PA and music.

In the second upload at 21–25 seconds the footfall comes through as a short, low sound beneath the ambience. The commentary in the first at 54:21–54:26 largely obscures the footfalls. Neither is an isolated sand recording. The game uses its existing samples. This change required no Suno generations or downloads.

The grit in the old sand sound could enter up to 27.5 ms after contact. The new grit comes in 2–6.08 ms after the hoof with a 23 ms rise. The soil response is tuned lower and sustained slightly longer. The toe scuff still follows support loss. Turf, dirt, voice timing and the procedural fallback are unchanged.

## Matched recordings

Run the first two commands once in each source tree with the appropriate port and output directory. Run the comparison from the new tree. The first command generates a 1,500-tick ride on each surface. The second renders seconds 0.83 through 11.83 at 24 kHz.

```
MIX=../new npx --no-install tsx tests/field-audio.ts
MIX=../new BASE=http://127.0.0.1:5411/ node tests/mix.mjs --surfaces
python3 tests/sand-sound.py ../old ../new
```

| Stereo sand measurement | Earlier | Revised |
|---|---:|---:|
| Peak dBFS | −20.01 | −19.91 |
| RMS dBFS | −39.10 | −38.94 |
| 60–220 Hz relative energy in dB | −0.64 | −0.49 |
| 300–700 Hz relative energy in dB | −14.49 | −15.72 |
| 1,400–5,500 Hz relative energy in dB | −21.24 | −27.91 |

The two event logs match, including timing, limb, pitch and level. Grass measurements agree within 0.01 dB. The 224 waveform variants and the surface-specific pole response passed. The frequency comparison documents the change. It cannot establish realism. Check live playback with arena reflections, small speakers and headphones, then review the remaining repetition in long gallops.
