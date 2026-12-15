# Sand under a trotting diagonal

[Listen to the matched rides](../evidence/circuit/sand-roll.mp3). The earlier trot starts at 0 s and the new one at 4.5 s. The earlier accelerating ride starts at 9 s and its replacement at 17.5 s. Both stereo mixes use the game’s Web Audio buffers, at the same fivefold gain for listening. The crowd, room return and master compressor are excluded.

On the isolated sand trot, the original contact swelled again after the weight went onto the foot. Replaying the two uploads helped distinguish hoof rhythm from the hard noise of a rail. In horse1.mp4 around 1h23m57s–1h24m06s the commentary, rail noise and outdoor ambience dominate. In horse2.mp4 around 54–62 s the low clustered impacts, breathing and separate loose material are much easier to hear. Neither provides an isolated recording of a horse trotting on sand. No audio was copied from either upload and no Suno credits were used.

The heel now loads a damped layer that decays over a different interval for each take. The grit follows the rolling toe more softly as the foot settles. The fore and hind contact triggers still coincide on diagonal pairs. An earlier prototype raised the level by 4 dB and made the scrape louder. It was discarded.

| Measure | Result |
|---|---:|
| Trot, change in RMS | +0.14 dB |
| Energy at 50–90 ms relative to the first 40 ms, earlier | −6.26 dB |
| Same window, revised | −11.63 dB |
| Eleven seconds accelerating on sand, change in RMS | −0.52 dB |

Render both revisions with a development server for each. Set BASE to that server and MIX to a separate output directory per revision. Use the same directory for both renders of each revision.

```sh
npx --no-install tsx tests/gaits.ts
node tests/mix.mjs --gaits
npx --no-install tsx tests/field-audio.ts
node tests/mix.mjs --surfaces
python3 tests/sand-roll.py ../old ../new
```

All six event logs matched. The test evaluates fourteen steady trot pairs. Walk and canter on grass, gallop on earth and the mixed grass ride stayed within one 16-bit PCM code. Listen again on speakers and headphones in a live ride. The steady trot still has a regular beat and its low end can mask the toe on small speakers. The browser’s late-frame scheduling under load remains a separate issue.
