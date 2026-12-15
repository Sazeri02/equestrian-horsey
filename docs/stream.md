# Free movement below the dock

[Watch a matched comparison](../evidence/circuit/stream.mp4) with the earlier tail at left. A diagnostic side lens follows the hindquarters at Athens Challenge fence 7, with the ground and stands hidden. The crop clips the highest flick. See the [full Trackside frames](../evidence/circuit/stream.jpg) for descent, landing and recovery on WebGL 2 above and WebGPU below. The comparison runs through 49 samples at 20 fps, six simulation ticks apart. Both renderers used SwiftShader. This does not measure live performance.

The long competition video around 1h24m01.5s–1h24m05s shows the tail opening into a wider, uneven fan behind the horse as it moves away. In the game the hair stayed unusually narrow. The variable for the current strand section was hiding the jump weight. That pulled the hair toward the midline during ordinary canter strides as well as jumps.

Apply that constraint only to the jump, fade it out at the anchored roots, and let air lift the middle of the locks in loose groups. The upper hair follows the rump. The first attempt shifted some of the anchors and was discarded. The ends are still quite pointed and in profile a trailing hoof can disappear behind the hair.

## Motion checks

* `npx tsx tests/silk.ts` checks six coats, two detail settings, root attachment and reverse seeks. At 8 m/s in the controlled sweep, the middle 80 percent of the locks at 55 percent length span 136–163 mm in the profile plane, formerly 64–87 mm. The local lateral sweep of the central lock increased from 20–25 mm to 87–96 mm.
* With BASE pointing at the development server, `node tests/hair.mjs --check` measured a minimum cross-section of 129.79 mm across 2,012 poses. `node tests/tail-room.mjs` sampled 526 frames on each of three settings. No tested vertices entered the hoof interiors. Minimum distance outside the leg envelopes was 12 mm. These are approximate collision volumes.
* `node tests/landing-tail.mjs` passed 25,970 sampled frames across 216 jumps on ten Challenge routes. The highest end peaked 92–125 ms after contact. Maximum travel of any end in one tick was 111.84 mm. Check the fastest flyaways in slow motion.
* The historical `node tests/landings.mjs --check` **still fails**. In its 100-landing sample, 48 exceed its cap of 75 mm below the dock and eight peak exactly at tick 12, outside its open timing interval. Maximum height is 344 mm above the dock. The moving broadcast at 1h20m12s–1h20m14s shows a high flick. Keep the old limits visible until different jumps and individual carriage have been reviewed. None of its 100 central tip displacements reached its 65 mm limit.
