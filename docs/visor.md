# Under the visor · 0.9.55

Open **Replays → Elena · Under the visor**. The replay opens paused at tick 803. Use the camera button to move between the rider and the Trackside view without losing the tick. The arrow keys step through one simulation tick at a time. Under Moments, choose Blink, Fold or Contact. Drag to orbit. Play starts at quarter speed.

## What changed

The face has a narrower chin and a more defined lower cheek. The nose wings, nostril recesses, philtrum and lips flow into the same surface. There is more shade inside the eye sockets and under the helmet, a different tint at the cheeks and nose, and fine grain in the WebGL 2 shader. The grain uses local coordinates and fades at riding distance. Each ear has an outer rim, a recessed bowl and a smaller inner fold. Flat helmet straps join at the buckle and pass under the chin.

Both eyelids move over a curved iris. The pupils shift together with the bend, and the eye aperture shortens during the jump. At the middle of each eye the open distance is 8.98 mm at rest, 7.86 mm at full effort and 0.38 mm at the darkest part of the blink. These are constructed values. The closed pose retains a thin dark lash line. There are no measurements of an individual rider in the source footage.

The unit check follows a blink over 61 poses on each of three riders at two levels of detail. It checks finite buffers, lid ordering, changes in gaze and exact restoration of the original position, colour and normal arrays on rewind. The review compares matching game scenes in the browser. In the second and third rider studies the same pose and camera are used to isolate the head model. The preset test verifies that a ride can resume after a graphics change.

The helmet, loose hair, facial expression, skin response and collar still need work. The eye reflection is painted into the moving iris patch. There is no independent facial muscle solver. The fixture studies do not establish rider identity or photorealism.

## Software rendering

Cinematic retains the 100-joint horse and detailed rider. During rides and replays, software WebGL uses the simpler venue, a smaller shadow map, a single-sample render with edge filtering and a canvas up to 680 pixels wide. Hardware rendering keeps the original Cinematic scenery and resolution. The three-second pause for a display interruption still applies. Use Performance for live riding on this cloud machine. The earlier [horse study](rig.md) measured the old scenery path.

## Reproduce

Start the development server with npm run dev -- --port 5330. In another terminal run the following.

    npx --no-install tsx tests/visor.ts
    node tests/face-views.mjs
    node tests/visor-film.mjs

The close-up film records ticks 746–919 of the Balanced practice approach with the real replay lens at 800 × 450. The browser draws each frame before encoding at 30 fps. This gives quarter speed from the 120 Hz state and carries no audio. Use the separate live round to judge actual pacing and sound. The archived reference captures use 0.9.54 with the same camera harness and LABEL=prior.

For the staged distribution use the server in [release notes](release.md).

    BASE=http://127.0.0.1:4390/game/ node tests/visor-game.mjs
    BASE=http://127.0.0.1:4390/game/ node tests/rig-game.mjs
