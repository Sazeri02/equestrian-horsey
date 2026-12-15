# Grass under load · 0.10.112

[Listen to the three pairs](../evidence/circuit/turf-sound.mp3). Listen for the gap between the initial step and the next contact, especially at a walk. Each pair uses identical inputs and gain.

| Passage | Previous | New | Listening gain |
| --- | ---: | ---: | ---: |
| Walk on grass | 0 s | 4 s | 14× |
| Canter on grass | 8 s | 12 s | 6× |
| Acceleration on grass | 16 s | 21 s | 6× |

In the second upload at 16–25 seconds the commentary falls away and the contacts become particularly easy to hear. Each step has a short, weighty start with air between the beats. The reference also has crowd wash and tack. It is a mixed soundtrack and cannot establish an exact hoof timbre. The game recording here contains the triggered events alone, including rider and horse movement. No reference audio was imported or new credits used.

The grass sound now concentrates more weight in the first 19–31 ms. The response varies by take and foot pair. A broad lower midrange component subsides with the load, with less of the papery upper sound in the decay. In the first trial this also raised the average level by over 3 dB. The selected mix is within 0.3 dB of the previous build. A dry comparison can still sound repetitive. Check the balance against the crowd, especially on small speakers. The procedural fallback and the other surfaces are unchanged.

| Stereo render | RMS change | Peak change | First 50 ms vs next 50 ms, old → new | Contacts |
| --- | ---: | ---: | ---: | ---: |
| Walk | −0.17 dB | +1.34 dB | 10.77 → 16.32 dB | 22 |
| Canter | −0.29 dB | +1.06 dB | 9.75 → 15.07 dB | 29 |
| Mixed speeds | −0.11 dB | +0.97 dB | 11.10 → 16.86 dB | 43 |

Measurements are from six or eleven seconds of unamplified stereo PCM before MP3 encoding. The last two columns use only contacts at least 100 ms from the next grass strike and from the end. They can still include tack and breath. All six event lists matched exactly. The two sand renders and the dirt gallop stayed within one PCM count.

With BASE pointing at each source build and MIX set to a separate directory, run `npx tsx tests/gaits.ts`, `npx tsx tests/field-audio.ts`, `node tests/mix.mjs --gaits` and `node tests/mix.mjs --surfaces`. Compare the 0.10.111 and revised directories with `python3 tests/turf-sound.py ../old ../new`.
