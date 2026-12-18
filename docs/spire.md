# Cypresses at the bank

From low on the bank the cypresses at Attica 11 had three distinct tiers, each a long strip stretching up the tree. The new crown has a dark core and a slightly bent tip. Shorter upward sprays overlap around it, with a brighter side and a narrower profile near the top. Each tree retains its position, tint and wind phase. Outdoor show grounds with cypresses use the same shape with their own leaf texture.

[Compare the two crowns](../evidence/circuit/spire-291/bank.mp4) at the same WebGL2 camera position across the water. The previous build is on the left. [Ride past the bank](../evidence/circuit/spire-291/rider.mp4) in the WebGPU Performance view. Both clips preserve elapsed time at reduced sampling rates.

Each cypress now uses 92 triangles in Performance and 162 in full detail. The six WebGL2 samples after reflection setup used the same draw counts as before and added 4,464 to 4,836 triangles across the visible groups. Software rendering cannot establish the cost of overlapping transparent foliage on a physical device. Check the skyline at speed and review the branches against the shaded grandstands. Close inspection still reveals flat leaf clusters.

The grove test checks the profile at four wind phases and bounds both geometry budgets. Reversing the tick reproduces vertex positions. The park and tree shadow tests also pass.
