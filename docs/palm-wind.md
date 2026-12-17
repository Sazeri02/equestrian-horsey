# Wind at the water jump · 0.10.238

[Watch the fan palms at half speed](../evidence/circuit/palm-238/wind.mp4) · [Approach on WebGL 2](../evidence/circuit/palm-238/approach.jpg) · [Approach on WebGPU](../evidence/circuit/palm-238/gpu.jpg)

In horse1.mp4 around 1:29:23.65–1:29:25.15 the bay comes out of deep shade over a blue pool. When the camera settles, the four palms frame the water. Look at the broken edges on the trunks, the gaps in each fan and the older leaves drooping below the crown. In horse2.mp4 at 00:36.3–00:39.3 the white edges and flags stay visible around the horse, even as the foreground planting leaves the screen. These were the two views I used to judge the new planting.

The [original palms](oasis.md) at the Athens water stayed rigid in the same wind that moved the flower beds. They now use the same arena coordinates and clock as those beds. The stems stay fixed. Each leaf bends more towards the tip, with variation in twist, droop and colour. Overlapping cut leaf bases catch light along the trunk. The low Trackside view continues to hide the trees for a clear view of the hooves.

![Original water bank](../evidence/circuit/palm-238/before.jpg)
![New water bank](../evidence/circuit/palm-238/after.jpg)

## Verification

With a Vite server running, set BASE to its URL including the trailing slash. For the close shot use the first frame of the wind sequence. For the riding views use the Athens Challenge replay with a clean round and the 205-joint mount.

```sh
npx --no-install tsx tests/planting.ts
RICH=1 MOTION=1 OUT=../wind node tests/water-views.mjs
WATER=1 FULL=1 OUT=../gl node tests/ionic-ride.mjs
WATER=1 FULL=1 GPU=1 OUT=../gpu node tests/ionic-ride.mjs
```

The planting test covered 54 water jumps at each detail setting. Six in Athens carried palms. The maximum horizontal tip displacement bound was 70.5 mm at full detail. Allowing for the movement, the minimum lateral clearance over all bank vertices was 14.8 mm. The test checked that switching away and seeking backwards restored the same wind pose.

The largest bank went from 8,588 to 10,236 triangles at full detail and from 3,576 to 4,152 on Performance. Four relative morph targets share the existing draw. The wind sequence uses 19 frames captured every six simulation ticks on WebGL 2 at 640 × 360. Both renderers used SwiftShader. Over seven paired follow shots the mean absolute RGB channel difference ranged from 5.47 to 7.70 on a 0–255 scale after JPEG capture. The two versions differ visibly in shading. There is no measurement of the additional vertex work on a physical GPU.

![Above the takeoff line on WebGPU](../evidence/circuit/palm-238/flight.jpg)

The flags and both white edges are visible on approach. In flight, the rocks still have broad, flat faces. Look for darker wet seams and reflected light in the competition before the next pass. The planting still needs a check for shimmer at speed on a real display.
