# The trailing edge · 0.9.48

Choose **Close view** on the comparison page. Pause on **Contact**, **Lift** and **Flick**. At tick 753 the short locks used to point sideways like a comb. The tips now turn together and the strands nearer the outside still lift away. See the [moving references](reference-ledger.md) for the bay in profile and the grey from behind.

## What changed

Previously a short lock was a scaled copy of an entire curve, so shortening it also pulled the bend closer to the root. Short hairs now stop earlier along the same path. The core follows the central guide more closely than the outside strands. A different rotation per lock breaks up parallel reflections. The darkest roots lighten towards the ends. Thalia has brown highlights, Orion has a cooler black tail and Sienna has a chestnut tail. The number of locks remains 32 in Performance and 78 in Full.

## Checking the spread

At the station nearest 90% of the way along each lock, take its distance from the centre line perpendicular to the central tangent. Sort those distances and take the nearest-rank 90th percentile in millimetres. The table gives the median and maximum of this radius over 40 frames per view in Performance.

| View | Ticks | Previous median | Current median | Previous peak | Current peak |
|---|---|---:|---:|---:|---:|
| Grandstand | 563–758 | 98.35 | 76.0 | 186.1 | 94.2 |
| Landing from behind | 688–883 | 98.25 | 72.6 | 186.1 | 94.2 |
| Fence 10 | 6770–6965 | 91.5 | 74.3 | 187.4 | 113.0 |

The first two clips overlap in time. They show the same jump. At tick 753 the radius fell from 186.1 to 91.5 mm. All 120 paired browser frames matched on simulation and pose hashes, hoof masks, triangle and draw counts. The rendered images changed in every pair. The comparison samples every fifth tick of recorded input at 120 Hz. Playing those samples at 24 fps preserves the timing but hides stalls. The [live recording](release.md) preserves them.

A separate test covered 2,012 poses across schooling, a rail fault, a night round, cross-country and dressage. Four stations between 26% and 82% of the length were measured across 12 axes at each station. The smallest projected diameter was 91.2 mm. The largest displacement of any tip over one tick in the horse frame was 95.0 mm. Reversing to sampled ticks reproduced the position buffers exactly.

These are geometric checks on the game. The footage supplies no calibrated target radius. The ends can still sparkle on turf, particularly when the body blocks part of the tail. The lateral snap at landing remains stronger than the movement of the grey on the flat. The simple triangular strands are visible close up.

## Reproduce

Serve 0.9.47 at port 5367 and 0.9.48 at 5330 using Vite. Run from the newer source directory with Chromium, Playwright and FFmpeg available.

    BASE=http://localhost:5330/ VERSION=948 node tests/hair.mjs --check
    node tests/hair-film.mjs
    node evidence/checks/mounts948.mjs
    node evidence/checks/locks948.mjs

The last two scripts are in Git. The paired PNGs and data go to ../review/hair948 and ../review/mounts948. The gallery probe writes to ../hair948/angles. See the [frame records and measurements](../evidence/README.md) in Git. The footage and source files for the two reference recordings are excluded.
