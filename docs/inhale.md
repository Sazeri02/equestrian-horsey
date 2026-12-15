# Rib movement on WebGPU · 0.10.120

[Compare the breathing extremes](../evidence/circuit/inhale.jpg). From the top, Performance, regular and Cinematic. Look at the line of the belly just behind the girth. The inspection camera exaggerates its size on screen. The movement is deliberately small.

The WebGL coat has a breathing displacement in its vertex shader. WebGPU skipped it, although the corrective joints of the Cinematic body already moved the flanks. The WebGPU version now includes the same expansion as a relative shape on the skin and each outer hair, with a corresponding surface normal adjustment. The rig applies it before skinning, using the breath signal already shared with the nostrils and sound. It does not change the number of joints.

Run tests/ribcage.ts with tsx. At six amplitudes on six mounts, all 299,988 checked roots stayed on the source vertices under test rotations of the pelvis and shoulder. Peak displacement of the added shape from rest measured 7.31 mm. The surface normal change approximates the first derivative of the expansion. The shape adds two three-component float arrays, about 4.8 MB on the largest combined mesh before renderer packing. Measure the actual GPU allocation and cost on a target device.

Run tests/inhale.mjs with Node against Vite using BASE. Each WebGPU inspection view holds the rest of the pose fixed. Sweeping the breath from −1 to +1 and back changes the image on all three settings and restores the original pixels exactly. Ten more Cinematic WebGPU frames showed the gallop transition. All graphics checks used software rendering. This does not measure live hardware speed or confirm motion under every saddle. The leather girth is still fixed to the trunk and the loading near the rider's heel needs a closer look.
