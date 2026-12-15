# Hearing the turf on landing · 0.10.82

[Listen to the isolated layers](../evidence/circuit/landing-sound.mp3) or [hear the complete live mix](../evidence/circuit/turf-live.mp3). The dry recording alternates 0.10.81 and 0.10.82. It contains the same 2.5-second passage six times with quarter-second gaps. Each passage uses 2.8× gain. The final pair has an additional sevenfold boost to expose the old audience effect.

| Start times in seconds | Layer |
| --- | --- |
| 0 and 2.75 | All triggered effects in the sample window |
| 5.5 and 8.25 | Grass contacts alone |
| 11 and 13.75 | Audience bursts alone, with intentional silence in the last segment |

The competition film at 54:05–54:14 has a quiet background as the horse lands, with commentary in front. Our game triggered fourteen short noise bursts after every ordinary stadium landing. Those have been removed. The continuous crowd bed, audience animation and finish reaction remain. The isolated audience layer excludes the steady crowd bed.

The hoof-only recording also exposed a second tick. The grass fibre samples came in late behind the shoe, especially on hind steps. The rustle now starts within 1–5.25 ms with a 27 ms rise and a softer high end. The scuff on release is separate. Speed, placement, fore/hind variation, impact timing, recordings and landing load are unchanged. The grass change applies to the loaded bank. Sand, earth, water and the procedural fallback keep their previous samples. No new Suno downloads or generations were used.

## Measurements

Run tests/landing-sound.mjs against each Vite BASE with a different OUT file and --baseline for 0.10.81. It renders ticks 600–899 of the saved schooling round at 48 kHz mono. The six float32 segments are all effects, horse and ground, audience, hoof contacts, scuffs, and tack with breathing. They exclude the ambient bed, spatial reflections and output compressor. The test checks that the first two bus groups sum to the mix and that the new landing alone emits no applause.

The 11 grass contacts retained the same event ticks, levels, limbs and sample indices. In the isolated contact track, summed squared FFT magnitudes between 1.5 and 4.5 kHz fell by 7.9 dB. The band below 250 Hz changed by less than 0.1 dB. Combined dry RMS fell from 0.01317 to 0.01308. The two close impacts at ticks 716 and 723 remain audible. The reduced high end can sound too muffled on some speakers.

The separate live clip uses the last 10.9 seconds of the game output at 3× gain. It reached a clear round on software WebGL 2, with 31 display callback intervals around the ride and a longest gap of 1.70 seconds. Listen for the timing bell, the quieter landing, and applause at the finish. Compare more horses and surfaces in a room and on headphones. A browser capture alone cannot establish speaker balance.
