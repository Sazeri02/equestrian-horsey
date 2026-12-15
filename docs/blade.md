# Thalia over the first fence · 0.10.14

[Watch the four-second comparison](../evidence/circuit/blade.mp4)

Look just ahead of the rider’s knee as the near foreleg comes forward. The skin slides forward below the shoulder blade, then draws back when the foot passes under the chest. The narrow patch of light at the top of the blade moves the other way. The saddle now has a leather panel under the pommel and a broad girth with seams and an open brass buckle.

![Thalia approaching the fence before and after the shoulder and saddle changes](../evidence/circuit/blade.jpg)

The silent clip pairs the previous shoulder and tack on the left with the new ones on the right. Both use the same school replay, fixed lights, tracking camera and Cinematic horse. The left view disables the two new shape controls with the original saddle in place. The 96 frames cover ticks 389 to 864 in steps of five at 24 fps. The first takeoff is at tick 629. The close framing holds the horse in place so you can compare the moving skin with the edge of the girth.

## Reference and implementation

In the uploaded competition film horse1.mp4 around 9:59.9–10:01.5, the bay sweeps the near foreleg under its body and gathers for the fence. The second upload horse2.mp4 at 0:14.1–0:16.55 follows a grey away from the landing into a turn. I used the side view for the sequence of extension and support, and the chase view to check how little of the shoulder remains visible behind the rider. These short passages were sampled at four and three frames per second respectively. Neither gives a reliable measurement of the skin sliding over the blade.

Each foreleg’s inverse kinematics solution drives its own shoulder in the local frame of the rib cage. The stroke eases toward a limit during the jump fold. A pair of relative shapes moves the skin, surface normals and outer hairs. The changes end before the elbow and saddle attachment areas. They leave the physics, hoof contacts, audio triggers, rider pose and 205-joint Cinematic skeleton unchanged.

## Checks and remaining work

The tests exercised all six builds of horse at three quality settings. At full displacement the largest shift of a skin vertex in the rest mesh was 26.05 mm. The smallest measured area ratio was 0.645 and no tested rest triangle reversed. All 8,333 Cinematic hair roots per horse received the matching displacement on both channels. The browser checked 1,311 consecutive ticks of the school replay and five out-of-order seeks. The coat and body weights matched throughout.

For the moving mesh, the table counts edge lengths outside 50–150% of the original model length, summed over 44 poses at each level. A single edge can count in several poses. The checks include balanced and deep stadium approaches and four cross-country samples.

| Quality | Shoulder without glide | With glide | Elbow without glide | With glide |
| --- | ---: | ---: | ---: | ---: |
| Performance | 274 | 275 | 1,308 | 1,308 |
| Balanced | 1,181 | 1,182 | 8,532 | 8,532 |
| Cinematic | 7,003 | 7,110 | 38,556 | 38,559 |

The first version of the glide produced 7,388 shoulder and 38,625 elbow flags in Cinematic. Restricting the effect to the outer shoulder reduced both. The final shoulder result is still 107 flags above the original across 2,546,104 measurements. Review the breast and elbow during the deepest fold, the edge of the girth at full extension and the underside of the belly on each mount. The tack is fitted geometry, with no dynamic leather simulation. Check GPU cost on physical hardware. This comparison uses software WebGL.

To reproduce the checks, run the following with the development server at port 5330. The film script compares the two shoulder settings with the current saddle on both sides.

```sh
npx --no-install tsx tests/scapula.ts
node tests/blade-film.mjs
MUTE_BLADES=1 node tests/strain.mjs > /tmp/stride-muted.json
node tests/strain.mjs > /tmp/stride-enabled.json
OUT=/tmp/stride-glide node tests/blade-film.mjs
```
