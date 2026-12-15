# Riding lines · 0.10.15

[Watch Athens and Monaco](../evidence/circuit/riding-lines.mp4) · [Compare the rider](../evidence/circuit/portrait-pair.jpg) · [Inspect the deformation measurements](../evidence/circuit/forelimb.json)

The 3.5-second silent film shows the approach, jump and first steps away on two clear Challenge rides. The first 42 frames follow Selene on grass in Athens. The next 42 follow Thalia’s legs on sand in Monaco. These are game replays rendered in Performance at 960 × 540 and encoded at 24 fps. Software rendering took longer than playback.

## Reading the ground in motion

In the competition upload around 10:03.3–10:04.9, a wide view shows the bay turning between the wings and a broad shadow across the turf. In the shorter upload around 0:28.5–0:29.8 the grey clears a combination and the change in grass tone stays visible from behind. These passages were revisited at three frames per second. They inform the contrast at distance. The sand is an independent design.

Each venue has seeded perimeter tracks and previous approaches to the actual fences. A rounded line inside the rail carries clusters of warm-up prints. Horses approaching each obstacle follow slightly different curves, with stronger marks near the takeoff and landing. The tracks use the full arena map, so the replay’s live hoof impressions still work independently. WebGL adds fine rake lines that fade at a distance. The common map also carries colour variation, grooming direction and wear for WebGPU.

![A single pose on Monaco grass and sand](../evidence/circuit/ground-pair.jpg)

These two Cinematic views show the same school approach at tick 748, with Monaco scenery. The tracks are painted. Only the player's own contacts displace the sand or press the turf. The grass remains too uniform at medium distance. Test oblique rake lines on moving hardware and improve the transition from grass blades to the distant surface.

## Shoulder, elbow and forearm

The skin blend between the chest, upper arm and forearm now depends on the position of each vertex. A smooth grid on each side of the breast adjusts the relative influence of existing joints. A separate fit accommodates the compact mesh. The fit used the game’s own poses and minimised changes in edge length. The measurements are regression checks, including some of the poses used for fitting. They do not measure agreement with a real horse.

The landing test checks 77 consecutive ticks on each of two approaches with each lead, giving 308 poses. Each value counts mesh edges shorter than half or longer than one and a half times their rest length. An edge can count once per pose. The table compares 0.10.14 with 0.10.15.

| Quality | Shoulder | Elbow | Forearm | Total |
| --- | ---: | ---: | ---: | ---: |
| Cinematic | 83,177 → 68,082 | 481,077 → 413,044 | 389,482 → 414,619 | 953,736 → 895,745 |
| Balanced | 14,670 → 11,085 | 112,449 → 96,487 | 93,651 → 99,258 | 220,770 → 206,830 |
| Performance | 3,433 → 2,999 | 18,400 → 14,774 | 15,148 → 15,856 | 36,981 → 33,629 |

The shoulder and elbow improved at all three levels. **Some distortion moved down the forearm.** Review the transition above the knee during extension next. Across 44 whole-body poses, total flags fell from 177,932 to 172,033 on Cinematic, 37,417 to 36,184 on Balanced and 7,214 to 7,008 on Performance. The 21 shared joint transforms, shoes and rein contacts matched in the motion check. The Cinematic rig retains all 205 weighted joints.

## Rider

![Earlier rider on the left and updated rider on the right](../evidence/circuit/portrait-pair.jpg)

The eyelids sit closer to the iris. The upper lashes follow the blink on the full model. The crease above the lid, cheek and jaw shading and smaller highlights give the face more depth. Fine freckle detail now fades with distance. The neck tapers below the jaw and the paired muscles run toward the collar. Check asymmetry, the too-smooth jaw, the collar’s fit and gaze while turning. The scene, riders and crowd still look stylised.

## Reproducing the checks

Serve 7e96507 on port 55358 and this build on 5330. Run these commands from this build.

```sh
mkdir -p ../forelimb-review
BASE=http://localhost:55358/ node tests/strain.mjs > ../forelimb-review/prior.json
BASE=http://localhost:55358/ LANDING=1 node tests/strain.mjs > ../forelimb-review/prior-land.json
node tests/strain.mjs > ../forelimb-review/current.json
LANDING=1 node tests/strain.mjs > ../forelimb-review/current-land.json
python3 tests/elbow-report.py ../forelimb-review
node tests/rig-motion.mjs
npx --no-install tsx tests/expression.ts
npx --no-install tsx tests/track-wear.ts
BASE=http://localhost:5330/ FOOTING=1 OUT=../forelimb-review/frames node tests/tour-film.mjs
```
