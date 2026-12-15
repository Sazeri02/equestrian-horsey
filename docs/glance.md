# Following the rider

[Watch the WebGPU study](../evidence/circuit/glance.mp4). A test row of eight figures observes a moving target from a fixed position. The camera operators keep their equipment against their faces. The other spectators look across the field and nod at different times. The shot uses the scene meshes on a plain background with a hemisphere light to isolate the motion. It is a diagnostic view.

The previous WebGL material steered the heads through a shader callback that WebGPU skipped. A new node material uses the same signed offsets, facing angles and response phases. The live horse position and replay clock come from the same vector used on WebGL. The geometry turns around the base of each head, with the normal rotated alongside it. This adds no per-frame buffer uploads for individual heads.

Run tests/attention.mjs with BASE pointing to Vite. Use GPU=1 to select WebGPU. At each detail, changing the target direction affected 7,666 pixels on WebGPU and 7,670 on WebGL. Advancing the clock with the target held still changed 6,996 and 6,995 pixels respectively. The lower 135 lines were unchanged by the turn. Returning to tick 720 restored every pixel. A first check left old silhouettes on the transparent test canvas. Clearing it between copies removed that false failure.

The figures still have blocky faces and simple hands. They share a few idle actions. The tests used software rendering and do not cover a physical device or an entire live round.

The ten-frame WebGPU Cinematic Follow check used the schooling replay from the approach through the first jump and a later bend, with compact scenery on the software adapter. It finished without renderer errors. At that distance the spectator motion is subtle.
