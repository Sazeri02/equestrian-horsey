# The canter approach · 0.9.20

Use **Ride → Guided → Start riding**, then press **C** three times and tap **W** three times. Watch the gap between the ears and the rider’s hands as the horse moves towards the first fence.

Open **review/compare.html#canter** in the unpacked review. The same input plays on both sides. Use **Hind beat**, **Diagonal pair**, **Leading fore** and **Suspension**. Switch to **Follow** to judge how much of the movement is visible past the rider. The graph shows the top of the head between the ears. The control steps four simulation ticks per frame. Both versions run at a fixed 30 fps here. For real playback timing, watch **#ride920** with audio and read the [release record](release.md).

## What changed

The previous neck moved with the trunk through the forward rocking of the canter. It peaked when the leading foreleg took the weight. In the uploaded side view, the head dropped through that beat. The revised movement compensates for the trunk rotation and lets the poll rise over hind support. The jaw turns independently to keep the face steadier and the rider inclines less with each stride. The hands still follow the crest. The visual change fades in above the trot, fades out towards the gallop, and leaves the formal dressage seat alone. The approach gives way to the jump over the first 23.2 percent of flight and returns over 0.42 seconds from first contact. This is authored motion driven by the simulated phase and speed. It does not solve muscle forces from the ground reaction.

## Measured on the schooling line

These are game coordinates. No real world distances or angles were inferred from the films. The [viewing ledger](reference-ledger.md) records the source sequences.

| Tick | Loaded legs | Poll above level ground in cm, old → new | Poll to bit from vertical, old → new | Torso forward, old → new |
| ---: | --- | ---: | ---: | ---: |
| 400 | First hind | 193.3 → 199.6 | 33.3° → 18.6° | 11.2° → 10.8° |
| 416 | Diagonal | 194.8 → 197.0 | 37.9° → 18.4° | 9.1° → 10.3° |
| 432 | Diagonal plus leading fore | 199.7 → 192.3 | 34.3° → 15.6° | 12.8° → 8.4° |
| 440 | Leading fore | 200.7 → 191.2 | 30.9° → 14.6° | 15.1° → 7.9° |
| 452 | Suspension | 199.0 → 193.7 | 27.7° → 14.9° | 16.4° → 8.4° |
| 472 | First hind again | 193.5 → 199.6 | 32.4° → 18.3° | 11.8° → 10.6° |

For ticks 394–467 at 6 m/s, the high point moved from phase 0.648 to 0.080 and the low from 0.148 to 0.634. The new vertical excursion was 8.45 cm. Through ticks 394–587 the range of torso pitch narrowed from 7.40° to 2.98°. The poll to bit angle ranged from 14.45° to 19.01°. At tick 628, just before takeoff, it measured 20.72°. All 287 simulation samples from 344 through 630 matched the previous build exactly.

Five routes supplied 100 efforts including the last three ticks before each launch and three after landing. We compared 10,855 samples and checked 300 out-of-order seeks. All 7,938 selected samples from 23.2 percent of flight through the landing tick matched the previous measurements exactly. Across these efforts the largest angle step in one tick was 1.33° in the stadium and 1.98° overall. The smallest projected bit to knee distance was 27.3 cm. No rein centreline fell inside the skinned body in 17,316 separate samples. These checks leave gaps between sampled poses and do not test the whole width of the tack.

A second check issued the change aid on tick 305. The simulation changed lead at tick 320. Over ticks 380–580 the left and right support flags mirrored each other. Two complete strides on both leads had their high points at ticks 399 and 473 and low points at 440 and 514. Both detail levels gave identical results. The grip, poll, bit and lean also matched across the two leads. This test verifies phase timing while exposing how little lateral variation the current straight-line animation provides.

The filmed comparison covers a level straight approach on one lead. The body still moves in broad sections, the rider’s pelvis needs more independent movement and the visible skin shape is approximate. Bends, individual strides and the other lead still need more visual comparison.

## Reproduce

Extract studies/source-0.9.19.zip from the review archive for the earlier version. Install dependencies for each copy. Serve it with npm run dev -- --port 5189 and serve the current source on 5173. From the current directory, with Chromium and FFmpeg available, run the following.

    BASE=http://localhost:5189/ REACH=../canter919 node tests/canter.mjs --film
    BASE=http://localhost:5189/ VERSION=919 node tests/carriage.mjs
    REACH=../approach920 node tests/canter.mjs --film --check
    VERSION=920 node tests/carriage.mjs
    VERSION=920 node tests/canter-leads.mjs
    VERSION=920 node tests/takeoff.mjs
    VERSION=920 REQUIRE_CLEAR=1 node tests/strap.mjs
    node tests/canter-compare.mjs
    bash tests/reach-film.sh ../canter919 ../approach920

The files review/canter-919.json and review/canter-920.json contain the approach samples. The carriage and takeoff files in review/ cover the jumps. Use reports/canter-compare920.log for the comparison output and motion/canter920.mp4 for the four simultaneous views. For browser controls, serve the extracted review archive and use PAGE=http://127.0.0.1:4283/review/compare.html#canter node tests/canter-page.mjs.
