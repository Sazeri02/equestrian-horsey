# Tail movement and fence planting · 0.10.17

[Watch the approach in slow motion](../evidence/circuit/plume.mp4) · [Compare full rider views](../evidence/circuit/planting.jpg) · [Motion measurements](../evidence/circuit/plume.json)

The film follows the same Athens Challenge ride at half speed. Build 0.10.15 is on the left, 0.10.17 on the right. The still puts the earlier build above the new one. The camera, mount, jump, recording inputs and Performance profile match. The gallery shadows introduced in 0.10.16 are also present. The footage comes from the WebGL game.

In the competition recording around 1:28:01–1:28:03, the grey’s tail follows the change in body angle over the fence and fans out behind the horse. The chase reference around 0:11–0:12.7 shows the sideways sweep from behind. A hanging tail in the game previously rotated mostly about its own axis. The new pose also rotates the hanging part around the horse’s longitudinal axis, delaying the motion towards the tip. The upper locks draw together between the hocks during flight. A denser undercoat, short curved guard hairs and darker roots break up the straight lines.

## Measurements

At 120 Hz, five replay windows produced 1,006 poses at each detail level. At four distances down the central lock, the test measures the spread of strand centres along twelve axes perpendicular to the lock. These are geometric measurements of the game. They do not establish an anatomical standard.

| Detail | Locks before and after | Narrowest section before and after | Largest tip step before and after |
| --- | ---: | ---: | ---: |
| Full | 78 → 116 | 90.2 → 113.3 mm | 51.07 → 51.26 mm |
| Performance | 32 → 48 | 92.9 → 116.0 mm | 50.16 → 50.47 mm |

Reverse seeks reproduced the sampled positions exactly. In 100 full-detail landings the tip peaked 16–22 ticks after contact. The highest peak was 16.6 cm below the root. The initial wider fan cut into the hind legs in 62 of the 1,000 Athens and Monaco Masters poses. After adjustment, the edge test found zero intersections in those same Performance poses. Other horses, full-detail collision, tight turns and different obstacles still need review. Some fine hairs shimmer, especially against pale footing. Each tail still uses a single dynamic mesh. More locks increase vertex work.

## Fence planting

The palm ribs now carry staggered leaflets. The low flowers have a cupped rim, varying angles and irregular patches of colour. Beds retain the same centres and keep their old clearance. Across the ten Challenge routes, 364 beds passed footprint and low-camera checks at each detail level. The largest bed contains 4,827 triangles in Performance and 9,780 at full detail. Shared geometry limits memory, but visible beds still add triangle cost. A few basic forms repeat from fence to fence. The foliage also needs wind response and distance filtering.

## Reproduce

Start Vite on port 5330. Run the following from the repository. The dock test uses that port by default.

```sh
export BASE=http://localhost:5330/
VERSION=plume node tests/hair.mjs --check
VERSION=plume node tests/landings.mjs --check
node tests/dock.mjs
npx --no-install tsx tests/planting.ts
FOOTING=1 OUT=../plume-frames node tests/tour-film.mjs
```

To regenerate the motion table, run the hair test against both builds with different VERSION values and the landing test against the current build. Pass the two tags in order to python3 tests/plume-report.py.

Use frames 000–041 for the Athens comparison at 24 samples per second. The second set of 42 frames covers Monaco and uses the footwork camera. Frame 005 is the close approach in the still.
