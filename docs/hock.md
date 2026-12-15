# Hind clearance over the rails · 0.10.43

[Watch the same effort with both simulations](../evidence/circuit/hock.mp4). Follow the dark leg between the tail and the white sock. Revision 15 is above and 16 below. The Trackside replay spans Athens Challenge ticks 744–856 at four-tick intervals, shown at 30 fps. These are silent centre crops of software WebGL 2 gameplay with the Cinematic horse and compact scenery. This machine rendered frames offline.

## Motion

The bay in horse1.mp4 at 1:19:58.5–1:20:00.5 carries the hind pair behind the quarters while the forelegs open, then swings the hind legs under the body in recovery. The standards obscure part of the takeoff. The pursuit view in horse2.mp4 around 00:46–49 also shows the importance of reading the legs separately from the tail. Neither sequence establishes joint angles or exact distances.

At the apex, the old shoe target could pull the hock into the rump. Preserving both endpoints and changing only the distribution of the bend forced extreme flexion elsewhere in the chain. Revision 16 changes the actual horizontal path of each shoe, easing it back by up to 356 mm and reducing the toe rotation by up to 0.18 radians. The same targets drive inverse kinematics and rail decisions. Vertical lift, lead, rider control and judging thresholds are unchanged. The extension fades with a poor approach and ends before landing. Water, field efforts and old replays retain their prior path.

The first experiment extended every rail effort. It cost 12 of 30 guided rounds their clear result and changed 17 of 111 schooling decisions. The shipped curve returns earlier and tapers with the existing takeoff quality calculation. A skilled rider can still brush or lower a rail. Results may differ on other inputs.

## Checks

* tests/hock.ts compares 30 guided Challenge rides in ten venues with identical commands. It checks both hind shoes crossing the final plane once per effort, including the back rail. In 526,095 ticks and 648 jumps, the only exposed state changes were airborne hind shoe X and rotation on 39,019 ticks. There were 18 light touches compared with 14 before, and all 30 rounds stayed clear. Of 111 timings at the schooling oxer, exactly seven incurred penalties in each version and the penalty outcomes agreed individually.
* tests/roundtrip.ts includes six reference digests from the archived revision 15 WebAssembly binary. The extension lesson compares revision 16 against 14. With Vite on port 5330, node tests/extension-shoes.mjs found identical revision 15 and 16 takeoff samples and ten reverse seeks each. The maximum support height error was 0.148 mm. tests/extension-game.mjs exercised the production offline installation, approach and landing bookmarks, reverse seek and narrow Footwork layout.
* Run node tests/hock-motion.mjs with Vite on port 5330. This covers both hind legs between 26% and 94% of flight, with one horse and surface per venue and alternating detail. Each revision supplied 32,274 leg samples. Hip to hock spans below 330 mm fell from 9,313 to 194. Hocks at or above hip height fell from 5,063 to 139. Minimum span rose from 207 to 285 mm and minimum included stifle angle rose from 22.7° to 32.6°. These are diagnostics for this model. A short span alone does not prove a collision. The toe matched its simulation target throughout the sample and segment length errors were below one micrometre.
* Peak local hock displacement stayed at 56.07 mm per tick. The largest second difference increased from 8.43 to 10.41 mm. Check the transition back to the landing trajectory, the crease at the stifle and the tail crossing the rear legs. Large changes in direction at takeoff also need review outside this sample window.

Set HOCK=1 and an OUT folder when running node tests/flight-ride.mjs to regenerate both film sequences. A WebGPU startup attempt lost the device and ran the WebGL 2 fallback. Hardware performance and visual acceptance are still open.
