# Following the neck over the first vertical

Open **Replays → Rider · First vertical**. The replay pauses at Fold. Switch between **Earlier** and **Current** and watch the blue jacket, the space between the helmet and mane, and the gloves. Step back to the last canter stride, then forward over the crest. The side view shows the angle of the torso. Follow shows how the rider looks from behind.

The [reference ledger](reference-ledger.md) describes the moving sequences. The red rider closes quickly as the shoulders rise. The view from behind the grey horse shows the rider lifting and then leaning forward between the standards. These are visual cues. The numbers below come from the game.

| Balanced replay | Earlier lean from vertical | Current lean from vertical |
|---|---:|---:|
| Fold, tick 796 | 39.5° | 51.7° |
| Rise, tick 810 | 55.5° | 64.3° |
| Crest, tick 828 | 65.0° | 65.0° |

### What changed

The upper body closes earlier. The gloves move lower and forward, the arms bend to meet the gloves and the reins finish at the hands. The head draws back slightly to keep the chin clear. The simulated trajectory and scoring stay the same.

A test of the Deep ride exposed an abrupt change when the rider first asked at takeoff. The first attempt at this change moved the torso by 8.11° in one tick. The game now limits the change in preparation on the ground to 0.08 per simulation step, carries that position into flight and records it at each replay checkpoint. The largest sampled step in the first part of flight fell from 8.01° in 0.9.28 to 3.54° in the final test. This is still visible in slow motion.

### What the checks cover

Each build ran 105 Expert field jumps across three horses, an eight-effort schooling round and three teaching examples, including a refusal. Full and compact models produced 232 windows, 37,352 sampled poses, 74,704 hand checks and 928 checks after moving the playhead in both directions. At 15 ticks after departure all 115 full-detail jumps showed at least eight degrees more inclination. Both rein endpoints met their hands. Peak arm reach was 0.582 m rounded to the nearest millimetre. Model segment lengths held to within a micrometre. Hashes matched for simulation state, seat, shoes, hoof transforms and upper-body samples outside the changed phase. Earlier reproduced the old upper-body samples.

The separate clothing sweep found no sampled thigh penetration across 2,080 poses. It cannot rule out every collision with the neck, saddle or clothing. The Balanced demonstration predates the revision 13 field tests. Its hoof contact mask is zero at takeoff. Ground support in old stadium recordings is still an open issue. The rider and horse still need visual work.

### Inspect and reproduce

Open review/compare.html#riseRide from the extracted review. The video combines 384 game renders at 832 × 468, one per tick from 747 through 842 for each view and version. The 1664 × 936 composite plays at 30 fps for quarter speed. It uses the Balanced departure from candidate 1fd0b34c92287233. The later change to preparation on late cues leaves that departure unchanged. The separate stadium film uses the final build, live keyboard input and game audio. Its frame intervals include recording overhead.

Use the archived studies/source-0.9.28.zip and current source in separate folders. Install dependencies in both. Start each Vite server with npx vite --host localhost --port 5328 for the older build and port 5173 for the current build. Run these commands in the current folder with Chromium available. Allow writes to the parent folder for measurements and frames.

    OLD=http://localhost:5328/ BASE=http://localhost:5173/ node tests/rise.mjs
    OLD=http://localhost:5328/ BASE=http://localhost:5173/ node tests/rise-film.mjs

See review/rise929.json, reports/contact929.log and reports/hem929.log for the samples. The review preserves the failed bookmark check and the initial contact test. The fixed offline comparison is in reports/finalgame929.log.
