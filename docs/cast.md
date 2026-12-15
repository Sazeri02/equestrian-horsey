# Daylight across the course

In horse1.mp4 at 4978.5–4986.5 seconds the bay goes from a rear view into profile. The shadow stays close to the horse along the white rail. The rear camera in horse2.mp4 at 52.4–55.4 keeps the upcoming combination visible. In our riding view the horse had a moving shadow, but the next fence could lose its entire rail shadow as the camera advanced.

The [matched sand views](../evidence/circuit/cast.jpg) show Rome before the change, then the new WebGL 2 and WebGPU captures. The camera is fixed above the course outside the active riding area. The [33-frame Athens approach](../evidence/circuit/cast.mp4) uses Follow on a recorded clear ride at 12 samples per second, ticks 270–590. This diagnostic samples the Cinematic pair with reduced scenery on software WebGL 2, without the interface or the score feed. The blank screen at the right in this recording normally shows the board in play. Additional checks included the follow camera on WebGPU and a partially shaded grass fence in Rome.

The new 1440 × 1920 single-channel map projects actual casting triangles from the wings, cups, rails, timing posts and planting. The live shadow camera takes over across the outer 22 percent of each half-span. Both renderers fade the direct key under the canopy. Paris, the indoor final and floodlit venues retain their existing lighting.

Type checking and the daylight, sun, cover and fence-light tests passed. The projected window matched the directional shadow at 3,360 sampled camera positions, including the reduced 22 m span. The pole test checks initial placement, the ground shadow at rest, a partial rewind during flight and the restored position. The clear-ride images precede the partial rewind fix. No rails fell in those recordings. The earlier build 0.10.155 also passed the full npm test suite.

The footprint is flat. Six centimetres per sample can soften fine shapes and the live transition may remain visible. The moving shadow handles the bounce before the distant map changes to the settled pose. New uploads after a rail falls and performance at full resolution still need hardware checks.
