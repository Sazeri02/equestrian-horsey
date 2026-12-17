# A closer fit under the chin · 0.10.275

[Watch the rider recover](../evidence/circuit/stock-275/stock.mp4) · [Previous detail](../evidence/circuit/stock-275/prev.jpg) · [Current detail](../evidence/circuit/stock-275/third.jpg) · [Performance WebGPU](../evidence/circuit/stock-275/gpu.jpg)

At 5595–5598 seconds of horse1.mp4, a narrow white line of cloth stays visible against the red jacket as the rider turns. In horse2.mp4 at 7.6–11.6 seconds the rider is mostly seen from behind. The change is easiest to see in Close-up. Look below the chin as the rider comes upright. In the old version, on the left, the pleats broke through the band. The right side shows a deeper overlap, a folded knot, turned lapel edges and a curved brass pin with both ends set into the fabric.

The WebGL 2 clip pairs crops of the same seven Athens Schooling poses, ticks 689 to 761 at 12-tick intervals, played at half speed. The detailed rider adds 2,224 submitted triangles and no draw calls at these positions. The stills use inspection lenses at tick 910. Both renderers ran in Chromium with software graphics. The knot still shows facets at Performance detail. The seam from the lapel to the round shoulder cap needs work.

The stock test casts rays through 33 points along the bar and checks that the tips sink at least 2 mm into the shirt and that the centre clears the fabric. It also checks for degenerate geometry and repeatable bending on both model tiers. The motion test measures hair clearance against the collar plane. Neither test checks every layer of fabric against every other layer.

TypeScript and the stock, habit, sleeve and back tests passed. The two-site motion run covered 42 jumps and 6,071 checked poses with zero faults and a minimum hair clearance of 1.86 mm.
