# Under the helmet · 0.10.30

![Rider profiles in the same replay before and after the change](../evidence/circuit/ear.jpg)

The left column shows 0.10.29. The right shows 0.10.30. All views use the in-game riders in the schooling replay. They include both sides, the compact model and the forward jump posture. These deliberately close lenses expose problems that can disappear at normal riding distance.

The previous ear had a separate dark disc, a tube around the edge and a ball at the bottom. At the rider camera distance they read as separate pieces. Each ear now has one closed surface with a folded rim, an inner ridge and a recessed bowl. It takes the rider's complexion and lighting. The lower helmet strap curves beneath the lobe. Short locks sweep behind the ear and the bun sits higher on the nape to clear the collar in a forward seat.

The head and ear share a draw call, with separate mesh topology where they meet. The ear has 3,072 triangles per side at full detail and 864 on Performance. The compact surface loses some of the ridge and strand detail. The strap and lining need more material variation, the hair still forms visible groups, and the angle between the neck and jaw can produce a hard line. The skin and eyes remain stylised in close views.

## Repeat the checks

- Run `npx --no-install tsx tests/auricle.ts` for closed edges, triangle area, orientation and matching left and right depths on three riders at both resolutions.
- Run `tests/expression.ts` and `tests/visor.ts` with the same runner to check facial deformation, blinks and replay seeks.
- With Vite on port 5330, run `EARS=1 OUT=../profiles node tests/face-views.mjs`. Compare the same frames with a checkout of the preceding game using the new camera script and the prior server URL in `BASE`.
- Check the third rider at tick 674. The first hair revision left short strands projecting across the neck when folded over the horse. The final wrap follows the surface of the bun.

The comparisons use Chromium's software WebGL 2 path. They do not assess performance or appearance on a hardware renderer.
