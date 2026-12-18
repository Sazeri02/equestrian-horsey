# The hind leg on takeoff · 0.10.348

Watch the chestnut from the side in horse1.mp4 at 6051.55–6057.55 s, then follow the grey from behind in horse2.mp4 at 54.55–58.55 s. As the hock comes forward the skin bunches against the flank. The game could pinch that crease down to a sliver.

In Balanced and Cinematic the existing fold now displaces a small patch on either side of the horse. Eleven mirrored centres have a 26 mm falloff scale. Each centre pulls in three directions as the stifle and hock fold. The offsets taper out above the lower leg. The work is baked into the existing shape targets at model creation, including normals and the short coat. No extra animation pass, joints or changes to foot placement.

## How much compression remains

Each entry counts samples of tested rear edges shorter than 10% of their resting length. An edge can appear in multiple poses. Compare the previous build on the left with this build on the right.

|Thalia test set|Poses per setting|Cinematic|Balanced|Performance|
|---|---:|---:|---:|---:|
|Schooling|132|12 → 6|2 → 0|0 → 0|
|Challenge|198|32 → 26|5 → 5|0 → 0|
|Seven other venues|616|144 → 90|31 → 16|3 → 3|

The last row covers 28 efforts and uses the replay's shoe heading. The first two retain the standard neutral heading test. Run with the WASM build available.

```sh
HAUNCH=1 node tests/strain.mjs > /tmp/school.json
node tests/haunch.mjs > /tmp/challenge.json
node tests/haunch-check.mjs /tmp/school.json /tmp/challenge.json
DETAILED=1 OTHER_VENUES=1 node tests/haunch.mjs
```

I fitted the offsets offline to edge lengths in these sets using bounded least squares with up to 3.4 mm per component. These are regression measurements on the fitting data. Lower hind leg measurements held steady. Overall stifle strain improved only slightly, with Cinematic Challenge RMS going from 16.79% to 16.76%.

## Motion review

[WebGL2](../evidence/circuit/tuck-348/ridegl.mp4) · [WebGPU](../evidence/circuit/tuck-348/ridegpu.mp4)

Previous build left, new build right. Daylight Athens Schooling, deep jump, Thalia, Cinematic horse with reduced scenery. The inspection camera follows the left hind leg from ticks 731 through 803 at six tick intervals. Each image comes from a freshly restored replay pose. The 20 fps clips show simulation time on software renderers. They do not measure real-time performance.

Both passes matched the source ticks, heading, score, draw calls and triangle counts. About 0.32% of WebGL2 pixels and 0.34% of WebGPU pixels changed on average in the cropped frames. The difference is subtle even close up. The junction with the barrel still looks angular on deep tucks. Check underbelly shading and contour on independent mounts, on both leads and on hardware before judging the motion.
