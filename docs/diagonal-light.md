# How the light falls on the footing

The turf and sand both use a small repeating scan and a larger copy turned about 37 degrees. Previously the second copy varied the colour alone. Now the lighting follows the slope of that broad layer too. At very close range it gives way to the existing individual cuttings and grains.

| Camera and light | Grass | Sand |
| --- | --- | --- |
| Daylight, WebGL | [Approach and print](../evidence/circuit/diagonal-light-364/grass0.jpg) | [Approach and print](../evidence/circuit/diagonal-light-364/sand0.jpg) |
| Floodlights, WebGPU | [Approach and print](../evidence/circuit/diagonal-light-364/grass1.jpg) | [Approach and print](../evidence/circuit/diagonal-light-364/sand1.jpg) |

Read down the rows at ticks 750, 790 and 830 of the same schooling trace, then check the low camera by the print at tick 830. The left side uses 0.10.363 and the right uses 0.10.364. Each view is 720 × 406. The trace and the camera are fixed between builds.

## Why the angles matter

The colour coordinates turn in one direction. To return the direction of a slope to the original surface, the shader has to undo the turn. Both renderers use the same angle and subtract the sand scan’s small average bias before rotating. A numerical derivative of a synthetic height field checks direction and scale. WebGL combines the layers after decoding. WebGPU adds the offset in texture space before decoding, so it uses half the numeric factor.

This costs one extra filtered lookup in a texture that is already loaded. No draw, image asset or sampler is added. Performance and the missing-scan path skip the lookup. These tests were made in software Chromium. Hardware frame time and stability at high resolution still need measurement.

For new captures, start the development server, set BASE to its root URL with a trailing slash and set OUT to an empty folder. Run `node tests/ground-light.mjs` on each build. Repeat with `GPU=1` in separate folders. Use `LOW=1` or `FALLBACK=1` for the reduced paths. Run `npx tsx tests/harrow.ts` for surface math and deterministic course wear.

Across the three Follow samples on each surface, the lower-left ground patch changed by 2.46–3.09 RGB codes RMS by day and 1.85–2.26 at night on a 0–255 scale. Mean channel drift stayed below 0.20 codes. Close to the print the same region changed by less than one code RMS. The [recorded samples](../evidence/circuit/diagonal-light-364/measurement.json) are taken from individual browser JPEGs before assembly. They include image compression. This is a small shift in texture contrast.
