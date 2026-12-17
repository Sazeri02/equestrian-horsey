# The first stride away · 0.10.262

[Matched side views](../evidence/circuit/balance-262/balance.mp4) · [Athens on grass](../evidence/circuit/balance-262/field.mp4) · [WebGPU on sand](../evidence/circuit/balance-262/sand.jpg)

Watch the blue jacket in horse1.mp4 at 5494.36–5496.6 seconds. The rider is still forward as the horse takes its first stride after the white and blue rails. The hips move under the shoulders over several beats. The closing line at 5501.5–5507 seconds shows the same rider on a much shorter interval. The grey in horse2.mp4, particularly the turn at 61.5–64.5 seconds, gives a rear view of a steadier seat.

The stadium rider now allows the shoulders to travel further over the hands as the hind legs push. Collection reduces this motion. The extended gallop already has a stronger forward seat, so it gets less additional movement. After the forefeet land, the rider retains some forward inclination through the first stride. The next jump request can shorten this recovery. Cross-country and dressage retain their earlier motion.

The first comparison shows the former seat on the left and the change on the right. The 205-joint bay is centred against a neutral background. Both views use Athens Challenge ticks 605–775, sampled every five ticks and played at half speed. The in-game Trackside sequence covers 606–744 at 20 fps, at simulation speed. The sand contact sheet follows the same combination from the three-quarter camera on the compact renderer.

## Checks

For a side view measure the angle from the hip to the midpoint of the shoulders, projected into the horse’s vertical plane. In the first recovery, ticks 630–720, the fastest opening changed from 1.27° to 0.62° per 120 Hz tick. In the second it changed from 1.28° to 0.63°. At tick 675 the rider still leans 29.5° forward, previously 20.7°. At tick 699 that decreases to 17.9°, previously 12.1°. Over ticks 315–1040 the two builds agreed exactly on hip, boot and horse head translation. The largest change in hand position was 0.31 mm. The elbow solve keeps the glove on the rein. These angles were chosen by eye. No real joint positions were extracted from the footage.

There is a trade-off. The rider moves more during open canter, with the largest single change in shoulder angle rising from 0.14° to 0.36° per tick over 315–479. Inspect this in rear and helmet views. The pelvis still follows the original path, so there is no extra clearance over the saddle.

A check of ten guided Challenge rides found 206 intervals between successive jumps, the shortest lasting 0.575 seconds on the ground. Ordinary combinations prepare the next effort automatically. For a separate stress test, tests/light-seat.ts removes automatic pairing from one test rail and exercises six request timings. Two start with no preparation. The rider can still see the previous landing time as the horse takes off. The largest change in the added inclination across that interval was 0.00333 radians. Rewinding cannot expose a future touchdown. The old airborne sentinel remains in place for the horse.

Run TypeScript, then run tests/light-seat.ts, back.ts, pursuit.ts, attention.ts, sight.ts, vent.ts and seat-panel.ts with tsx. With BASE set to the Vite URL including its final slash, run RICH=1 node tests/canter-contact.mjs and DENSE=1 CLEAR=1 node tests/hem.mjs. All passed. The hem test found no penetrations in 5,807,360 samples. The last full suite passed at 0.10.257.

Both guided rounds finished in Chromium at 720 × 405. During the timed window SwiftShader at 0.72 scale submitted 15 frames in 8.56 s on WebGL2 and 8 frames in 8.83 s on WebGPU. Live software speed is insufficient. Profile both on physical graphics hardware.
