# The horse’s mane · 0.10.5

[Before and after](../evidence/circuit/mane.jpg) · [Two seconds over the first vertical](../evidence/circuit/mane.mp4)

In **Grand Prix → Athens → Schooling round**, try Thalia or Selene and select **Rider** on the first approach. The comparison shows the same Performance poses in 0.10.4 on the left and 0.10.5 on the right. The two close-ups use a camera alongside the neck. The last row uses the playable Rider camera.

## Film review

The following notes cover sequential samples from the uploaded films. Earlier reviews include the [competition overview](grand-prix.md), [landing](markopoulo.md) and [spectator study](press.md). The original footage remains outside this repository.

| File | Interval | Requested fps | Observations |
| --- | --- | ---: | --- |
| horse1.mp4 | 52:51.65–52:54.00 and 52:54.1–52:56.5 | 2 | A dark horse approaches the camera. Another pair crosses the view briefly. As the neck comes down, the crest reads as a curved band. The next shot shows the upright ears of a bay under lights. |
| horse1.mp4 | 1:19:58.4–1:19:59.9 | 3 | A bay reaches forward over the fence. The dark fringe rises in small groups over the neck. As the hindquarters clear the jump, the neck lowers and the tail rises. |
| horse2.mp4 | 00:26.20–00:27.61 | 3 | The grey clears a white wall. The chase camera keeps the rider and croup centred and hides most of the neck. Compare the close shots with a normal riding camera before judging the effect on play. |

## Changes

The earlier loose mane used 37 or 67 thick tubes, leaving regular pointed edges along the neck. The new surface follows 16 height samples taken from the body mesh. It combines a continuous base with 125 or 202 overlapping ribbons and a generated fibre texture. The fine ends taper at different distances. All six coats use their own palette. Dressage retains its braided knots.

Skin weights follow the same neck and jaw envelopes as the horse. Two shape changes control the sweep and lift, with the light response calculated for each shape. The free ends follow pace and stride, with a short lift on landing. Replays evaluate each pose from the recorded state. There is no cloth collision solver. The ears also have smoother rims and darker tips. The bridle sits a little lower at the crown and the forelock tapers more finely.

## Measurements

| Geometry | Vertices | Triangles |
| --- | ---: | ---: |
| Performance mane | 4,121 | 4,584 |
| Balanced and Cinematic mane | 9,823 | 11,304 |
| Cinematic body | 175,002 | 350,000 |
| Body plus measured mane, ears, nose, feet and tail in Cinematic | 208,413 | 401,760 |

The Cinematic body uses 100 weighted joints including 79 local corrections. The body alone is below the 200,000 vertex target. The larger subtotal includes separate parts and excludes tack, the rider and the forelock attached to the headstall group. Across 44 poses the minimum body triangle area was 0.0418 mm². Main joint and foot matrices matched Balanced and both reins met the hands.

## Verification

- `npm test` passed. The new geometry check covers six palettes and two detail levels. The 317 and 517 root vertices have zero displacement from the two hair shapes. At 8 m/s in the test pose, peak tip displacements from rest were 41.9 and 45.2 mm.
- With Vite on port 5330, run `BASE=http://localhost:5330/ node tests/mane-views.mjs`. The Performance run covered all six horses in 18 views. The Cinematic run with `RICH=1 MOUNTS=0,3` covered 10 views. Use separate `OUT` directories.
- `FILM=1` captures ticks 714–949 every five simulation ticks at 24 fps. The clip uses the Performance game renderer and an inspection camera that follows the neck. Six repeated seeks reproduced both shape weights and the hash of the sampled posed vertices. The video has no audio. Offline capture gives no measure of hardware frame rate.
- `tests/rig-motion.mjs` measures the body and separate parts. `tests/play.mjs` completed the packaged clear round and checked replay, dressage, cross-country and floodlights in software WebGL. All 16 timed samples matched the HUD and the finish clock read 0:06.50.
- The build manifest verified all 29 files. Seven art groups remain open. Check shimmer in the fine tips, intersections with the glove and bridle during sharp turns, the angular ear near the poll, and the common body proportions across all six horses. Hardware WebGPU and frame pacing still need review.
