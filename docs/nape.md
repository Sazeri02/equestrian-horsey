# The shadow below the chin

The moving helmet exposed a dark, nearly horizontal band around the rider’s neck. Disabling shadow reception did not remove it. The neck was being shaded using a cross-section of the tip of the chin, even several centimetres behind that tip. Some normals ended up pointing nearly straight down.

Project toward the jaw in skull coordinates before using its gradient. The correction tapers over 44 mm and stops after four steps at most. The underlying mesh, skin colour, cameras and lights are unchanged.

![Top row previous WebGL 2, middle corrected WebGL 2, bottom corrected WebGPU](../evidence/circuit/nape.jpg)

Crops of the Athens Schooling replay at ticks 635, 675, 695 and 1815, from approach through the jump and later turn. Same Cinematic rider on SwiftShader, with reduced WebGL 2 scenery. The upper neck now rolls into shade. There is still a strong edge directly under the chin and the two paths light the face differently under the helmet.

Run `node tests/nape.mjs` with BASE pointing to the local development server. Every tick in 550–770 and 1790–2010 is posed for each rider and detail setting. Measure local shading angles on the sides below the jaw, excluding the gap between replay windows. The table takes the worst rider in each column. Angles are degrees, with one tick equal to 1/120 s.

| Mesh | Adjacent rings p95 | Adjacent peak | Per tick p99 | Per tick peak |
| --- | ---: | ---: | ---: | ---: |
| Cinematic before | 29.45 | 48.38 | 16.00 | 88.72 |
| Cinematic now | 10.64 | 20.71 | 2.84 | 13.64 |
| Performance before | 80.86 | 110.97 | 16.46 | 88.95 |
| Performance now | 34.14 | 61.63 | 2.72 | 11.24 |

The independent jaw-motion ray test found peak differences of 1.76° over 453 crossings on Cinematic and 6.00° over 137 on Performance. These tests cover a limited replay. The coarser neck still changes slope quickly between rings. Review more head rotations and harsher light on hardware before accepting the portrait.
