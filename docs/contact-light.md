# Light at the point of contact · 0.10.25

[Full trackside frame](../evidence/circuit/contact-track.jpg)

![Trackside, landing and portrait before on the left and after on the right](../evidence/circuit/contact-pairs.jpg)

Look under the thigh, under the edge of the saddle cloth and between the folded forelegs. These are matched crops of the same Athens round. The left column shows 0.10.24. The right shows 0.10.25. The new render target also changes the way the browser resolves antialiased edges, particularly on distant rails and individual blades of grass.

In Cinematic on WebGL 2 the renderer estimates how much light reaches a point using twenty depth samples around it. Camera-space reconstruction places the shadow in metres and accounts for off-centre framing. The shadow fades with distance. The previous frame has no influence, so a replay seek and a live camera cut have the same history. Off-screen geometry contributes nothing. This can leave abrupt changes near the edge of the picture. Thin blades and reins can still shimmer.

The full path uses a multisampled colour and depth target and one extra full-screen draw. The software path with simplified scenery shares the existing edge pass and uses single-sample depth. The cost depends on resolution. Frame times on a discrete graphics card are unverified. Other quality settings and WebGPU retain their previous lighting.

## Checks

The test renders a neutral sloping plane and a cube of the same colour, first with multisampling and then with software smoothing. The first implementation darkened the outside pixel by up to 37 levels because a clamped depth sample gave a false surface normal. Skipping that border removed the error. At 384 × 256 and 576 × 384 the plane stayed at level 171 throughout. The strongest shadow lowered the red channel by 57. After a change to the near plane and a return to the original camera, zero red-channel values changed. Resizing back to 384 pixels restored the original counts.

On Chromium software WebGL the six camera checks covered approaches, jumps, landings, portraits, the rider’s face and overheads in Athens, Rome and Geneva. Each ride used a clear Challenge replay. The initial three-venue comparison preceded the one-pixel fix. Athens was repeated with both scenery settings after that fix.

With Vite on port 5330, run the following from the project root.

```sh
node tests/contact-pass.mjs
OUT=../full-contact node tests/contact-views.mjs
COMPACT=1 FEW=athens OUT=../compact-contact node tests/contact-views.mjs
```
