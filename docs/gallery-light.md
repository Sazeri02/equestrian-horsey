# Light under the stands · 0.10.16

Compare the same view from the riding surface. The earlier build is on the left. The current one is on the right.

[Athens, Aachen, Calgary, Dublin and Rome](../evidence/circuit/gallery-0.jpg) · [Paris, Monaco, Doha, Geneva and London](../evidence/circuit/gallery-5.jpg) · [Measurements](../evidence/circuit/gallery-light.json)

Look under the Athens canopy and along the upper windows in Calgary. Sunlight now stops at the roof and the recessed sections receive cooler reflected light. In Paris, the entire shell wraps over the galleries. Its opaque geometry casts broad shade. The glass still needs a separate transmission model. The night venues use a weaker response so the house lights stay visible.

At venue load, the game projects the fixed shells and grandstand along the key light onto a 256 m square. The WebGL shader compares four nearby depths, then blends the results at the receiving point. This costs a 2 MiB texture in Performance and 4.5 MiB at full detail, plus temporary CPU storage. The moving light still handles the horse and nearby objects. The floor, crowd and trees retain their separate lighting models. WebGPU only uses the coarser tint stored in vertex colours. Check that path on hardware before accepting visual parity.

## Repeating the comparison

Run Vite on port 5330. With the same tests/gallery-light.mjs in both revisions, set OUT to a prior directory for 0.10.15 and a current directory for 0.10.16. Save stdout in old.log and new.log alongside the directories. Pass the parent folder to python3 tests/gallery-report.py. The comparison measures the fraction of JPEG pixels whose 8-bit luminance changed by at least eight levels. It measures the visible extent of the change, without judging its quality. Both views must use the same camera, viewport and profile.

All ten paired 1104 × 624 Performance views kept identical draw counts and rendered triangle counts. Additional Cinematic captures covered Athens, Paris, Monaco and Geneva. These are fixed views rendered with Chromium software WebGL. They cannot establish frame time on a gaming GPU. Test during turns and in replay on real hardware, including the dark galleries, reflective windows and moving shadow edges.
