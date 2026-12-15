# The rider over the fence · 0.10.31

[Follow the same Athens jump from the rider and trackside cameras](../evidence/circuit/neck-ride.mp4)

![Paired profiles at rest and leaning forward, earlier game on the left](../evidence/circuit/jaw.jpg)

The left column shows 0.10.30. On the right, the eyebrows have individual hairs that follow the skin as the rider focuses. A wider, curved lower lid fades into the cheek. The neck uses the changing angle of the jaw to pick up the direction and colour of the light. The skull and neck remain separate meshes. The angle of the jaw is still visible, particularly in the light under the ear.

## What to look for

The real rider in horse1.mp4 at 1:19:58.96–1:20:00.38 keeps looking ahead as the shoulders follow the neck and the hips open. The view from behind in horse2.mp4 at 0:13.1–0:14.9 shows the change in the silhouette of the jacket on landing. Neither view resolves individual facial features. The face design is original.

The two panels in the film follow the same 36 instants at 24 samples per second, beginning a quarter second before takeoff at fence three. The head is level through much of the fold, the eye narrows and the rider opens up quickly before the forefeet land. Look at the abrupt return of the chest, the dark band beneath the jaw in direct sun and the very low tail carriage compared with the bay in the competition. The helmet strap, hair and skin still need material work. These silent replays use software WebGL 2 and simplified scenery. They do not measure live frame rate.

## Where the surfaces meet

At eleven poses of the schooling lesson, a ray along each neck meridian first finds the underside of the head. A second ray follows the bent mesh edge, comparing the interpolated normal of the neck against the face at the crossing. The sample excludes the front of the chin, upper head and centre line. Values are in degrees for the first rider.

| Detail | Crossings | Median before | Median now | 90th percentile now | Maximum now |
| --- | ---: | ---: | ---: | ---: | ---: |
| Full | 135 | 51.83 | 0.61 | 1.87 | 3.48 |
| Performance | 104 | 51.04 | 1.65 | 3.90 | 7.45 |

The first attempt stopped blending near the underside of the chin and left a 54° error at tick 746. Extending the gradient below the last stable section reduced this error. Surface normals alone do not account for differences in pigment, cast shadows or the rim light on skin. The separate expression and anchor check exercised 2,328 poses across two levels of detail with zero drift on the sampled reverse seeks. The brow texture replaces one draw call and 3,840 triangles on the full rider, or 1,440 on Performance. It adds a 1024 × 128 RGBA texture at full detail, half the width and height on Performance.

With the development server on port 5330, run the following from the source directory.

```sh
node tests/jaw-motion.mjs
node tests/expression-motion.mjs
npx --no-install tsx tests/expression.ts
npx --no-install tsx tests/visor.ts
EARS=1 OUT=../face node tests/face-views.mjs
RIDER=1 OUT=../ride node tests/flight-ride.mjs
```

The profile images were taken before neutralising the outer rows of the brow texture to prevent a one-step tint at the border. The dual-camera replay uses the final texture.
