# Balancing the upper body · 0.10.124

[Watch the flying change from Follow](../evidence/circuit/steady.mp4). The horse moves from the right to the left lead a quarter second into the shot. The rider lets the belt follow the saddle and absorbs part of its lateral travel through the back. The movement is subtle at riding distance. This two-second software capture uses the Cinematic horse, simplified scenery and 48 frames from the live simulation rendered at five-tick intervals. Playback at 24 fps reproduces the ride clock. It cannot establish hardware performance.

The previous rider correction accounted for the hip movement within the saddle. It omitted the travel of the entire rib cage. The torso now responds to both, estimated at the height of the seat. Banking into a turn still uses the original turn angle.

Run tests/hips.mjs against Vite with BASE. Over ticks 394 to 467, side travel at the shoulder reference dropped from 18.87 to 8.46 mm and at the helmet from 17.04 to 1.57 mm. Hip excursion in the saddle remained 9 mm. All 1,144 poses passed both detail settings, the existing movement bounds and the lead reversal. The check for hand, poll and bit positions now reflects the lateral coordinate and compares opposite hands across the two leads. The previous assertion required identical lateral positions after the lead change even though the horse now rolls with each lead.

The independent tests/gallop.mjs also passed over 72 cross-country strides. Inspect tests/steady.mjs with OUT pointing to an empty frame folder. The upper body can still look stiff. Check travel on tight turns and on landing before judging the final animation. The Follow camera also shows repeated crowd patterns and uneven turf detail.
