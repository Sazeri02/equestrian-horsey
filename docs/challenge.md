# Grand Prix Challenge · 0.10.13

[Watch the opening combinations in Athens and Monaco](../evidence/circuit/challenge.mp4) · [Study a single section on a phone](../evidence/circuit/sector.jpg)

Choose **Grand Prix → Monaco → Challenge → Review round**. The first treble has two 11 m gaps. The second opens from 9 m to 12 m. The last shortens from 10 m to 9 m. Switch between **Start**, **Middle** and **Finish** on the plan to follow the route through crossings.

![Monaco Challenge briefing with the full course on sand](../evidence/circuit/challenge.jpg)

Tap **W** three times for canter. On default Club controls, steer with **A/D** and press **Space** about 4–5.5 m before a single or the A element. Hold the line while the horse links B and C. Guided can steer and take off for you. Expert leaves the timing to you and hides the pace cues.

Hold **E** during green stretches and release on orange. Use **Extend** on touch or the right shoulder button on a standard controller. With latched aids, tap again to release. Orange starts about 13 m before the end of a usable straight, with a separate buffer at fences. The colours are advice. You can make time on a different line.

## Ten rounds, 216 efforts

All six horses compete under the same official time allowance for each round. One penalty is added per started four seconds over the allowance. A clear round offers the venue’s jump-off. Gold is an extra challenge for a clear ride within the target for your horse’s build. The venue selector keeps each horse’s best clear and gold count across both surfaces and all riding assists in local storage.

All times are seconds. Distances follow the intended line through the existing 90 × 120 m arena. The courses are original game designs. Masters, Classic, Jump-off and the seven shared courses remain available.

| Venue | Challenge | Metres | Efforts | Allowed | Balanced gold | Long stride gold | Agile gold |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Athens | Attica Marathon | 944 | 21 | 166 | 153 | 144 | 163 |
| Aachen | Kaiserpark Run | 953 | 21 | 167 | 155 | 145 | 164 |
| Calgary | Foothills Cup | 868 | 21 | 152 | 141 | 132 | 150 |
| Dublin | Liffey Chase | 949 | 23 | 166 | 155 | 145 | 165 |
| Rome | Seven Hills | 858 | 23 | 151 | 141 | 132 | 149 |
| Paris | Seine Crossing | 848 | 22 | 149 | 139 | 130 | 148 |
| Monaco | Harbour Circuit | 891 | 21 | 156 | 146 | 137 | 155 |
| Doha | Falcon Trophy | 879 | 21 | 154 | 144 | 135 | 153 |
| Geneva | Lac Léman | 930 | 22 | 163 | 152 | 143 | 162 |
| London | Hyde Park Chase | 831 | 21 | 146 | 136 | 128 | 144 |

## Checks and limitations

- `tests/challenge.ts` checks arena bounds, fence order, combination spacing, clearance from other passes and replay state. All 120 Guided rides with timed extensions cleared inside gold. This covers all mounts, both surfaces and ten venues.
- Club and Expert trials supply repeatable steering and request jumps at 4.7 m. The fixture delays extension and release by 300 ms for Club and 150 ms for Expert. It uses the same prescribed route for both. All 60 cleared within target. Across the 30 venue and build pairs, steady canter alone missed gold, constant extension caused a fault or stop, and omitting the opening request caused a refusal.
- A second Club check delays both the jump and pace inputs by 100, 200, 300 and 350 ms after the simulated prompt. It excludes airborne prompts. All 120 rides cleared inside gold, with 411 explicit jump requests per delay across the 30 course and build pairs.
- Early trials showed sensitivity at entries immediately off a bend. The first rail of combinations within 12 m of a bend exit now sits at 1.26 m. Doha gives two more metres to straighten for the final line. Shortening a corner, asking early or missing a release can still cost a rail.
- `tests/circuit-ui.mjs` covers the packaged selector, all four plan views, mobile layout, riding, retirement and replay after reload. `tests/tour-ui.mjs` exercises real-time Guided riding by sending E in response to the displayed cues. In the packaged WebGL run the test rider responded to eight extension cues. [Aachen finished in 2:31.58 with 21 efforts and no faults](../evidence/circuit/kaiserpark.jpg). `tests/challenge-progress.mjs` also restores synthetic best times in a fresh browser profile to check thresholds and separation by mount. Simulation checks cannot measure human reaction, fatigue or enjoyment.
- The five-second video uses two saved simulations rendered at 24 fps with software WebGL. The sound comes from their contact events with crowd and bell omitted. Set `CHALLENGE=1` for both `tests/tour-film.mjs` and `tests/masters-mix.ts`. The clip shows the green Athens approach to 1B and the side view of 1C on Monaco sand.
- Comparing the chase view with horse2.mp4 at 12.8–15.8 s shows less breathing room beyond the first landing in a tight treble. In horse1.mp4 at 1:28:01–1:28:04 the horse crosses from sun into deep stand shade. The game still needs stronger changes in light across a course, more varied spectator motion and better camera clearance around foreground standards. Review those issues on hardware and test crossings with human riders. A larger physical riding area remains open.
