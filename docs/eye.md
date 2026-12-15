# Horse eyes in profile · 0.10.24

![The old and revised eyes on a bay, a grey and the bay blinking](../evidence/circuit/eye.jpg)

The left column is 0.10.23. The right column shows the new geometry. These are matched close-ups of the three-dimensional horse in the Athens replay, with the scenery hidden and the arena lighting retained. The bottom row shows the blink at tick 135. These images magnify the eyes well beyond their size in the riding camera.

The highest point of the opening moves toward the ear and the inner corner tapers towards the nose. The lens sits seven millimetres deeper at its centre in the local model. The iris tint follows the horse. The upper lid shades the reflection. Each upper lid carries 48 tapered lashes on the full model and 19 on the light model. The ribbons share the lid geometry and follow two intermediate stages of motion from open to half shut to closed.

## Checks and remaining work

The contact test sampled both eyes, both detail levels and all six horses at 101 amounts of closure. Across 72,720 pairs of lid-edge points it found no crossed edges and measured zero separation at the corners and full closure. Minimum clearance of the moving edge above the mathematical cornea was 0.925 mm. This checks the rim only. It cannot rule out intersections elsewhere. The lower lid still has a distinct border at extreme enlargement and the iris does not yet react to changes in exposure. The two supplied videos are too wide to establish individual lash shape.

Run these with the development server on port 5330.

```sh
node tests/eye-contact.mjs
OUT=../eye-views node tests/eye-views.mjs
node tests/rig-motion.mjs
```
