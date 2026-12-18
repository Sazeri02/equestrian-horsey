# Head carriage through a turn · 0.10.316

[WebGL 2 comparison](../evidence/circuit/corner-316/side.mp4) · [WebGPU comparison](../evidence/circuit/corner-316/gpu.mp4)

Watch the top of the head behind the ears as the near foreleg reaches. In horse1.mp4 at 5817–5820 s the grey comes around from the coin fence and carries the head high even when the stride comes down. At 5837–5841 s the horse turns from the white rails towards the last spread. In the rear view at 31–34 s in horse2.mp4, the ears come out to one side of the rider and the shoulders stay fairly level. These are visual cues. The numbers below come from the game.

The base of the neck now rises as the canter bend tightens. The nose follows with a smaller change of angle. The lift eases with speed and with the rider's own collection aid. It leaves straight strides alone and blends away during takeoff. The existing hand and rein controls follow the bit. Dressage and cross-country keep their earlier poses.

## Replay checks

* In Athens Challenge ticks 2028–2184 the grey's poll used to travel 43.0 mm vertically. Applying a common correction to all six mounts left Selene with only 8.8 mm. Scaling the correction with the horse's canter range restored travel to 25.6 mm. The poll is 25.5–45.9 mm higher than before, measured at matching ticks. The recorded ride variables match at every sample. The largest one-tick change in measured rein length rose from 0.35 to 0.42 mm. Check how the hands follow under stronger aids.
* Both films show the 205-joint Cinematic horse under floodlights. The left uses the .313 recording and the right is .316. The intervening releases changed shadows and sand. The 14 frames per side cover every twelfth tick, played at half speed. SwiftShader offline captures cannot establish the live frame rate.
* With BASE set to a local Vite server, run `CORNER=1 node tests/canter-contact.mjs` to check Selene's range and minimum height, attachments, elbow angles and four out-of-order seeks. The default window with MOUNT from 0 to 5 checks Aegean Lines. All six horses matched the ride data of .315 at each of 321 ticks. In the last 181 ticks, visible rein length varied by at most 18.46 mm and hand travel peaked at 14.58 mm per tick.
* TypeScript and tests/carriage.ts passed. The six-mount Schooling test in tests/carriage-motion.mjs covered 1,311 ticks and seven repeat seeks. It still requires identical hoof and saddle transforms. The old exact comparison of the common pivot in flight failed on both builds at 1.33 × 10⁻¹⁵ m. It now accepts less than 10⁻¹² m of deviation.
