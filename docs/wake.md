# The tail in flight · 0.9.38

In the [uploaded sequences](reference-ledger.md), the tail clears the standard, the strands trail the root and a short lateral flick accompanies recovery. At the first vertical in 0.9.37 the tips pointed almost straight back at first contact. The new version gives the dense centre and six groups of locks separate paths, with a delay that grows along the hair. The ends curve downward before the upward wave reaches them. The strands share a draw call. The shapes are reconstructed from each pose without carrying state across seeks.

## Follow the movement

Open the workspace review at **The tail in flight** or open review/compare.html in the extracted review. In Trackside, step between Left fore, Right fore and Lift. Try From behind at the same ticks. Follow the tip relative to the rump as the rider sits up. The lateral motion is clearer from behind. Tail detail enlarges the side view. The live round below it includes the game sound. The gallery plays sampled browser frames at one fifth speed.

| First vertical | 0.9.37 | 0.9.38 |
|---|---:|---:|
| Left fore support, tick 716, centre tip above root | 332 mm | 191 mm |
| Right fore support, tick 723, centre tip above root | 396 mm | 258 mm |
| Tick 736, lateral displacement from root | 451 mm | 456 mm |
| Mean spread of the ends, ticks 711–749 | 6.24° | 10.87° |

Spread is the root mean square angle from the mean direction across all locks. Each direction uses the final fifth of a lock, measured from the actual geometry. The increase shows how much the locks diverge. It is not a target extracted from the videos. At the 680 × 384 capture size, individual tips still break up over the sky. The upward flick is less pronounced than in the side reference. The next pass should address the edges during motion and the overlap of the hind legs in profile.

## Checks

The comparison used the same revision 15 schooling trace in two Vite checkouts. A hash of simulation state, bone and rider poses, rein endpoints and listener pose agreed on all 120 ticks. Shadow opacities under the feet and draw call counts also matched. The side and follow cameras render each tick separately. The 100 landing samples cover schooling, the back rail, round C and two field traces. The central lock peaked 11–14 ticks after contact, with a maximum single step of 92.8 mm. The separate five-window test includes dressage, checks all tips at full and compact detail and restores selected frames in reverse order. Its maximum observed step was 98.1 mm and the narrowest projected cross section was 98.0 mm. The rig check covers six trace and detail combinations.

For a repeat, run npm ci in each checkout and serve commit 3ce9cfa on port 5357 and the new version on 5330 with npm run dev -- --port PORT --strictPort. Use the current checkout for these commands. Playwright uses /usr/bin/chromium by default. The movie needs FFmpeg with libx264.

    BASE=http://localhost:5357/ VERSION=937 node tests/hair.mjs --check
    BASE=http://localhost:5330/ VERSION=938 node tests/hair.mjs --check
    BASE=http://localhost:5330/ VERSION=938 node tests/landings.mjs --check
    BASE=http://localhost:5330/ VERSION=938 node tests/rig.mjs
    node tests/wake-film.mjs

The comparison writes ../review/wake938 with paired PNGs, two data tables and a four-view movie. The [release record](release.md) lists the distribution checks. The private video inputs are excluded from the game and review.

## Ground clearance

The first pass put the compact model’s longest tip 1.46 mm below the grass on schooling tick 637. Capping each lock’s length factor at 1.036 shortened the outliers. Across 793,100 endpoint samples at two detail levels the smallest gap was then 22.69 mm in round C. The compact schooling minimum was 28.06 mm. The two cross-country minima exceeded 75 mm, measured against the terrain at each tip. These are centreline endpoint checks across five windows. They do not test strand contact with rails or limbs.

Run `node evidence/checks/wake-ground.mjs` in the Git checkout with Vite on port 5330. The report is in evidence/checks/ground938.json. The workspace review also includes the script and the results under review/ground938.json.
