# Light beneath the jaw · 0.10.274

[Moving profile](../evidence/circuit/jaw-light-274/profile.mp4) · [WebGL 2 comparison](../evidence/circuit/jaw-light-274/pass1.jpg) · [WebGPU comparison](../evidence/circuit/jaw-light-274/compact.jpg)

The upper row of each comparison shows the previous lighting. Watch the diagonal line from under the earlobe to the underside of the chin. The face had its own model of the helmet shadow. The neck relied on the arena shadow map. Even though the two surfaces had similar normals, the light changed abruptly at their intersection.

The rider now carries the head transform into the neck shader. Both surfaces project the light toward the same visor and crown. A soft grazing reflection crosses the join, then gives way to the original neck lighting toward the stock. The transform updates in place with the rider's pose. The geometry is unchanged.

In horse1.mp4, the profile around 5401 seconds and the turn from 5605 to 5608 show how the helmet shades the rider as the body changes angle. The comparison lenses are much closer. The short clip is a diagnostic view of the balanced lesson at ticks 863–911, every six ticks at 20 fps. These are software renders. Their playback speed carries no information about real-time throughput.

## Check the join

For each column x from 425 to 474 of the original 960 × 540 WebGL 2 JPEGs, take y as the nearest integer to base + 0.79 × (x − 463). In 8-bit PIL greyscale, compare four-pixel vertical differences starting at y − 7 through y + 3. Take the maximum absolute difference per column, then the median across columns. The measurement is local to this particular lens and rider.

| Tick | Base | Earlier | Revised |
| --- | ---: | ---: | ---: |
| 863 | 336 | 10 | 2 |
| 887 | 334 | 8.5 | 2 |
| 911 | 345 | 14 | 1 |

WebGPU used the Performance rider in two views at tick 910. The profile draw reported 31 calls and 803,759 triangles in both builds. TypeScript, peak shader, visor, cover, expression, nape and jaw motion checks passed. The latter tested 443 detailed and 134 compact crossings. The largest normal differences remained 1.76° and 6.00°.

The shadow below the join can still move in coarse steps near the collar. Check the moving neckline and crown from both sides under floodlights. Review on native graphics hardware before judging cost and smoothness.
