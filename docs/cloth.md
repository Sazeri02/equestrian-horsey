# Waving cloth · 0.10.308

A hand flag carries a different colour on each side of a stripe boundary. Each rectangular patch has four private vertices. The same pattern holds for the staff and the larger banner shared by two supporters. For every pair of triangles we can shade the two outer corners separately and reuse the area-weighted normal for the common diagonal. The calculation rounds at the same steps as Three.js when adding to a float buffer. This avoids clearing that buffer, following the index and reading back the same sums for every corner. The last point on each hanging strip no longer computes a bend beyond the edge of the cloth.

## Timing and checks

On this four-vCPU host I compared the previous build and this one in Node 24 with 60 hand flags from five teams and a shared banner. A fixture of 22,912 vertices followed a moving horse and a rail reaction. The position and normal components matched at all 130 samples, seven simulation ticks apart. Alternating the order of the old and new callbacks in 12 pairs of 100 updates after two warm-up pairs gave median costs of 2.090 and 1.431 ms per update, a 31.5% reduction in this fixture. Layout and visibility vary in the actual venues. This measures CPU cloth work alone.

Run `npx tsx tests/press.ts` to compare every waving normal with the original indexed calculation at both detail settings and test the shared corners, bounds, rewinding and response to rail faults. This passed along with TypeScript and the audience tests. The browser checks in `tests/sky-flag-frame.mjs` compare frames with and without visibility selection within this build, including a reverse seek.

All 14 WebGL2 pairs and seven Performance WebGPU pairs matched in Chromium on SwiftShader. A physical GPU timing run is still needed.
