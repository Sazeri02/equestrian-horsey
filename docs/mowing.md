# Mown turf · 0.10.34

[Two views of the Athens round](../evidence/circuit/green-ride.mp4) · [Matched frames](../evidence/circuit/mowing.jpg)

The comparison puts the previous surface on the left and the revised turf on the right. From top to bottom, the cameras show the Athens combination from behind, Athens at hoof level and Rome from overhead. Each pair uses the same replay tick. The two short motion samples use the actual replay renderer at five simulation ticks per frame. They show different parts of the ride. The file plays at 24 fps and has no audio. This sampling method cannot measure live performance.

## Reference and choices

In horse1.mp4 at 1:28:01.28–1:28:03.30 the grey comes past a blue obstacle and crosses the roof shadow. The change in brightness is much stronger than the small variations in the turf. In horse2.mp4 at 00:11.90–00:13.30 the chase view shows a short, even playing surface. The footage does not resolve individual leaves. Mowing widths, directions and colour are art choices.

The ten venues now have separate mowing directions and widths. The base colour map carries a faint pattern independent of the renderer. WebGL 2 also changes brightness with the angle between the eye and the grass. The worn perimeter shows less of that reflection. The second scan sample has less influence on colour, with finer clumps and fewer broad yellow patches. Sand uses the existing blend.

## Shadows and checks

On the first pass, Cinematic contact shadows made thin blades look like dark pins. The grass now tests depth against the ground and horse but leaves the underlying depth intact for the contact pass. The trade-off is that individual tips can overlap in draw order. The horse still casts onto the grass.

To check the cause, compare the green channel to a 3 × 3 median in the grass-only region x 690–939, y 364–517 of the 960 × 540 Athens Footwork JPEG at tick 860. The count of pixels more than 30 levels darker than the surrounding median was 174 in the prior build and 358 with the revised grass before the depth fix. Disabling the contact pass in the same shot reduced that to 41. The revised depth handling gave 44 with the pass active. The crop is specific to this camera and JPEG encoding.

Chromium used software WebGL 2. Visual checks cover Athens and Rome, with a Cinematic horse and compact scenery. The mowing test checks the geometry of all ten cuts. Distant grass loses fine detail and the sharpest light transitions and tiny dark marks on the coat need review. Native hardware, WebGPU parity and sustained performance remain open.

With the Vite development server on port 5330, run the following commands.

```sh
npx --no-install tsx tests/mowing.ts
FIELD=1 OUT=../grass-comparison node tests/flight-ride.mjs
GRASS=1 OUT=../grass-ride node tests/flight-ride.mjs
```
