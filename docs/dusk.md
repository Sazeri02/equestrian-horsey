# Above the floodlights · 0.10.317

[WebGL 2](../evidence/circuit/dusk-317/gl.mp4) · [WebGPU](../evidence/circuit/dusk-317/gpu.mp4)

In the low tracking shot at 5782.7–5785.7 seconds of horse1.mp4, the camera swings past the floodlights. White light spreads around the lamps while the sky between them falls away quickly to a dark blue. The wide approach at 37.5–41.5 seconds of horse2.mp4 gives a riding perspective on the distance between the ears, the wings and the roofline. It was filmed in daylight.

The previous Athens night sky treated a single shadow direction as a light source for the entire cloud layer. This produced bright pink patches well above the stands. The dome now uses diffuse light from the ring, falling off with elevation. Direct glare stays on the four towers. The ground, shadow lights, moon and reflections keep their previous settings.

These comparisons show the old view above the new one. They cover the upper 230 lines of the saddle camera in the first Schooling replay, revision 14 under floodlights, ticks 585 to 717 every 12 ticks. Playback is at the simulated speed, 10 fps. Both paths used Performance mode at 720 × 405 in software Chromium. This is an offline replay sample. It cannot establish frame pacing on hardware.

In the 1,536-pixel sky texture at 15 degrees above the horizon, the mean red, green and blue levels changed from 33, 35, 56 to 19, 30, 46. This is a visual interpretation of the video. The new tests cover the longitude seam, change with elevation and independence from the shadow axis. Type checking, weather, sky probe, floodlights and bank ray tests passed. Check the gradient on a larger display and follow the halo when a flag partly covers the lamp.

For all 24 paired frames, rows 210 through 404 of the original PNGs matched exactly. Reported draw calls and submitted triangles were identical before and after on each renderer. These figures include the arena and the horse. The revised gradient requires no extra layer at draw time.
