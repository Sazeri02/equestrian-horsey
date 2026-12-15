# The second fence in Rome · 0.10.39

[Watch the approach](../evidence/circuit/rome-camera.mp4) · [Compare the view at tick 845](../evidence/circuit/rome-camera.jpg)

Watch the white arch approach from the left in the top half (0.10.38). The camera goes through the wing just before takeoff. In the bottom half (0.10.39), the flag crosses a leg while the head, chest and rider stay visible. The new angle trades some of the view of the grandstand for more ground and a clearer view of the next effort. Both halves show the same buckskin on sand at simulation ticks 755–910. The silent clip plays 32 sampled frames at 24 fps. Rendering used compact scenery and Cinematic WebGL 2 on Chromium SwiftShader.

In horse1.mp4 at 1:24:15–1:24:25, a blue and white wing obscures the horse before the camera follows the pair into the open and through a turn. The real camera has a view from outside the ring. An in-ring camera moving with the horse can pass directly through a wing. The second reference, horse2.mp4 at 32–35 s, keeps the rider and horse in view as the line bends towards a dark fence. Both informed the decision to keep the top rail in frame while looking over the nearer wing.

Portrait now follows the same horizontal arc from 2.88 m above level ground and rises towards 3.69 m over the last six metres before the arena rail. The height also responds to jumps. A wider lens reserves space for the replay controls and adapts to tall screens. The dedicated schooling replay, dressage and cross-country keep their existing views. Manual orbit and tilt can still put the camera behind objects.

## Checking the path

Ten clear Challenge rounds yielded 43,828 samples at 30 Hz. At each sample we checked three lines from the lens to nominal points on the horse and rider against the front plane of each nearby jump. We also checked the four simulated hoof centres in five screen layouts, including a tall phone with replay controls. All centres stayed within the usable frame. The closest came within 2.7% of its height of the edge.

| Measurement | Previous | Current |
| --- | ---: | ---: |
| Samples with at least one sight line blocked | 953 | 0 |
| Both head and chest blocked | 426 | 0 |
| Lens close to a wing at low height | 86 | 0 |
| Largest height change in one sample | 2.13 m | 0.061 m |

The model omits rear rails, foliage, individual details on the wings, the exact rider pose and the size of the hoof around its centre. Review refusals, approaches outside the planned line, corner turns, user camera adjustments and real-time play on hardware separately.

~~~sh
npx --no-install tsx tests/portrait-lens.ts
npx --no-install tsx tests/pursuit.ts
# With Vite listening on localhost port 5330
COMPACT=1 PORTRAIT=1 OUT=../rome node tests/contact-views.mjs
LENS=portrait OUT=../full node tests/contact-views.mjs
~~~
