# Between launch samples

This experiment follows the packaged 0.9.50 study. It is separate from the playable build. The 120 Hz study measures whole poses. Rendering the same instant as the end of the approach and as the beginning of the takeoff interval revealed a second problem. The display adopted the first flight pose too early.

The [trial patch](transition950.patch) advances the flight fraction and the wrapped stride phase together while carrying the previous preparation value through the interval. It blends the new shoulder and glove offsets over that step. The largest gap at the right elbow went from 18.57 mm to under 0.01 mm. Motion now occurs throughout the interval, so the maximum distance covered within a quarter tick can be larger. The experiment checked 30 stadium and 70 field efforts on the full model with one horse. It preserved all sampled whole ticks. The [results](transition950.txt) cover the right arm and bit. Check the opposite arm, other detail level, late aids, start of flight on a slope, support continuity, seeks and the visible result before including this in a release.

Run Vite on localhost port 5330 for 0.9.50. Apply the patch in a separate 0.9.50 source tree with git apply, then run Vite on 127.0.0.1 port 5370 there. Run the following commands in the Git checkout with dependencies installed.

    BASE=http://localhost:5330/ VERSION=blend950 node evidence/checks/transition950.mjs
    BASE=http://127.0.0.1:5370/ VERSION=blendtrial node evidence/checks/transition950.mjs
    python evidence/checks/transition950.py
