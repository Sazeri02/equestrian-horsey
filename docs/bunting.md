# Printed panels at the rail

[Compare the printed panels](../evidence/circuit/bunting.jpg) in Athens and Rome. The first row shows the prior WebGL 2 view. The next rows show the revised WebGL 2 and WebGPU views. Look between the photographers and the front row of seats for the lettering, the stitched hem and round eyelets. These are compact inspection views on software Chromium.

In the pan at 1:20:25–27 of the long competition upload, the blue, yellow and green panels run just beneath the front railing. The game stretched a narrow strip of print over a taller piece of fabric. The new layout uses the panel proportions to size the print. It also places the folded edges, stitching and fasteners inside the UV margins. The colours and lettering use the game's own artwork.

On compact the six panels share a 1024 × 1056 texture, down from 1536 × 768 in total pixels. Full quality keeps the earlier width and doubles the height to 1536. This adds about 6 MiB to an uncompressed full-quality RGBA8 mip chain. Test memory and flicker under fast camera motion on hardware. The panel shadows on the walkway still use the fixed suspension points.

## Checks

Use BASE for the development URL and OUT for the image folder. Run `node tests/walkway.mjs` and repeat with GPU=1. The rail views cover both long sides and the collecting gate. Run `node tests/rail-crowd.mjs` with a fresh VERSION to check the moving panels and flags, rail release, delayed audience reactions, return to rest and reverse seeks at both detail levels. The Athens test counts 49 printed panels and 44 flags.
