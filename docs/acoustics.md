# Footfalls and a falling pole · 0.9.9

Open review/compare.html#listen in the review archive. Select Pole down, Clear jump, Dressage sand or Water crossing. Each waveform covers six seconds. The buttons below it start playback just before the selected event. The two jumping excerpts cover the same ticks in the two schooling recordings. The sound study isolates the hoof, release, tack and obstacle layers. Its WAVs were scheduled in an offline Chromium audio context at the recorded simulation times. For live play with all layers and actual delays, watch motion/live99.mp4. The small pole film in motion/pole.mp4 uses the game scene with a separate inspection camera at 30 samples per simulation second. It is a replay study.

## What to hear

The left hind catches the back pole in the early request. The signed release state changes from zero to +1271. A dry strike and metallic release occur at tick 1271, 2.992 s into the sound clip. The first forefoot lands at 1286, followed by the other at 1293. The judge records the penalty at 1306. In the previous build this penalty triggered the sound of a fallen pole. In this build the grass impact occurs at 1321 and the smaller return at 1343, 3.408 and 3.592 s into the clip. The fixture resumes independently from four positions during the fall. No new score is created by the rebound.

The clear round also has the last hind strike at 1181 and the first forefoot at 1286, a gap of 875 ms. There is no added hoof sound for the general landing event. Simultaneous diagonals in the dressage excerpt remain simultaneous. In the field the first water strike in the clip occurs at tick 21407. The surface is selected at the support anchor using the same footprint as the water effects.

## Timing and motion

The input and support simulation still runs at 120 Hz. web/impacts.ts admits strikes only from the contact stream with the corresponding bit in the support mask. The release layer waits for that bit to clear. Force uses riding speed, fore or hind position and landing phase. Disturbance uses propulsion and steering, with no independent measurement of sliding or actual contact forces. The camera's last horizontal right vector and location set pan and distance attenuation. Direct sound stays at full volume within seven horizontal metres. Two views can therefore produce different mixes for the same event. The isolated study uses a horse-relative listener.

The clock uses a nominal 24 ms delay and a 96 ms maximum scheduling horizon for impacts. It never asks the simulation for a future footfall. For batches longer than the available horizon, the clock compresses the intervals while preserving order. Under severe display stalls this changes the audible rhythm. Audio hardware, operating-system output and Bluetooth latency are additional. Menu music, the freestyle arrangement and audience responses have separate longer envelopes. Pause, speed changes and seeks cancel active one-shots. The quiet wind bed continues. Ride effects play at normal speed. Slow or fast replay stays quiet.

The falling pole and its sound share the same height curve. From the actual initial height the centre drops to 55 mm, with acceleration 9.81 m/s² and one rebound at 21.5% of the incoming speed. A return below 0.79 m/s is silent. The shallow tilt and forward drift are authored. The supports, lower rails and flowers do not undergo rigid body collisions. The second contact is a visual and audio response only. The C++ scoring and replay formats are unchanged.

## Source and tests

All ten sound families are original procedural synthesis in web/voices.ts. Each family has six variants derived from deterministic noise, damped resonances and short transients. Consecutive selections within a family cannot repeat during continuous playback. The buffers occupy up to 1,268,376 bytes for mono 24 kHz float PCM before browser overhead. The bus mix adds four early reflections with lower send in the open field. The short video and the broadcast supplied by the player remain visual references. No broadcast audio or borrowed recording is included. These sounds are an interpretation. Authentic field recordings, detailed passage acoustics, physical-device listening and latency measurements are outstanding.

Five runs produced 5,740 strikes. The two school traces each had 278, the floodlit course 370, the dressage school 693 and cross-country 4,121 including 16 in water. The test compared every strike and limb to the WebAssembly support events. Schedules at two ticks per frame and an irregular one-to-three tick pattern matched the 24 ms target. Four-tick and severe-stall patterns were checked for order and maximum lead. The largest isolated stereo sample peak was 0.313 rounded up. The mono RMS was over 92% of stereo RMS for each of the four clips. The live test used a simulated controller and observed one 64 ms landing pulse. Physical feedback remains unverified.

## Reproduce

Run these commands from the source directory with the Vite development server running at localhost port 5173. Install FFmpeg for the film. MIX is a folder for generated evidence. OUT is the destination for the listening section and four WAV files. To build just the listening page, serve the OUT folder and visit listen.html. The packaged version is integrated into the review page.

    MIX=../mix npx --no-install tsx tests/impacts.ts
    node tests/mix.mjs
    node tests/pole-film.mjs --probe
    nice -n 10 node tests/pole-film.mjs
    node tools/studio/listen.mjs
    PAGE=http://localhost:4199/kit/#listen node tests/listen.mjs
    BASE=http://localhost:4199/game/ node tests/mix-live.mjs

See reports/impacts99.log, mix99.log, mix-live99.log, film99.log and listen99.log. The live test needs the production build served under the indicated base. The comparison page also works with a local static server. Inspect review/listen.json for the actual clip data and review/pole-film.json for frame ticks and rail heights.
