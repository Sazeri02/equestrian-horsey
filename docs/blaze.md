# A star, a blaze and a snip · 0.10.107

[Compare the four heads](../evidence/circuit/blaze.jpg)

Read across from Thalia to Sienna, Vesper and Selene. The first row is the old WebGPU material, followed by the new WebGPU version and WebGL. The last row shows the revised WebGPU faces during the jump. The camera tracks the head to isolate the surface. The neutral background is part of the test scene.

There were two problems. The original bay sculpt carries a pale patch in its vertex colours. Reusing it for every horse left a star on the other mounts. Their private mesh copies now replace that pigment on the forehead before the rest of the coat is tinted. The WebGPU material also skipped the code that gave each horse its own facial pattern. It now layers white hair over the coloured base, following the poll as it moves. Look for the small star on Thalia, the twisting stripe down Sienna’s nose and the offset snip below Vesper’s noseband. Selene keeps her grey face.

On WebGPU the shoulder and quarters now catch more light. At the two higher detail settings, the direction of the comb is projected through the moving skin to vary the surface normal. Lighting under the jaw and barrel uses the occlusion stored in the mesh. This is still a surface approximation. The hair silhouette, sheen under floodlights, reflections on the eyes and movement of the nostril rim need review, especially on a physical graphics adapter.

## Checks

Run `npx tsx tests/colours.ts` to check all six source tints, socks and tails. It now also checks for the inherited star on the darker coats. Set BASE to the Vite server and run `GPU=1 BLAZE=1 MOUNTS=0,2,5,3 OUT=../heads node tests/eye-views.mjs`. Omit GPU for WebGL. The samples use ticks 35, 745 and 800 of the same Athens Challenge line. The gallery uses 35 and 745. Run `node tests/gpu-coat.mjs` for repeat lighting and wetness on three mesh settings. The captures use software rendering.
