# Sound at the course · 0.9.19

See [recorded hoof and breath sounds](field-audio.md) for 0.10.12 and [Masters rounds](masters.md) for the 205-joint horse. The measurements below describe the earlier build.

Once you make a selection the programme opens with a flute over piano and strings. Leave the menu and the phrase fades away. Ride through a turn close to a grandstand, listen for the crowd to build, then try the field and the dressage court. The field opens into insects and leaves, with a distant spectator group at each question. The dressage audience is subdued. The night session drops the afternoon insects. A finished round has a short round of applause. The official bell, feet, breathing, tack, water and timber still follow the game. Freestyle retains the original 96 BPM score for judging.

**Settings → Audio** has separate music and space controls. These recordings stay on their own buses. The space level controls the stands, hillside and applause. Ground and obstacles controls hoof and rail impacts. With music at zero the menu prelude and freestyle score are silent. A muted start is supported. The menu waits for a gesture.

## Selection and provenance

These are generated sound designs produced through the project owner's Suno account. The music uses full v6. Suno selects the model for Sounds. The resulting files are creative approximations. No audio was sampled from broadcasts, the uploaded reference footage or a commercial game.

| Selected take | Use | Edit | Stereo length |
| --- | --- | --- | ---: |
| [Before the Bell](https://suno.com/song/deee4349-24e3-4d75-ac30-de1114bdbfb3) | Menu | Kept the flute entry and soft closing chord. The other version has a looser solo and a less distinct return. | 58.72 s |
| [Hush in the tribune](https://suno.com/song/4216b751-d46c-4d52-8b93-2cd4797cb7a7) | Grandstand | Cut the conspicuous central cheer. Band limit the quieter ends and crossfade them. Rejected the other take because of audible hard-surface hoofbeats. | 6.15 s |
| [August hillside](https://suno.com/song/4cc20235-fc80-4ff8-a2c0-83781e766df1) | Outside the arena | Chose the sustained insect and leaf texture, removed the long level changes and overlapped the ends. | 10.77 s |
| [Clear round](https://suno.com/song/ab5c8908-8c3f-4ce4-b9d3-14935ae2409b) | Finish | Isolated the initial swell and faded before the louder cheer. The other take sounded more like a victory celebration. | 3.88 s |

The four chosen source MP3s are in audio-source/. These credits describe provenance and do not grant an independent licence to redistribute samples. The source files preserve Suno's export. Use the account's applicable terms when reusing the material.

## Rebuilding and testing

Production includes the four prepared stereo MP3s under sound/. No Suno connection, streaming, runtime generation service or key is required. Their total payload is 1,189,544 bytes. Four decoded stereo buffers at 32,000 Hz and 32 bits per channel occupy about 20.36 million bytes together, before browser overhead. The music plays from its previous position on returning to the programme. Location loops use simulation time when created, so a seek restores an appropriate offset. A late decode cannot itself start playback. A missing or unsupported track leaves the synthesis path available.

From the source folder, use Python 3, NumPy and SciPy from tools/requirements.txt and FFmpeg with libmp3lame. The checked build used FFmpeg 7.1.5. The optional edit recipe is separate from the standard build, so a normal installation need not re-encode lossy audio.

    python3 tools/sound.py
    npm run build
    bash tools/stage.sh ../check
    python3 -m http.server 4209 --bind 127.0.0.1 -d ../check

From another shell in the source folder with Chromium installed, run the following.

    BASE=http://127.0.0.1:4209/game/ node tests/programme.mjs
    BASE=http://127.0.0.1:4209/game/ node tests/mix-live.mjs

The first test inspects decoded stereo samples, timing and cancellation from actual menu, riding and replay actions, and retries the menu with all MP3s unavailable. The second checks calibration, cancellation of individual footfalls and controller output through a fixture. Browser measurements do not verify a physical speaker, vibration actuator or headphones. The short atmosphere loops can become recognizable during a long halt.
