# Grandstands in motion · 0.10.44

[Trackside at Athens](../evidence/circuit/terrace-pass.mp4) and [the Rome comparison](../evidence/circuit/terrace-rome.jpg) show the earlier build above and the revised seats below. The Athens centre strip follows a Challenge effort over 19 frames spaced eight simulation ticks apart. These are silent software WebGL 2 captures of the game with the Cinematic horse and compact scenery, encoded for 15 fps playback. The host rendered them offline.

The wide pan in horse1.mp4 from 1:24:20 to 1:24:25.5 shows bright groups of shirts, hats and flags above blue seats as a bay turns towards the blue standards. At 00:46–48.5 in horse2.mp4 the grey turns into shadow against a pale crowd and a darker roof. Both inform contrast and spacing. Neither resolves individual facial features or gaze.

Daytime circuit stands have a higher booking rate, with fewer people in the exposed corner. A new six-sided profile places a cheek plane under the glasses, changes the shape of the shoulders and carries a distinct waist, sleeves and a darker collar. The same dye variation follows a person into the articulated rows. WebGL 2 turns heads toward the horse with different levels of attention and a small independent glance. The replay clock drives the movement. Photographers keep their eyes at the viewfinder. Flag grips remain fixed.

## Verification

With Vite on port 5330, run node tests/attention.mjs. Eight seated models in a fixed view produced 7,670 changed pixels with the horse crossing the arena and 6,995 over an idle interval at both detail settings. The lower 135 rows stayed identical during the turn. Reversing the clock and rider position restored every pixel. The test counts changes without assessing realism.

Run tests/tier-range.ts with tsx for range selection. Eight compact upper spectators use 1,294 triangles nearby and 354 at distance, while the front group uses 1,390 and 378. Each vertex carries four extra bytes for head motion. Set STAND=1 or FIELD=1 and an OUT directory for node tests/flight-ride.mjs to regenerate the pass or the stills.

The static models remain angular near the lens. Repetition is visible in caps and upright poses. The change raises the cost of crowd rendering, especially in dense bays seen obliquely. Check GPU frame times, seat changes at detail boundaries and independent group reactions. Native WebGPU keeps the geometry and colour updates but lacks the distant head shader.
