# The first stride back on grass

The shoe previously rotated tufts to match its heading at the instant of contact. Grass now folds in its original bearing. It yields over four simulation ticks on landing and six during an ordinary stride. At release part of the grass springs up quickly. A crease lingers as the rest recovers. The effect is deliberately small at riding distance.

![Hind shoe settling into grass, left to right](../evidence/circuit/yield.jpg)

Schooling ticks 761, 763, 765 and 767 show the first hind support after the fence. Rows show the old and new compact WebGL 2 views followed by the denser WebGPU view. The difference in coverage between those paths is still conspicuous near the ground. The hoof masks much of the grass deformation.

## Checks

- TypeScript and the turf test passed. The three traces cover 926 contacts. In an isolated landing at the centre of the print, remaining height fell from 83% at first contact to 37% two ticks later and 6% after four. Height recovered to 24% after 23 ticks off the ground.
- Both densities matched across 14 forward samples, a reverse pass and fresh restarts. The check hashes active transforms and colours of blades, laid grass and exposed earth, including fractional ticks.
- The browser grass-edge test through Athens Challenge fence seven found zero isolated dark pixels in its six ground strips. Peak brightness above the surrounding pixels stayed below 44 on WebGPU and 42 on WebGL 2.

The renderer now updates even during small movements which the previous cache could skip. There is a CPU cost at walk speed. The software renderer also expands compact grass into vertex buffers on the CPU. Review frame cost on hardware. The blades still compress vertically and need directional flex at the tips.
