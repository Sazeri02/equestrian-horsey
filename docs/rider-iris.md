# Pupil and lid contact · 0.10.251

The lower resolution face showed a staircase inside the pupil and a narrow strip of pale sclera through a blink. In this [comparison](../evidence/circuit/iris-251/eyes.jpg), read across from 0.10.250 WebGL to the new WebGL and WebGPU results. Each column shows the balanced lesson at ticks 430, 448 and 441. The eyes are enlarged for inspection.

The eye patch now supplies the shaded iris colour and extent of the opening to both shaders. The pupil and outer ring use radial distances in eye space, filtered over a pixel. Fine spokes fade with distance. The margins retain the existing lid colour. As the eye closes, the bulge subsides, the lash roots shade the gap and the wet reflection fades out.

[Watch a blink at quarter speed](../evidence/circuit/iris-251/blink.mp4) on the Performance rider. This is a WebGL diagnostic crop of ticks 432–455 inclusive at 30 fps. The [mounted view](../evidence/circuit/iris-251/mounted.jpg) shows the actual Close-up lens at tick 440. These are software renders. Playback speed says nothing about device throughput.

The visor test covers all three riders and both mesh resolutions, including the iris mask and backward seeks. The expression motion check sampled 2,328 poses. The eyelids still frame a curved patch with about 0.38 mm clearance at full closure. At extreme magnification a thin broken edge can remain along the lash line. Check grazing angles, skin grain and native GPU performance next.
