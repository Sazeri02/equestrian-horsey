# A shallower loop · 0.9.46

Pause at Release in the comparison. At tick 656, the middle of the right rein now hangs 167.7 mm below the straight line between bit and glove. The earlier build shows 215.6 mm. By tick 688 that difference has narrowed to 1.6 mm, and at 705 both readings are 116.7 mm.

The rider now offers the hands 41 mm less at maximum early extension. The adjustment to the hand height peaks at 14 mm on the first airborne sample and fades by 26 ms. The rider starts feeding leather at push-off and reaches the full blend at 22% of the flight. The upper limit of the curve increases smoothly from 170 to 219 mm between 28% and 72% of flight. This restores the previous range as the horse stretches forward. The visible length can still change. There is no simulation of rein force.

## Measurements

We compared the same 30 stadium and 70 cross-country jumps on Thalia at both detail levels. The runs include repeated jumps. All 33,310 paired poses matched on the simulation and hoof hashes, support mask, hip, head and both bit anchors.

| Maximum across both sides | Stadium 0.9.45 | Stadium 0.9.46 | Field 0.9.45 | Field 0.9.46 |
|---|---:|---:|---:|---:|
| Midpoint drop, mm | 215.86 | 174.85 | 215.71 | 171.60 |
| Change in drop per tick, mm | 7.82 | 7.05 | 8.12 | 7.61 |
| Change in visible length per tick, mm | 10.91 | 10.91 | 13.12 | 10.83 |
| Vertical glove velocity change, m/s | 3.77 | 2.72 | 3.39 | 2.33 |
| Forward elbow velocity change, m/s | 1.38 | 1.23 | 1.98 | 1.52 |

The probe takes one sample per 1/120 s, from ten ticks before takeoff to 54 ticks after landing. Velocity changes are second differences times 120 in the horse’s moving frame. All five sets of peak measurements were unchanged from 21 ticks before the landing event through 36 ticks after it.

A separate check found zero centreline samples inside the horse in 161,928 tests over 2,076 poses. Leather edges, other mounts and visual clearance of the gloves still need inspection. Movement of the head can still produce an abrupt rise at the wrist. The timing of the physical jump is unchanged.

## Reproduce

Start separate Vite servers for 0.9.45 on port 5365 and 0.9.46 on port 5330. Both need the matching course and simulation files. Run the probe from 0.9.46 for each server. Use Node, Playwright, Chromium, FFmpeg, Python 3 and NumPy. Intermediate measurements and frames go in ../review.

    BASE=http://localhost:5365/ VERSION=arc945 node tests/arc.mjs
    BASE=http://localhost:5330/ VERSION=arc946 node tests/arc.mjs
    python3 tests/give-check.py
    BASE=http://localhost:5330/ node tests/give-fit.mjs
    node tests/give-film.mjs

The paired film contains ticks 628 through 747 at 24 fps. Each side is 680 by 384, recorded with the Portrait camera. The live clip is a separate continuous ride with game audio. See [release measurements](release.md) for actual timing.
