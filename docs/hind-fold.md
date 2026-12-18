# Inside the hind leg · 0.10.331

[WebGL2 comparison](../evidence/circuit/hind-fold-331/gl.mp4) · [WebGPU comparison](../evidence/circuit/hind-fold-331/gpu.mp4)

At 5983.55–5984.55 seconds in horse1.mp4 the bay's trailing legs unfold during the landing. At 55.3–59.3 in horse2.mp4 the grey changes from a tuck to a push and back again. Watch where the inner thigh meets the narrower leg. In the Performance mesh a few edges nearly disappeared during that fold.

The compact horse now has less relief right at the seam. Twelve smooth regions on each side adjust the skin in response to the existing hip and hock IK angles. The displacements and normal corrections are built with the horse. The update uses the same two morph weights as before. It adds no per-frame solver and leaves the hoof targets alone.

## Measured strain

Each count represents an edge in one sampled pose. Collapse means less than 10% of resting length anywhere in the measured region. Other columns cover the stifle, with the root mean square of the fractional length change reported as a percentage. Values compare 0.10.330 with 0.10.331.

| Performance sample | Poses | Collapses | Below half length | Above 1.5 times length | RMS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Schooling, both leads | 132 | 2 → 0 | 1,136 → 1,072 | 898 → 896 | 13.621 → 13.539 |
| Challenge, Athens, Rome and Doha | 198 | 2 → 0 | 3,976 → 3,699 | 10,726 → 10,735 | 16.344 → 16.312 |
| Seven other Challenge venues | 616 | 11 → 3 | 12,478 → 11,638 | 35,517 → 35,349 | 16.569 → 16.537 |

The first two sets informed the coefficients. The third uses four different jump indices and samples five ticks later on the grid. I checked it during selection. Three collapses remain there, and nine more samples exceed 1.5 times length in the first Challenge group. The lower hind leg passed the existing limits. The detailed meshes are unchanged. Cinematic still has 12 and 32 severe compressions in the first two sets and Balanced has 2 and 5. Work on the outer hamstring silhouette and inspect those detailed meshes next.

With the development server running, from the project root run

```sh
export BASE=http://127.0.0.1:5173/
HAUNCH=1 node tests/strain.mjs > ../school.json
node tests/haunch.mjs > ../challenge.json
node tests/haunch-check.mjs ../school.json ../challenge.json
OTHER_VENUES=1 node tests/haunch.mjs > ../other.json
```

Both movies pair the earlier build on the left with the revision on the right. The Trackside camera resets at each of 19 samples of the deep Schooling lesson, ticks 731–875 every eight ticks at 120 Hz. Draw counts, triangle counts, score, source and heading matched in each pair. These are 320 × 256 crops of 720 × 405 Performance captures using software rendering. The correction is very local and easily lost to video compression. Use the mesh checks above to assess the fold.
