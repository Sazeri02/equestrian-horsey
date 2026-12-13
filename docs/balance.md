# Turning and hoof contact · 0.9

## Inspecting a turn

Open review/compare.html in the extracted review archive. Select the rear stadium view on the right rein. Follow the strip down the rider’s spine, then watch the poll against the withers in the field view. All ten pairs have the same camera, tick, course, horse and input across versions. In motion/turns.mp4 the first three seconds show the start of a right bend on grass. The next three seconds show a left bend on a hillside. The test uses a diagnostic starting point and camera. The physical board has no judge attached. The silent 768 × 432 clip samples the full-detail Chromium WebGL 2 renderer every five simulation ticks. Use motion/live.mp4 for real-time performance.

On the earlier flat turns the body rolled 3.293° away from the centre. The rider’s elbow and knee positions were being forced to fixed lateral coordinates after solving for reach. On the worst hillside sample the apparent thigh stretched or shortened by 101.907 mm. The corresponding lower leg, upper arm and forearm errors peaked at 21.668, 32.700 and 22.019 mm across the cases.

web/equitation.ts derives the inward tilt from speed times yaw rate, scales it for collection and flight and applies a separate terrain term. Rotation starts around a pivot 0.52 m above ground. Each knee and elbow follows the intersection of two spheres, using the moving saddle to guide lateral position. This is a kinematic approximation. The new pose does not change the centreline, contact events, penalties or prior input recordings.

| Surface and direction | Mean inward body lean | Mean torso lean | Mean poll displacement into bend | Maximum absolute crossfall |
| --- | ---: | ---: | ---: | ---: |
| Level right | 8.039° | 4.698° | 59.900 mm | 0% |
| Level left | 8.039° | 4.698° | 59.900 mm | 0% |
| Field right | 7.949° | 4.678° | 59.913 mm | 3.949% |
| Field left | 7.911° | 4.688° | 59.920 mm | 6.193% |

Each trace starts from halt. The harness requests three gait increases and asks for the opposite lead at tick 155 for a left turn. Steering reaches 0.73 input after tick 220. At 6 m/s the steady sample spans ticks 301–1800, about 1.44 turns on each path. None of those 6,000 samples rolled outward. Contact and limb checks cover the whole trace. The four rider segment length errors, wrist gap and bit endpoint errors remained below 0.01 mm. All six additional ride windows in reports/rig9.log stayed within the limb length limits. These checks do not measure clothing intersections or pressure on the saddle.

## Shoes and tail

Compare review/shoe-081-front.jpg with shoe-current-front.jpg. Inspect the hind sole and the junction with the white sock in shoe-current-hind.jpg and shoe-current-sock.jpg. web/hoof.ts builds an open steel shoe, nails, a sloping wall, sole, frog and heel bulbs. The forefoot is wider than the hind foot. The previous round trim gave the same silhouette from every direction.

The test transforms 82 vertices on the steel bearing face per loaded foot. Across 9,050 loaded foot samples the largest vertical residual from the analytical terrain was 0.009 mm. The greatest displacement of a rim point from its first loaded position was 10.394 mm. The sole can rotate around the planted centre. The visible ground triangles approximate the mathematical surface. The test cannot establish zero slip, soft soil behaviour or perfect contact shadows.

web/tail.ts uses 78 tapered locks in full detail or 32 in compact detail. A single changing mesh follows the gait, direction and landing. The shape can be regenerated when seeking backward. The locks lack hair-level collision and can still intersect one another.

## Reproduction

Run npm ci and npm run dev in the source directory. The scripts expect Chromium and Playwright, with FFmpeg for the film. Use BASE for a different development origin. Version 0.8.1 inputs, camera samples and measurements are retained as historical evidence in review/turns-081.json. Current data is in review/turns-current.json.

    node tests/balance.mjs
    node tests/shoes.mjs
    node tests/turnmovie.mjs
    node tests/rig.mjs
    node tests/bends.mjs
    node tests/releases.mjs
    node tests/cost.mjs

The thalia and thalia-lite orthographic JPGs are Blender workbench inspections of the exported body, without the runtime eyes, ears, tack, mane, tail or modeled shoes. They show the smooth shoulder, prominent haunches and limited head definition. Use review/bridle.jpg, canter.jpg, headon.jpg and the films for browser output. Further work should improve the shoulder transition, soften the rider’s joint silhouettes and compare load transfer against independent footage.
