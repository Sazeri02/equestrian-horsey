# Trackside camera motion · 0.10.54

[Watch the Athens comparison](../evidence/circuit/pan.mp4). The top view is 0.10.53 and the bottom is 0.10.54. Watch the far rail and the crowd behind the rider's sleeve. Both are matching crops from the third Challenge fence, sampled every six simulation ticks and shown at 60% speed. These are 14 frames of Cinematic software WebGL 2 with compact scenery.

In the long competition recording at 1:24:19–1:24:20.8, the camera follows the bay into a rightward run. The crowd streaks behind the rider as the camera pans. The forward water approach in the second video at 0:36–0:39 needs the distant next fence to remain legible. The Follow, Tactical, Rider and Overhead views keep their existing optics. Close-up still uses the portrait focus pass.

## How to check

Choose Cinematic on WebGL 2 and ride in Trackside, Portrait, Footwork or Grandstand. Look across the line of travel. The renderer projects the horse's lateral speed onto the camera's right axis and uses 1/94 second of travel, capped at 10.6 m/s. Up to ten extra samples span a five pixel radius. Conservative depth rejection protects the horse and rider. The exposure is computed from the current pose, so the same frame retains its exposure on pause or rewind. Reduced camera motion disables it. Performance, Balanced and WebGPU keep the previous rendering path.

Run a Vite server on localhost port 5330, then run the following checks.

~~~sh
node tests/pan.mjs
node tests/rider-lens.mjs
PAN=1 COMPACT=1 OUT=../athens-pan node tests/contact-views.mjs
FEW=rome,geneva,paris LENS=track,portrait,approach OUT=../pan-full node tests/contact-views.mjs
~~~

The six synthetic tests cover two shader variants, resizing and a direction reversal. The red foreground stayed unchanged, with no measured red spill into the background. Distant single pixel stripes retained 0.8% to 17.8% of their original contrast. The test also checks camera selection, zero speed and the comfort setting.

Across the Athens sequence, the mean absolute difference in luminance between adjacent horizontal pixels in the stand region (x 752–947, y 204–264 in 960 × 540 JPEGs) fell from 15.91 to 5.41 on a 0–255 scale. Frame to frame change there fell from 35.61 to 25.13. On the horse (x 368–419, y 211–252), horizontal differences were 4.904 and 4.898. These measurements describe this clip only.

## Remaining work

The approximation handles horizontal translation. It does not reconstruct each moving object's velocity or the angular speed of a whip pan. Check turn transitions and rail edges outside this clip. Full scenery was sampled in Rome, Geneva and Paris. Verify the extra texture reads and sustained frame times on a hardware GPU. WebGPU still needs its own pass.
