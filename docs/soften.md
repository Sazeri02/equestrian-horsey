# Releasing the reins · 0.9.45

Watch the loop below the bay’s cheek on the way up. In the still wider loop at tick 656, the midpoint of the right rein now hangs 215.6 mm below the straight path from bit to glove. Previously it hung 136.3 mm below. By tick 684 the difference is under 3 mm. Use the Reins view in the comparison to inspect both versions, then switch to Full frame to see the rider fold with the neck. See the final entry in the [reference ledger](reference-ledger.md) for the two moving sources and their limitations.

The rider begins feeding leather at push-off and eases into the specified length over the first 30% of flight. An 11 mm vertical hand correction fades over the first 68 ms. Each clavicle turns on a more medial pivot with its original length. The curve solver spreads the transition to a taut rein over a wider range. This visual model allows the length between the bit and hand to vary. It does not model tension at the horse’s mouth.

## Measurements

The same 30 stadium and 70 field jumps were evaluated on Thalia at both detail levels. The 100 jumps include repeated runs over the same routes. Across 33,310 paired ticks, the hashes of simulation and hoof matrices matched. The two bit anchors, head, hip and hoof masks matched exactly. Four additional seeks per jump and setting returned the same poses. The largest error at the rein endpoints was below 0.00013 mm.

| Maximum across both sides | Stadium 0.9.44 | Stadium 0.9.45 | Field 0.9.44 | Field 0.9.45 |
|---|---:|---:|---:|---:|
| Change in visible length, mm | 12.63 | 10.91 | 17.27 | 13.12 |
| Change in midpoint drop, mm | 10.06 | 7.82 | 9.25 | 8.12 |
| Vertical glove velocity change, m/s | 5.16 | 3.77 | 4.78 | 3.39 |
| Forward elbow velocity change, m/s | 1.78 | 1.38 | 3.35 | 1.98 |
| Lateral shoulder velocity change near landing, m/s | 0.276 | 0.271 | 0.430 | 0.295 |

Each sample spans 1/120 s. Velocity changes are second differences times 120 in the horse’s moving frame. The full window runs from ten ticks before takeoff through 54 ticks after the landing event. The landing interval uses positions from 21 ticks before to 36 after. Within just that shorter window, peak stadium rein length change rose from 10.63 to 10.91 mm and peak forward elbow velocity change rose from 0.582 to 0.597 m/s. Earlier tests confined to the last 65 ticks of approach to landing missed some peaks.

A separate mesh check found no centreline points inside the sampled body surface in 161,928 tests across 2,076 poses. Edges, other horses and hand clearance need further inspection. The deep loop when the horse first rises and the remaining glove acceleration are visible limitations. All seven art groups remain open.

## Reproduce

Start separate Vite servers for 0.9.44 on port 5364 and 0.9.45 on port 5330. Both need the matching course and simulation files. Run the probe from 0.9.45 for each server. Use Node, Playwright, Chromium, FFmpeg, Python 3 and NumPy. Intermediate measurements and frames go in ../review.

    BASE=http://localhost:5364/ VERSION=arc944 node tests/arc.mjs
    BASE=http://localhost:5330/ VERSION=arc945 node tests/arc.mjs
    python3 tests/contact-check.py
    BASE=http://localhost:5330/ node tests/contact-fit.mjs
    node tests/contact-film.mjs

The paired film contains ticks 628 through 747 at 24 fps. Each side is 680 by 384, recorded with the Portrait camera. The live clip is a separate continuous ride with game audio. See [release measurements](release.md) for actual timing.
