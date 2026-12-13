# Following the withers · 0.9.50

In the motion comparison choose **Glove**, then **Last stride**. Step once to tick 629. Watch the edge of the near cuff against the dark jacket. The change is just a few pixels in the full frame. On the way up the horse’s neck, the arm returns to its prior path. The left fore lands at 716 and the right at 723.

The old hand lift began at the first flight sample. Now a prepared rider begins lifting both hands in the final 27 milliseconds of approach. The game estimates time remaining from preparation and speed. The clavicles rotate slightly up and back. The elbow bend still comes from the two arm lengths. A last-instant request retains the shorter lift when the rider has no time to prepare. The simulation makes exactly the same decision about the obstacle.

## Measurements

The table gives the largest change in velocity over one tick on each axis, in m/s. Forward and vertical are relative to a frame travelling with the horse. For each coordinate we multiply the absolute second difference in metres by 120. The samples begin ten ticks before launch and end eleven ticks after it. The numbers describe the animation at simulation ticks. They do not measure actual forces or browser frame pacing.

| Joint and axis | Stadium 0.9.49 | Stadium 0.9.50 | Field 0.9.49 | Field 0.9.50 |
| --- | ---: | ---: | ---: | ---: |
| Wrist, vertical | 2.716 | 1.647 | 2.332 | 1.313 |
| Wrist, forward | 1.255 | 0.339 | 1.458 | 0.418 |
| Elbow, vertical | 2.356 | 1.557 | 2.116 | 1.587 |
| Shoulder, vertical | 2.330 | 1.568 | 1.985 | 1.233 |

I checked both arms at full and reduced detail for 30 stadium and 70 field jumps per setting. Over 33,310 paired poses, the state and hoof hashes, hip, head, contact masks and both bit positions matched. The arm records matched outside the immediate launch window, including all recorded landings. The primary rein endpoint error stayed below 0.001 mm. Reverse seeks reproduced the samples. The body test found no intersections among 161,928 sampled rein centre points on 2,076 poses. This test can miss contact along the edge of a strap.

There are tradeoffs. The biggest change in visible rein length per tick at takeoff grew from 10.7 to 16.9 mm in the stadium and from 10.8 to 12.8 mm in the field. The peak lateral change in shoulder velocity on the field rose from 0.208 to 0.419 m/s. The arm still moves quickly. A closer check of the neck and bit through the first two flight ticks is warranted, including between simulation samples. These traces cannot establish perfect contact on every line or with every mount.

## Reproduce

Use the 0.9.49 and 0.9.50 source trees, with dependencies installed. Run Vite on 127.0.0.1 port 5369 for the earlier tree and localhost port 5330 for the current tree. In the current tree run the following commands with Chromium, Playwright, FFmpeg and Python with NumPy available.

    BASE=http://127.0.0.1:5369/ VERSION=arc949 node tests/arc.mjs
    BASE=http://localhost:5330/ VERSION=arc950 node tests/arc.mjs
    python tests/wrist-check.py
    BASE=http://localhost:5330/ VERSION=dense950 node tests/give-fit.mjs
    node tests/wrist-film.mjs

For the 12 other gameplay angles, run `node evidence/checks/release950.mjs` in the Git checkout. The clip records 120 consecutive ticks from 622 to 741 at one fifth speed. The inspection panel displays the right glove, with the first and last readings taken from the nearest three-sample window. The second recording in the study preserves live timing and game audio. See the [reference ledger](reference-ledger.md) for the viewed passages and [release report](release.md) for browser timing.
