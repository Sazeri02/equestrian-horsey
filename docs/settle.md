# Turning after landing · 0.9.42

In the workspace review open **Turning after landing**. Choose **Rider** and **Before turn**, then step forward once. At tick 5752 on the floodlit course the rider’s head previously moved 15.95 mm to the right in one tick. With the same turn request it now moves 1.91 mm. The difference is small in the full frame. Watch the white number and helmet above the dark quarters.

The rear view of the grey and the side view of the bay in the [moving reference ledger](reference-ledger.md) informed the movement. All distances and velocities below refer to this game.

## What moves

The body leans into a new curve over several ticks. Two stages each close 38% of the remaining turn-rate difference at 120 Hz. The response has a mean delay of about 27 ms. Heading, collision, scoring and hoof anchors still use the direct response. Both stages and the previous output travel with the two-second replay checkpoint, including when the player scrubs backward. The largest observed difference between visual and actual turn rates was 0.287 radians/s at 0.625 m/s after a field stop. At canter speed or faster it was 0.141 radians/s.

The horse now pitches over the forehand according to the pole tuck derived from flight and clearance. This removes a dependence on hind hoof spacing, which also changes with steering. Knees allow up to 5.2 mm of extra travel across the two samples at the end of flight, split by the remaining fraction of a tick. The hand targets follow the same adjustment. The changes are visual and preserve simulation revision 15.

## Measurements

Each row reports the largest change in velocity between adjacent 120 Hz steps in m/s, relative to the travelling horse. The shared centre tick ranges from 20 ticks before the recorded end of flight to 36 after it. The stadium includes 30 jumps and the field 70, including repeated lines. The table uses the full model. Both detail levels are recorded.

| Motion | Stadium 0.9.41 | Stadium 0.9.42 | Field 0.9.41 | Field 0.9.42 |
|---|---:|---:|---:|---:|
| Head, all axes | 2.027 | 0.984 | 2.063 | 1.158 |
| Head, lateral | 2.019 | 0.291 | 1.217 | 0.289 |
| Head, vertical | 1.598 | 0.583 | 1.912 | 0.946 |
| Seat, all axes | 2.321 | 0.996 | 2.108 | 1.721 |
| Near hand, all axes | 1.958 | 1.110 | 1.415 | 1.415 |

The peak vertical change of the head at the water entry at tick 24877 dropped from 1.912 to 0.689 m/s. Field hand motion still has a sharp vertical change. The largest stadium rein midpoint change rose from 9.816 to 9.869 mm. Over the full 120 poses per jump, maximum visible rein length change held at 12.683 mm in the stadium and 13.112 mm on the field. The fastest movements still require review.

The two runs matched the hashes of the simulation and four shoe matrices for all 24,000 poses per build, with 800 out-of-order seeks each. The separate test of turn history covered 178,452 ticks and 3,134 reverse seeks with fractional checks. The clearance test found zero centreline intersections in 78,156 samples from 1,002 poses. This check can miss a ribbon edge or a buckle.

The comparison shows 120 consecutive browser renders per version from 5660 through 5779 at 24 fps, one fifth speed. The camera follows from 4.7 m with a 40° field of view. Both versions use WebGL 2 Compact, 680 × 384. First and second fore contacts occur at 5720 and 5727. The [live timing](release.md) is from a separate continuous schooling round.

## Repeat

Use Node 24, Chromium and FFmpeg. After npm ci in each checkout serve commit 852ad97 with npm run dev -- --port 5361 --strictPort and the updated source on port 5330. From the updated checkout run the following commands. The output goes in the sibling review folder.

    npx --no-install tsx tests/settle.ts
    BASE=http://localhost:5361/ VERSION=bank941 node tests/settle.mjs
    BASE=http://localhost:5330/ VERSION=flex942 node tests/settle.mjs
    node tests/settle-check.mjs
    BASE=http://localhost:5330/ node tests/settle-fit.mjs
    BEFORE=http://localhost:5361/ BASE=http://localhost:5330/ node tests/settle-film.mjs

For the small comparison ZIP, serve its extracted balance-study folder on port 8008 and run the viewer test.

    PAGE=http://127.0.0.1:8008/#settleRide node tests/settle-page.mjs
