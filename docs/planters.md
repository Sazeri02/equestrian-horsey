# Entrance and fence flowers · 0.10.110

[Compare the Athens gate and a plain wing](../evidence/circuit/planters.jpg). The first row shows 0.10.109. In the second row look at the lip of the pot, the mass of the flowers and the footing below the pot on the right.

The same pot used to be a few straight rods and flat cylinders in the collecting gate, dressage and beside the simpler jumping fences. Each now has a tapered foot, a rolled clay rim, soil, folded leaves, slender stems and clusters of tiny cups in four colours. The plants share a draw with their surroundings. The arena's wear map receives each actual base position after the wing rotates so the contact stays in place beyond the live shadow camera. This contact treatment only applies to jumping rings. The surrounding low border beds are separate and their repetitive petals are still conspicuous.

Run `npx tsx tests/planting.ts` to check eight seeds per detail, normals, dimensions, triangle limits, repeatability and colour after baking. Each pot costs 634 triangles in Performance and 2,976 in full scenery. With BASE pointing at Vite, use `RICH=1 OUT=../plants node tests/planters.mjs` for the WebGL close views and `GPU=1 OUT=../compact node tests/planters.mjs` for compact WebGPU. These are inspection cameras in the game on software adapters. Recheck wind, shadow strength on sand and cost in gameplay on hardware.

The optional browser check in `tests/wing-rails.mjs` still expected fourteen styles in 0.10.109, while the shipped selection and the static check have fifteen. It now checks the names of all fifteen in each detail. All 56 assemblies passed, including 82 separate pole releases and reverse seeks.
