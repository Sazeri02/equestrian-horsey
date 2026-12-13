# The landing stride · 0.9.57

Open **Replays → Elena · Under the visor**. At the first vertical, change **Moments** from Fold to Contact to Recovery. The brows settle and the lips tighten as the forefeet take weight. As Elena sits up, the brow lifts, the eyes open and the jaw relaxes. Play at quarter speed or use the arrows to move one simulation tick. Drag to orbit. Compare the same instant in Trackside.

## How the face moves

The three riders use two new facial shapes. The first pulls the brows in, raises the cheeks and compresses the lips. The second lets the jaw and lower lip fall, suggesting an exhale. The skin and its surface normals blend together. The helmet and chin-strap anchors stay on the skull. The mixture depends on simulation time, speed, jump effort and time to or since landing. There is no random trigger, so the same stride plays the same way in reverse.

The eyelids follow the socket, narrowing as the rider concentrates. The iris turns with the rider's focus. A view-dependent reflection in WebGL 2 uses an approximate spherical cornea and a fixed bright opening. The shader masks the reflection during blinks. The reflected opening is an artistic approximation and does not sample the actual stands. The experimental WebGPU path lacks this shader effect. A new tapered neck follows both the head and the upper spine, with the lower ring inside the turned collar.

## Checks

- The face surface has 36,960 triangles in Balanced and Cinematic, 10,296 in Performance. Across all three riders, both mesh resolutions and four expression samples the largest skin displacement was 3.23 mm. The smallest dot product of a posed triangle normal with its rest normal was 0.947. No sampled triangle reversed. The mouth remains a shaded seam on the moving surface.
- At rest the central lid opening measures 8.65 mm. At the blink minimum it measures 0.38 mm, with the reflection fully masked. The geometric gap is covered by the dark margin. The eye test checks ordered lid rows, finite positions and a repeatable return to rest. These values describe the model.
- The motion test checks 2,328 frames across Balanced and Performance, including both first-vertical lessons, a dressage sequence and cross-country. The two neck ring centers stayed within 0.001 mm of the intended skull and upper spine attachment points. The smallest neck triangle measured 15.25 mm². A reverse seek every 17 ticks reproduced the expression weights, face position and two sampled neck vertices exactly. These checks do not rule out local clipping at the collar, strap or hairline.
- At tick 875 in the balanced lesson the concentration weight was 0.947. At tick 910 it had fallen to 0.137 and the release weight reached 0.909. The change is intentionally small at riding distance. In 12 paired camera views the renderer issued two more draw calls per view. Full-round timing appears in the [release notes](release.md).
- The Cinematic shoe and rein checks on 1,883 poses still report a largest loaded shoe gap below 0.244 mm and zero hand-to-rein endpoint gap.

## Reproduce

Serve this source with `npm run dev -- --port 5330` and the previous release with `npm run dev -- --port 55357` from its own directory. Run these commands from the current source. The baseline uses commit 962d50c. The contact script is included in Git and in the study ZIP.

    mkdir -p ../look957
    BASE=http://localhost:55357/ LABEL=prior node tests/expression-views.mjs
    node tests/expression-views.mjs
    node tests/expression-film.mjs
    npx --no-install tsx tests/visor.ts
    npx --no-install tsx tests/expression.ts
    node tests/expression-motion.mjs
    node evidence/checks/contact955.mjs
    BASE=http://127.0.0.1:4396/game/ node tests/expression-game.mjs

The comparison uses the same 12 camera and rider combinations in the previous and current versions. The close inspection camera follows the face. The live game replay uses its own Close-up lens. The silent 800 × 450 film advances one tick per frame from 746 to 919 and plays back at 30 fps. The separate Guided recording runs in real time with the game mix.
