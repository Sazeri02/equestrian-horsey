# Cinematic contact check

Use the repository with npm run dev -- --port 5330, then run the command below from another terminal.

    node evidence/checks/contact955.mjs

The script evaluates the Cinematic horse in Chromium. It uses two first-vertical lessons, Balanced and Deep, and a section of the cross-country route. Every simulation tick in each interval is included, with a separate observation per loaded shoe. The contact measurement is the minimum height among the vertices on the shoe’s bearing plane after transforming them into world space. For the field it subtracts terrain height at each individual vertex. A negative value means penetration. The render surface’s individual grass blades and any temporary depressions are excluded.

| Line | Ticks | Poses | Loaded shoe samples | Absolute p95 | Largest gap | Deepest penetration |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Balanced | 550–940 | 391 | 343 | 0 mm | 0.028 mm | 0 mm |
| Deep | 550–940 | 391 | 339 | 0 mm | 0.044 mm | 0 mm |
| Field | 20,500–21,600 | 1,101 | 899 | 0.009 mm | 0.244 mm | 0.010 mm |

The maximum gap was on the left hind at tick 21,314. The largest values on the two jumping approaches occurred at ticks 785 and 787. The test checks the nearest support point of each shoe. A heel can lift with the toe planted.

The rider check uses the actual sole and stirrup bar geometry to recover the underside and top planes. It compares the two planes 35 mm to each side of the bar’s center, within the boot footprint. The stirrup and boot share a transform, so this checks their fit. The upper end of each iron is checked against its leather, and the endpoint of each rein against its glove target. All three maximum errors were under 0.001 mm over 1,883 poses. The tests do not establish clearance for every finger, boot shaft or blade of grass.

The full numerical output is under contact in [visor955.json](visor955.json).
