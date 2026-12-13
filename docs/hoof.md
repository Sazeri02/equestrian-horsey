# Hoofbeats and the rider · 0.9.53

Open **Hoofbeats and the rider** on the review page. Pick a gait, press Play and switch versions during playback. Listen to the short sound after each foot plants, then play the full round below to hear the level against the arena. The six-second comparisons repeat. The game triggers individual sounds only when the simulation records contact.

## What changed

The previous dry footfalls stacked two pitched tones, a sharp attack and a second ringing hit. Each new contact compresses a broad band of low frequencies, rolls onto the sole and disturbs short clusters of grit or turf. The heel and toe share one sound event. Grass, sand and packed earth each have 16 repeatable variations, with different playback rates for front and hind feet. The release scuff is quieter, as are the buckle and leather. Water, wood and rail sounds keep their existing synthesis. The four [Suno edits](sound.md) are unchanged. No new generation or downloads were needed.

## Browser measurements

The samples use the game's Web Audio striker in a stereo OfflineAudioContext at 24 kHz. Each pair uses the same simulated foot contacts, scuffs and tack timing in a straight clear lane. The first 140 ticks are omitted from playback. The percentages show the fraction of total mono spectral energy above 2.4 kHz, measured over the entire six seconds. This is a check on high-frequency content, not a realism score.

| Gait | Surface | Speed | Contacts in 860 ticks | 0.9.52 | 0.9.53 |
| --- | --- | ---: | ---: | ---: | ---: |
| Walk | Grass | 1.5 m/s | 27 | 13.28% | 1.13% |
| Trot | Sand | 3.3 m/s | 38 | 18.17% | 1.17% |
| Canter | Grass | 6.0 m/s | 44 | 11.42% | 1.25% |
| Gallop | Earth | 9.5 m/s | 46 | 20.65% | 1.96% |

The full sound bank contains 90 distinct mono buffers, about 2.01 MB if every buffer is used. Five recorded rides checked 5,740 footfalls against support flags including 16 water contacts. The live round captures the complete browser mix with the game’s own scheduling and the software renderer’s stalls. Speaker response, listening fatigue and the impression of weight still need human judgement on playback hardware.

## Face

The rider’s cheek, nose, lips and chin are part of one surface. The lip line uses geometry and pigmentation. The eyes use scene lighting and a curved patch that closes over the iris. Eyebrows taper toward the temples. The camera study uses unretouched game draws from the same fixed positions in the arena. The full face view added 12,952 triangles across the rendered scene with the same 106 draw calls. The ears, facial expression and the fit of the helmet straps still look simplified. The horse body remains at 21 joints, 40,002 vertices and 80,000 triangles in this build. The larger rig and deformation checks are still in progress.

## Reproduce

Use the same temporary folder for both versions. For the first run copy tests/gaits.ts and the updated tests/mix.mjs into the 0.9.52 source tree, leaving its web modules unchanged. Serve each version in turn with Vite on localhost port 5330. The workspace run captured the earlier sound immediately before editing the modules. The current source and the archived 0.9.52 source are also available separately.

    MIX=../hoof953/old npx --no-install tsx tests/gaits.ts
    MIX=../hoof953/old BASE=http://localhost:5330/ node tests/mix.mjs --gaits
    BASE=http://localhost:5330/ VERSION=old953 node tests/athlete.mjs

Run these from the current source after switching the server to 0.9.53.

    MIX=../hoof953/new npx --no-install tsx tests/gaits.ts
    MIX=../hoof953/new BASE=http://localhost:5330/ node tests/mix.mjs --gaits
    python tests/gait-check.py ../hoof953
    MIX=../hoof953/traces npx --no-install tsx tests/impacts.ts
    MIX=../hoof953/traces BASE=http://localhost:5330/ node tests/mix.mjs
    BASE=http://localhost:5330/ VERSION=final953 node tests/athlete.mjs
    BASE=http://127.0.0.1:4382/game/ node tests/mix-live.mjs
    node tests/hoof-page.mjs

See [release notes](release.md) for the stage, live recording, browser and build commands. The review ZIP includes the pairs in screens/hoof953, the full round under motion and logs under reports.
