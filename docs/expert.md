# Expert · The approach

**Training → Cross-country school → Western banks → Fence 20**. Choose Thalia and Expert. Start riding, tap C three times for Trackside and tap W four times to gallop. On this straight practice line, ask with Space about four seconds after the start line. The timing changes with pace and horse. Expert leaves the request to you.

In **review/compare.html#expertRide** choose **Side by side** and **Hind hooves**. Pause on **First hind**, **Both hinds** and **Takeoff**. Then try **Trackside** to see the whole pair and **Follow** to watch the shoulders rise above the timber. The movie uses the same manual inputs in two simulation revisions. The graph follows the lower hind hoof above local ground. The values below it show metres per stride and strides per second, rounded for display.

At tick 873 the old ride had all four feet in the air with the lower hind hoof 110.9 mm clear. With the same approach, the new ride has the right hind planted. At tick 858 the lower hind hoof is on the ground instead of 268.4 mm up. The new stride at that point is 5.41 m at 1.76 cycles per second. The old one is 4.94 m at 1.92 cycles per second. Both travel at 9.5 m/s.

### What changes when you ask for more pace

At a gallop in Expert cross-country, the horse estimates how far it travels while accelerating or braking to the requested pace. When there are three cycles or more to go, the estimate uses that forecast. Inside one cycle it uses present speed. Between those points the contribution changes smoothly. The horse considers a curved path to the next permitted number up to 48 m away, with a wider margin on the early part of the turn. The judge continues to use the actual intersection, offset, direction and request.

I raised the Expert field cadence limit from 3.2 to 7.5 percent. Keeping the smaller limit left too little room to recover after pace changes. Club and Guided retain their 9 percent field limit. The new target is 0.23 cycles after the outside hind lands. The rate limit for changing the correction remains 0.46 per second. Stadium riding, dressage and all prior saved rides keep their previous rules. Changing assistance changes automatic foot placement and does not guarantee a clear jump.

### Paired tests

The same inputs ran through revisions 9 and 10. The 720 rides with requests finished. The other 105 rides stopped at the first refusal after the rider withheld Space. Across 1,936,671 paired ticks, fence selection, distance, offset, request timer and status agreed. The two revisions produced identical non-hoof events and final time, penalty, refusal count, status and effort count on these trials.

| Expert approach | Efforts | Previously supported | Now supported | Now fully airborne at commitment |
| --- | ---: | ---: | ---: | ---: |
| Single fences at steady pace | 315 | 225 | 315 | 0 |
| Linked lines at steady pace | 396 | 298 | 394 | 1 |
| Single fences with pace changes | 210 | 149 | 210 | 0 |
| Linked lines with pace changes | 264 | 173 | 259 | 2 |
| Total | 1,185 | 845 | 1,178 | 3 |

Support means at least one hind foot is in contact on the commitment tick. Four of the remaining seven efforts had forefoot contact alone. Five misses were at fence 5 after the ditch. The two at fence 33 lost support relative to revision 9. These trials used all three horses. On linked lines the test supplied steering from the course line. On the pace-change trials the fixture changed its pace input by +0.32 or −0.32 when the current fence came within 21 m. The manual request threshold was 6.8 m. The same tests cannot establish performance on every human approach.

### A late change on the home stretch

In a separate sweep at fence 33 on the direct line, the second and third horses each had hind support with steady pace. Asking for more pace at 21 m resulted in suspension for the second horse and forefoot contact alone for the third. Asking at 26 m gave both hind support. The effect is not monotonic. At 14 m both had hind support again. The study uses a fixed steering line. It does not establish a universal distance for a rider to change pace.

### How to check

From the source directory, start the development server on port 5173 as documented in [release.md](release.md). In a second terminal run the following commands.

    node --import tsx tests/expert.ts --record
    node --import tsx tests/pace-change.ts
    node --import tsx tests/roundtrip.ts
    node tests/expert-shoes.mjs
    node tests/expert-film.mjs

The first test checks the 825 paired rides. The pace-change output columns give horse index, threshold in metres or null for no change, takeoff tick, then phase, contact mask and balance for each version. The mask bits are 1 for left hind, 2 for left fore, 4 for right hind and 8 for right fore. Reports are in reports/expert924.log, reports/probe924.log and reports/roundtrip924.log. A separate comparison used the original 0.9.23 WebAssembly module for the Expert line and matched the recorded state digest. See reports/expert-archive924.log. The earlier source is in studies/source-0.9.23.zip.

The browser checked both mesh densities on 105 neutral-pace Expert efforts. Per revision it tested 210 windows, 6,720 poses and 840 seeks. The largest discrepancy between loaded hind shoe centre and analytical ground was 0.34 mm in revision 10. The largest horizontal movement from the first loaded sample was 0.078 mm. These measurements cover only the sampled takeoff windows and exclude the shoe rim. The biggest glove movement per tick increased slightly from 49.48 to 49.56 mm. Peak foreleg attachment movement fell from 69.91 to 56.47 mm. See reports/shoes924.log and review/expert-shoes924.json.

The silent 96-frame comparison covers ticks 829–924 at quarter speed. The separate live recording uses real keyboard input with a request timed from the visible clock, so it can differ slightly from the paired comparison.
