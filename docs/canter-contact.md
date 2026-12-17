# Following the bit through the turn · 0.10.234

[Watch the comparison](../evidence/circuit/contact-234/compare.mp4). The previous version is on the left. Watch how the glove moves relative to the last plait as Selene lifts her head. The [before](../evidence/circuit/contact-234/before.jpg) and [after](../evidence/circuit/contact-234/after.jpg) frames show the same turn. [WebGPU view](../evidence/circuit/contact-234/webgpu.jpg).

In horse1.mp4 at 1:29:02.2–1:29:07.7 the view cuts from the front of the bay to the side. The rider keeps the elbows bent on the approach and lets the hands come forward over the fence. At 0:13.5–0:20.5 in horse2.mp4 the rear camera shows the rider staying centred through the turn. That view obscures the gloves. These clips guided the motion. All measurements below come from gameplay.

The old canter tied the hands mainly to the torso. The bit could travel away from the rider without taking up slack. The game now estimates the amount of leather between the ring and the glove from the horse's head carriage, pace, collection and turn. Each hand follows the bit fore and aft and up and down, leaving the lateral steering aid intact. Each shoulder can rotate forward to help the elbow maintain some bend. The rider then takes up the remaining slack with the curve of the rein. The existing jumping motion takes over as the rider prepares. The canter correction returns gradually between 320 and 660 ms after landing. Dressage and cross-country use their existing poses.

## Repeat the comparison

Start separate Vite servers for 0.10.233 and 0.10.234. From the new checkout run the following commands with the appropriate ports.

```sh
mkdir -p ../before ../after
for m in 0 1 2 3 4 5
do
  BASE=http://localhost:5559/ OUT=../before/m$m.json MOUNT=$m node tests/canter-contact.mjs
  BASE=http://localhost:5560/ OUT=../after/m$m.json MOUNT=$m node tests/canter-contact.mjs
done
node tests/compare-canter-contact.mjs ../before ../after
BASE=http://localhost:5560/ node tests/rein-wave.mjs
BASE=http://localhost:5560/ node tests/carriage-motion.mjs
npx --no-install tsx tests/rein.ts
```

Each guided Aegean lines round finished clear. The lightweight rig test samples every tick from 1710 to 2030, then repeats four poses out of order. Both builds match on the recorded ride variables and the position of the bit. Both ends of each strap stayed within a micrometre of their targets. The table isolates ticks 1850–2030, where all six are cantering after the landing release. For each rein the test sums 20 visible mesh segments. Each row reports the larger of the two ranges in length over the interval.

| Mount | Previous range | Current range | Current elbow angles |
| --- | ---: | ---: | ---: |
| Thalia | 109.04 mm | 10.83 mm | 89.7–141.4° |
| Orion | 123.66 mm | 25.17 mm | 88.0–148.1° |
| Sienna | 130.09 mm | 14.73 mm | 90.9–138.6° |
| Selene | 88.19 mm | 9.56 mm | 90.7–130.5° |
| Mistral | 133.22 mm | 32.50 mm | 88.6–148.8° |
| Vesper | 145.97 mm | 23.90 mm | 90.2–145.2° |

Peak hand travel per 120 Hz tick rose from 11.71 to 14.58 mm in this window. Mistral still shows the largest variation in length. Check the hands at higher speeds and on abrupt changes of collection. The model allows the rider to shorten or feed the reins and does not simulate forces on the mouth. A separate test of 22 landings at each of three detail levels found a maximum tick change in visible length of 10.75 mm.

The silent comparison uses the Cinematic 205-joint horse in the Grandstand camera. The game sampled every fifth tick from 1840 to 1980 on software WebGL 2. The crops play at 12 fps for half speed. The WebGPU capture uses the same replay. This offline comparison cannot establish native frame rate.
