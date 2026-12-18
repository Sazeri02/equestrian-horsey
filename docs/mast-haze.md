# Light around the masts

The sky above the far stand brightens as the camera sweeps past the pole in horse1.mp4 at 6030.8–6033.3. The lamps are already out of shot. In horse2.mp4 at 40.2–42.7 the rider crosses the daytime shadow of a bank. Daylight keeps its current shadows and clear air.

The night banks use a broader, cooler outer gradient on the existing glow sprites, with a compact bright centre, six rays and a softer drop into the sky. The centre sits closer to the lamp faces to limit drift in oblique views. This affects venues that use outdoor night banks. The hall and glass roofs have their own lighting.

## Inspection

Compare [WebGL2](../evidence/circuit/haze-341/ridegl.mp4) and [WebGPU](../evidence/circuit/haze-341/ridegpu.mp4) from the saddle. 0.10.340 is on the left and 0.10.341 on the right. The Performance captures use Thalia on grass under floodlights in Athens Schooling. Contact replay ticks 500–644 by 16, HUD off, 720 × 405 trimmed to 404 lines, at 7.5 samples per second of simulation time. These SwiftShader samples establish appearance at those poses.

Each renderer submitted an extra two triangles and one draw per frame as a wider sprite entered the frustum. About 38,300 pixels in the upper 176 rows changed by over four levels in at least one channel on average. None exceeded that threshold from row 232 down. The glow still uses a flat camera-facing texture. Check for excessive wash close to the masts in the other venues and measure fill cost on hardware.

Type, floodlight and bank ray checks passed. Across the four banks, the texture alpha sampled between rays at 3, 6, 10, 15, 21 and 22.1 metres was 98, 57, 33, 14, 2 and 0. The central rays stayed separate.

The WebGL2 night flow selected Vesper and floodlights, checked all four plans and narrow screens, reached canter in the Attica Marathon, retired and reloaded the saved night ride from the archive. No browser errors were reported.
