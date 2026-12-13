# Following the neck · 0.9.19

Try Ride → Guided → Start riding. Press C three times and tap W three times. Watch the space between the nose and the forelegs. The rider gives with the hands as the horse brings the head down, then the neck opens again before the forefeet touch. The new movement affects the visible upper body. The fixed 120 Hz path, requests, rails and judges are unchanged.

Use review/compare.html#poll in the review package. Choose Lift, Fold, Crest and First contact. The 30 fps comparison has two views and 70 frames, one every four simulation ticks. The [viewing ledger](reference-ledger.md) records the two source sequences and the comparison reviewed. The HUD and sound in the live recordings expose the machine's actual timing.

## What changed

The previous pose rotated the neck with the rising trunk, then pointed the head farther up just as the knees rose. The new pose lets the base move forward as the shoulder comes up. Rotation at the poll is separate and lingers as the topline levels off. Cross-country uses less flexion. By 83 percent of the flight the adjustments have returned to zero. The rider's hands and the bit ends of both reins use the same transformed anchors as the visible tack.

| Schooling tick | Phase | Face from vertical, before → after | Bit ahead of poll, before → after |
| ---: | --- | ---: | ---: |
| 628 | Last step | 37.5° → 37.5° | 33.5 → 33.5 cm |
| 646 | Front legs lifting | 59.3° → 17.9° | 47.2 → 16.9 cm |
| 656 | Fold | 53.9° → 9.3° | 44.4 → 8.9 cm |
| 675 | Crest | 33.1° → 11.1° | 30.0 → 10.5 cm |
| 716 | First fore landing | 12.5° → 12.5° | 11.9 → 11.9 cm |
| 723 | Both forefeet down | 17.1° → 17.1° | 16.1 → 16.1 cm |

The angle uses the poll to bit line projected in the horse’s plane of travel. Both detail levels match across 277 ticks and 30 reverse or out-of-order seeks. The 277 simulation records, foreleg angles, hoof heights and tail measurements match the prior build. In five input traces, 100 jumps provided 10,855 tick samples around takeoff through landing, with 300 seeks per build. In 2,439 samples outside the adjustment, the measured values match exactly. The minimum projected bit-to-nearer-knee distance was 27.3 cm. The smallest face angle remained 5.5° forward. Neither measurement proves continuous surface clearance. The separate skinned coat test found no rein centreline penetrations in 17,316 samples on 176 poses. There is still no independent muscle simulation of the throat or shoulder.

## Reproduce

Serve the previous extracted source on port 5188 and the current one on 5173 with npm run dev. Execute these commands from the current source. The prior release can be found under studies/source-0.9.18.zip in the review archive.

    for rev in 918 919; do
      if [ "$rev" = 918 ]; then port=5188; else port=5173; fi
      export BASE=http://127.0.0.1:$port/ VERSION=$rev
      node tests/takeoff.mjs
      node tests/carriage.mjs
      REACH=../follow$rev node tests/reach.mjs --check --film
    done
    node tests/carriage-compare.mjs
    REQUIRE_CLEAR=1 node tests/strap.mjs
    bash tests/reach-film.sh ../follow918 ../follow919

The comparison needs FFmpeg, Chromium and both development servers. It uses the current test code against each server. Measurements for both builds are retained under review/ in the evidence package.
