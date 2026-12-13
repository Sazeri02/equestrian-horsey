# Thalia’s last stride

From **Replays → Thalia · Last stride**, switch from Current to Earlier. The replay stays at takeoff. In Current the left hind supports the horse at the white sock. In Earlier both hind feet are off the ground. Step back five ticks for first contact, or switch to Footwork for a close view from the opposite side. **The last stride** lesson also uses the revised canter for Balanced, Deep and Late.

### What changed

In revision 14, the horse adjusts the final hind swing in stadium canter. The simulator predicts the time left before the takeoff distance using the current speed, the requested pace and the acceleration or braking distance. The estimate approaches the measured stride as the horse nears the rail. A bounded change of phase brings one hind foot into stance and keeps a planted foot on its existing anchor. The simulator keeps the same input deadline, approach cadence, jump trajectory and scoring rules. This is a kinematic model. It does not measure force.

An earlier trial extended the cadence planner to 25 m and reduced the response to shortening from 91 cm to about 5 cm. It failed the riding test. The released version keeps the previous 18 m planning distance and shortens the right-lead stride from 3.891 to 2.981 m. Thalia launches 2.345 m before the first vertical on the balanced line, or 2.195 m with the deep request. One tick too late still gives a refusal and four faults. Both in-range rides finish clear in 46.31 seconds.

### Identical inputs, two simulations

An unsupported launch means neither hind foot is planted at the takeoff event. Suspended means all four feet are off the ground and is included in the unsupported count. The first rows use three horses, three assistance levels, several request distances and changes of pace between 13 and 9 m. The next four rows hold the request distance fixed, sweeping 53 stride settings across four different approach windows. The line aid steers each run. Repeated lines are included.

| Pace change | Jumps | Earlier unsupported | Earlier suspended | Current unsupported |
|---|---:|---:|---:|---:|
| Four settings | 784 | 82 | 54 | 0 |
| Fifteen other settings | 2,952 | 415 | 250 | 0 |
| 16 to 11 m | 3,816 | 703 | 466 | 0 |
| 13 to 9 m | 3,816 | 466 | 287 | 0 |
| 10 to 7 m | 3,816 | 318 | 235 | 0 |
| 8 to 5 m | 3,816 | 303 | 250 | 0 |

The first two sets contain 513 starts and 46 refusals. The additional 1,908 rides kept at least one hind foot in contact on both sides of the launch boundary. Competition decisions and results matched. In the additional runs the largest measured horizontal movement of a planted hoof across the boundary was 0.0023 mm rounded up. The largest vertical gap was 0.009 mm. Hind swing relative to the body reached 111 mm forward or back and 47 mm vertically per tick, rounded up. Fast swings and unusual foot spacing can still be visible. The minimum interval between strikes by the same hoof in the original two sets was 47 ticks, the previous minimum across those sets.

### What the browser draws

In the Balanced recording the left hind is down from tick 776 through 785. At tick 781 the lower hind shoe is 0.0 mm above the grass, previously 142.1 mm. In ten jump windows at two levels of detail, supported launches increased from 16 to 20. The 728 sampled planted hind shoe transforms stayed within 0.466 mm of the surface, with less than 0.002 mm of horizontal drift. All 100 reverse and forward seeks reproduced the same shoe transforms. The measurements concern the origin of each rigid shoe, not every vertex. Limb overlap, the shape of the ankle, hoof rotation and leg loading still need visual review.

The quarter-speed film combines two 832 × 468 WebGL views of the same input from tick 718 through 813. The early capture used a narrower phase limit. All 950 exposed simulation states for the Balanced input matched the shipped limit. The wall-clock recording in the review uses the final production build with game audio.

### Reproduction

Use the commands in [the study folder](../tests/studies/README.md) from the source checkout. Serve the project with npm run dev -- --port 5330 and the static game using the [release instructions](release.md). With Chromium installed, run the following commands from the source root.

    BASE=http://localhost:5330/ node tests/stance-shoes.mjs
    BASE=http://localhost:5330/ node tests/stance-film.mjs
    BASE=http://localhost:4230/game/ node tests/stance-game.mjs

See review/stance930.json and reports/shoes930.log, pace930b.log, retest930.log and match930.log in the review archive. All seven visual groups remain open. The sampled takeoffs cannot establish that every course, turn, speed and rider input is free of missed contact.
