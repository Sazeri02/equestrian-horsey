# Halt at X

In **Replays → Dressage · Halt at X**, pause with Space. Use **Moments** to select Gather reins, Hand over, Salute or Retake. Step either way with the arrow keys. Use C to see the same moment from a different camera. The half-speed replay waits at X after the salute so you can see both hands return.

## What the judge saw

The first version started the bow while the rider was waiting. Now the judge records a salute only after a valid hold and a request. The opening halt in this schooling example reaches the request at tick 1,710. An early request or a skipped movement cannot start the gesture. Three seconds of stable halt are required. The rider transfers both right reins, releases the fingers of the right hand, lowers the arm, inclines the head and returns to contact. The full bow lasts from 77 to 114 ticks after the request. Contact resumes by tick 192. Each tick lasts 1/120 second.

The excerpt uses the first 1,710 input ticks of the full test and drops the departure aid on the next tick. It ends at tick 1,928. Thalia remains at zero speed during the entire gesture. The complete test still contains its original departure and all 12 original marks. A second salute ends that test at tick 16,469. The game records the result before showing a brief closing bow. View marks or Esc skips it. Reduced motion goes straight to the sheet. A replay stopped at the last mark holds the final pose without adding competition time.

## Following the reins

The new gloves have a rotating wrist, thumb and articulated fingers. Grip changes with rein contact, collection and the release over a fence. The index finger measurement in the study changes from 39.3 mm curled to 79.8 mm extended. The two wrists come together as the reins change hands. During transfer the largest distance from the measured grip to the nearer palm was 34.37 mm. The largest wrist step was 34.89 mm in one tick. The gloves still look segmented close up, and the coat cuts through the upper thigh in some poses.

The first transfer pulled the right reins through the neck. The revised curve passes outside the neck while the hand gathers them. The first probe found 1,310 of 7,176 sampled dressage points inside the upper body, up to 63.12 mm deep. The same moving test after the correction found zero. The final stationary excerpt also registered zero. The final check sampled 17,316 centre points over 176 poses across schooling, back-rail contact, dressage, water and the night round, split across both mesh densities. It does not measure the full width of the leather or check every possible input. See reports/strap96a.log, strap96b.log and strap96.log in that order. For reach and finger measurements see review/hand-096.json.

## Knees over the first vertical

In the review archive, open review/fold.html at tick 665. Switch between 0.9.5 and Trial. Trial uses the same two horse files as this release and the older rider. Use review/studio.html for the current pair. Both pages work independently of the game.

The older skin pinched at the back of the knee. The offline fit in tools/fold/fit.py uses 90 reference poses from tools/fold/poses.json and limits weight changes to 0.04. The fit adjusts the distribution of influence across the carpus in the two exported models. No new runtime solver, joints or vertices are needed. The review includes the fitting poses among 1,670 sampled poses. This is partly an in-sample test.

| Area check | Full before | Full now | Compact before | Compact now |
| --- | ---: | ---: | ---: | ---: |
| Face occurrences below 20% of rest area across all passages | 31 | 0 | 138 | 0 |
| First vertical, mean share outside 50–150% of rest area | 0.500% | 0.161% | 0.897% | 0.478% |
| Night final, worst share outside that range | 11.482% | 11.407% | 13.405% | 10.786% |

A triangle may count once per sampled tick. The test checks 2,700 Full and 649 Compact faces per pose. All 6,680 shoe matrices match the earlier run. See review/foreleg/surface-prior.json, surface-096.json and reports/foreleg96.log. A tight crease remains in deep flexion. Area alone cannot establish anatomical shape or rule out intersections.

## From the stands

The front rows have seated figures with moving heads and arms, programmes and cameras. The tiers have seat backs, stairs and rails under a new canopy frame. Full detail switches up to four rows by bay within 23 m. Compact switches three within 12.8 m. The test moves a target through 143 positions at each setting in all three arenas. The population is constant through each pass, with 2,480 in schooling, 619 in dressage and 3,531 at the evening final. Reseeking reproduces the same poses. These populations and the architecture are fictional. Eight figure designs repeat. Higher rows remain simple, with visible changes in detail at the transition.

In review/compare.html, the first nine pairs use the same camera and input in both builds. The next six isolate the stands with the horse hidden. The 48 frames in motion/salute.mp4 sample every fifth tick at 24 fps. The continuous jump recording in motion/live.mp4 preserves actual delays on the software renderer.
