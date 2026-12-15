# Grass and sand in the jumping ring · 0.10.19

Compare the approach, landing and turn in [grass](../evidence/circuit/grass-scans.jpg) and [sand](../evidence/circuit/sand-scans.jpg). Each row has 0.10.18 on the left and 0.10.19 on the right. These are Performance frames from Athens Challenge on the grey at ticks 691, 818 and 914.

In the supplied competition clip at 1:20:01.4–1:20:03.3, the footing reads as a fairly quiet expanse in the long shot. The moving shadow of the horse is much clearer than the mowing pattern. In the second upload at 15.6–17.4 s, it is easy to judge the turn from behind as the horse crosses from sun to shade. I reduced the broad stripe contrast and added surface relief closer to the camera. The results still look soft in the distance. The lines on sand need more cross traffic.

## Materials

The four files in `public/footing` are unchanged 1024 × 1024 JPEGs from [Poly Haven](https://polyhaven.com/license), released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The file hashes matched the provider’s metadata at download. Each asset supplies a diffuse and an OpenGL normal map.

* [Grass Ground](https://polyhaven.com/a/grass_ground) by Charlotte Baglioni. [Source metadata](https://api.polyhaven.com/files/grass_ground).
* [Dense Sand](https://polyhaven.com/a/dense_sand) by Dimitrios Savva. [Source metadata](https://api.polyhaven.com/files/dense_sand).

The maps add 3,861,640 bytes to the downloadable pack. The game decodes both pairs at startup and uses one pair per jumping ring. A 1K RGBA pair with mipmaps takes about 10.7 MiB on the GPU, apart from decoded sources and driver overhead. The normal maps use standard Three.js materials. WebGL also blends two differently oriented samples of the diffuse map with the track wear, rail shadows and original surface grain. WebGPU keeps the generated colour layer. If either image in a pair is absent, that surface falls back to generated colour and relief. Pressed sand shares its material with the adjoining floor.

## Living turf

Three overlapping bands keep the dense tufts near the hoof and a lighter scattering out to 4.85 m in Performance and 5.94 m in full detail. Previously the clumps stopped at 1.98 m. The roots stay fixed in the arena as the horse advances. Outer tips sink into the ground and the impression history still controls how the grass springs back. Preserving both material callbacks when batching in software WebGL removed dark flecks on the backs of the blades.

In five Athens frames, Performance submitted 2,538–2,582 clumps with 15,228–15,492 triangles. Cinematic submitted 11,193–11,239 clumps with 156,702–157,346 triangles. Check the extra cost and shimmer on hardware during a whole ride. The counts come from Chromium software WebGL.

## Repeat

Run the Vite server on port 5330. The capture script rides both surfaces, checks clear results and material bindings, seeks through the same fence and checks the radius and instance capacity. The package check expects the built game on port 53918.

```sh
OUT=../compact node tests/footing-views.mjs
RICH=1 OUT=../full node tests/footing-views.mjs
BASE=http://127.0.0.1:53918/?graphics=gl node tests/field-offline.mjs
```
