# The first stride after landing

At about 1h44m05s in the long competition recording the horse lands from the round medal fence and turns. Watch how the tail falls behind the change of direction. In the shorter clip, 58.6–63.5 s gives a similar read from behind over a fence and into a left bend. Both recordings stay private.

## Watch the lead change

The earlier build is on the left throughout. The right side shows 0.10.363. Start with [the two consecutive frames in Follow](../evidence/circuit/flying-change-363/turn.jpg). In the earlier ride a lock flicks sideways and back past the hind leg. The new tail keeps its direction across that beat.

[Slow motion](../evidence/circuit/flying-change-363/change.mp4) covers ticks 663–670 at 8 frames per second, one fifteenth of normal speed. A second camera follows the horse with the scenery hidden for a clear outline. Compare the last frame on the old lead and the first on the new lead under [daylight](../evidence/circuit/flying-change-363/lead.jpg) and [floodlights](../evidence/circuit/flying-change-363/night.jpg). The [full night view](../evidence/circuit/flying-change-363/corner.jpg) shows what can be seen at riding distance.

The Athens Challenge contact occurs at tick 630. The request at 638 takes effect at 666. At a normal grounded canter wrap the display now keeps the previous lead up to the beat, then eases the sideways contribution to the tail over 18.5% of a cycle. Resets and jumps keep their own timing. The simulation, rider aids and replay data are unchanged.

| Largest displacement of a lock over ticks 665–666 | Earlier | Now |
| --- | ---: | ---: |
| Thalia, lighter model | 370 mm | 74 mm |
| Selene, detailed model | 408 mm | 64 mm |

The CPU test checks 77 poses per horse, including fractional frames. Across those poses the locks cleared the 79 mm hock test spheres by at least 6.5 mm on Thalia and 12.2 mm on Selene. This narrow check cannot certify clearance against every moving surface.

## Clothing, coat and stands

Look at the shoulder seams as the rider folds and the warmer highlight beside the tail on Thalia. The rolled jacket seams move with the cloth. Small groups in the regular seats now turn and dress differently, with the flag areas left free. The [Athens bank](../evidence/circuit/flying-change-363/beds.jpg) shows the trailing plants and redistributed shrubs. The crease between the banks and the contact beneath the smaller plants still need work.

## Listen to the rhythm

[Grass comparison](../evidence/circuit/flying-change-363/grass.mp3) plays the earlier 12.5 s, a 0.4 s pause and the same contacts with the revised choice of recordings. This mono comparison includes strikes, scuffs, crowd and hillside ambience. It omits the tack, breathing and stereo room. The same 16 grass recordings still supply all 68 contacts. Repeats within 750 ms fell from 13 to zero in this passage. The minimum gap grew from 150 to 942 ms. The difference is subtle under the crowd. Sand rendered identically in this test. See [measurement details](../evidence/circuit/flying-change-363/takes.json).

## Reproduce the comparison

Run the Vite server, set BASE to its root URL with a trailing slash and point OUT to an empty directory. Run `node tests/flying-change.mjs` for daylight and `GPU=1 SHORT=1 node tests/flying-change.mjs` for floodlights with a different output directory. The captures use Thalia on grass at 800 × 450 in software Chromium. Use `npx tsx tests/tail-challenge.ts` for the two-horse geometry check.

The 38 day and 11 night records agreed on simulation state, contact, change tick, draw count and triangle count on each matching frame. They use WebGL by day and WebGPU at night. The results establish reproducibility for these views. Frame rate on a physical GPU remains unmeasured.
