# Directional hair on WebGPU

[Watch the head in motion](../evidence/circuit/gpu-coat.mp4) or [inspect the grey](../evidence/circuit/gpu-coat.jpg). In the film the earlier WebGPU version is above the revision. The comparison sheet runs left to right from earlier WebGPU through revised WebGPU to WebGL 2. These close inspection cameras isolate the actual skinned model against a plain background. The two poses show the same eye area from opposite sides in the Athens run.

WebGL hooks in the old material did not execute under the WebGPU renderer. Smooth shading and vertex colours survived but the small strokes disappeared. The WebGPU material now uses Three's node system. It samples the same repeating noise in two directions on the underlying unposed model. Neighbouring samples along the brush direction turn that noise into short strands. The moisture mask changes the value and roughness of the coat with exercise. The lowest detail omits the seven fine samples. No new image download is required.

The camera follows the face through ticks 574–694 in the first schooling effort. Five ticks separate frames. Playback at 16 fps is two thirds speed. Both views come from software WebGPU. This is a visual check of texture attachment during the head movement. It does not establish hardware performance.

To repeat on Vite with the default port used by the review scripts, run these commands.

```
GPU=1 MOUNTS=3 OUT=../grey node tests/eye-views.mjs
OUT=../study node tests/groom-portrait.mjs
node tests/gpu-coat.mjs
```

A repeated pose with the moisture control at 0, 0.76 and 0 produced identical first and last RGB sums on each mesh. The intermediate sum fell 3.74% for the compact bay, 5.37% for the balanced grey and 4.09% for the Cinematic chestnut. This checks the direction and reversibility of the shader response. The values do not measure real sweat saturation.

The two renderers still differ in normal detail, highlights, markings and breathing deformation. Check at sustained riding speed, in shadow, at night and on hardware. Fine strokes may shimmer during a fast turn. The performance impact of extra texture reads on mobile remains unknown.
