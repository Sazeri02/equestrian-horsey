# How the six horses move · 0.10.7

[Watch the five-second comparison](../evidence/circuit/carriage.mp4) · [Compare the turn](../evidence/circuit/carriage.jpg) · [See measurements](../evidence/circuit/carriage.json)

Choose **Grand Prix** and select a portrait. The build description now includes a movement cue. Try Selene and Mistral on the same approach. Watch the top of the head behind the ears, called the poll, against the rider’s hands. The grey keeps it relatively level. The buckskin reaches farther forward and down.

## Evidence from the films

I inspected these sequences directly in the uploaded MP4s at the sampling rates below. The [wider review](grand-prix.md) covers other parts of the competition. These are observations across successive frames. The angles and proportions in the game are artistic choices.

- In horse1.mp4 at 52:43.2–52:45.1 (3 fps) the horse canters away to the right of the white and blue fence. The broadcast dissolves into a closer view. At 52:45.1–52:47.0 (5 fps) the horse comes around the bend with the head raised. As the horse lengthens toward the next fence the rider advances the hands and the nose reaches forward. This informed the timing of the neck lift and the separate flex at the poll.
- At 1:08:20.2–1:08:22.1 (3 fps) in horse1.mp4 the pair crosses the sunlit stand. The rider stays above the withers as the horse gathers. The near wing briefly hides the pair. I used the visible approach to check posture and did not infer hoof positions behind the wing.
- In horse2.mp4 at 00:16.7–00:18.2 (3 fps) the grey’s head is visible on the rider’s left as they turn. The rider and neck overlap again as the camera settles behind them. This informed the lateral bend check.

## In-game motion

The [comparison film](../evidence/circuit/carriage.mp4) uses the actual Performance rigs and riders in studio lighting. The first 2.5 seconds show the same straight canter from the side. The second half shows the approaching turn. All six receive identical physics inputs to isolate visible movement. Gameplay still uses three riding profiles, with two mounts per profile. The head changes begin with movement, blend out through the first 23.2% of flight and return over 0.42 seconds after touchdown. Dressage retains its previous carriage. The hands follow the neck through the existing arm IK.

| Horse | Poll travel at canter (mm) | Bit offset into turn (mm) |
| --- | ---: | ---: |
| Thalia | 84.5 | 224.1 |
| Orion | 112.5 | 214.5 |
| Sienna | 75.7 | 236.8 |
| Selene | 42.2 | 216.7 |
| Mistral | 148.2 | 233.1 |
| Vesper | 87.9 | 243.0 |

Travel measures the highest minus lowest poll position in the horse’s local frame at ticks 820–1099. Offset measures lateral distance of the bit centre from the midline at tick 1740. Both use the first schooling recording on revision 14. The ground line and horizontal guide are fixed in the comparison.

Reviewing the film also revealed a blue patch on Orion’s left hind leg. The original horse’s white hair had inherited the cool black tint. Orion and Mistral now have dark lower legs, Selene has grey legs, Sienna has a warm white left hind sock, and Vesper’s four socks extend to the hoof. Thalia keeps the original marking.

## Checks and limits

- The motion test advances 1,311 consecutive ticks from 540 through 1850, including three jumps and the first sustained turn. Seven out-of-order seeks restored the recorded head, neck and rein endpoints exactly. All six rigs agreed on the poll in flight after 24%, and on hoof and saddle transforms. The largest change per tick in a horse’s poll offset relative to Thalia was 3.44 mm.
- At three detail levels, six horses and 19 poses each, the bit and hand contact centres matched their rein endpoints. Foot, saddle, stirrup and leg transforms agreed across mounts. The Cinematic back muscles respond to neck reach. The largest coordinate difference at the sampled lumbar and sacral skin was 0.088 mm. Other sampled fixed areas agreed exactly. The tests exclude skin influenced by the moving neck and head from fixed-area comparisons.
- The [stable geometry](stable.md) and leg timing are shared within the existing rig. The tests cannot establish cloth clearance or realistic suspension in every pose. The clothes, hand position, jaw line and bend need more review at rider distance, especially with the rider and horse turning toward the camera.

Run `npm test` for the numerical checks. With Vite on port 5330, run `node tests/mount-motion.mjs` and `OUT=../frames node tests/carriage-motion.mjs`. Encode the 120 JPEG frames with `ffmpeg -framerate 24 -i ../frames/%03d.jpg -c:v libx264 -crf 21 -pix_fmt yuv420p -movflags +faststart carriage.mp4`.
