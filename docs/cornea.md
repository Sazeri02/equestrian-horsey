# Light under the upper eyelid · 0.10.109

[Compare both eyes and a blink](../evidence/circuit/cornea.jpg)

The upper strip shows the previous WebGPU replay. In the lower strip, look at the pale band across the upper iris and how it disappears as the eyelashes descend. The last two panels look across from the opposite side. The highlight moves as the poll rotates. It can be quite faint at grazing angles.

The earlier WebGPU surface used the physical material and iris map but skipped the upper lid shading used by WebGL. A new node material uses the same eyelid curve, a broad cool reflection of the sky and a directional highlight. The canopy shader preserves these contributions when applying the venue tint. The sky is approximated from the reflected direction. This still needs testing against a real environment capture in the enclosed venues and at night.

With BASE pointing to Vite, run `GPU=1 MOUNTS=0 OUT=../eyes node tests/eye-views.mjs` and `node tests/eye-contact.mjs`. The second check samples 72,720 positions across six horses, both mesh settings and both eyes. The corners and closed edges matched, the upper rim never crossed the lower rim and the minimum separation from the lens surface was 0.925 mm. The images come from an isolated Athens replay on software WebGPU.
