# Outer coat at riding distance · 0.10.35

![Bay and grey before on the left and after on the right](../evidence/circuit/coat-fibres.jpg)

The two top rows show the Footwork camera just after the Athens double. The bottom pair show the Portrait lens on the approach to touchdown. The moving reference for the broad coat highlight is the bay in horse1.mp4 around 1:19:58–1:20:00. The individual hairs are an artistic approximation.

When a strand faced away from the camera its lighting normal could turn inward. A dark point then covered the skin highlight. Both sides now use the skin's outward-facing normal in WebGL 2. A translucent layer emphasises grazing angles, keeping a little texture face-on. It tests against the skin without writing a second depth surface. The shader still uses the breathing signal and the geometry retains its joint weights and shoulder and hip motion. This keeps the same 8,333 strands in a single draw. WebGPU uses the material's base opacity without the angle term.

## Isolating strand colour

The test renders each frame with and without the guard hairs and changes nothing else. It counts pixels whose luma drops by more than 20 levels when the hairs are visible. The counts refer to 960 × 540 PNGs, before any cropping or JPEG conversion. Each cell gives the earlier and current counts.

| Mount | Footwork, tick 860 | Portrait, tick 811 | Follow, tick 572 |
| --- | ---: | ---: | ---: |
| Thalia | 158 → 8 | 58 → 7 | 3 → 2 |
| Selene | 170 → 5 | 40 → 0 | 5 → 0 |

For the same Footwork test, pixels more than 20 levels brighter went from 1 to 0 on Thalia and from 5 to 2 on Selene. These figures describe contrast introduced by the hairs in specific views. They cannot establish motion quality. The darker line behind the saddle pad is still visible when the hair layer is hidden and needs a separate investigation. Transparent strands may overlap in draw order. Check the chest and shoulders against bright sky and floodlights on hardware.

## Reproduction

Serve the previous and current versions with Vite. Use the current capture script for both. The measurements used software WebGL 2, a Cinematic horse and compact scenery.

```sh
BASE=http://localhost:5375/ OUT=../earlier COAT=1 node tests/flight-ride.mjs
BASE=http://localhost:5330/ OUT=../current COAT=1 node tests/flight-ride.mjs
python3 tests/coat-compare.py ../earlier ../current
npx --no-install tsx tests/guard.ts
npx --no-install tsx tests/scapula.ts
npx --no-install tsx tests/pelvis.ts
node tests/contact-pass.mjs
```
