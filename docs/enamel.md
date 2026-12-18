# A rail leaves the cups · 0.10.349

The strike in horse1.mp4 at 5882.2–5884.25 s shows the orange rail coming away from the standards. Compare the rear view over the yellow bars at 58.55–60.05 s in horse2.mp4. Keep the stripes legible from the saddle as the pole passes beneath the horse. The finer surface treatment is an interpretation for close replay shots.

One linear texture per jumping venue supplies lengthwise grain, 164 scuffs concentrated at the ends and a slight loss of paint where the pole sits. Different fence numbers and planes rotate the pattern. Balanced and Cinematic use a 1024 × 96 texture for both colour and relief. Performance uses colour only at 512 × 48. Including mipmaps this takes about 512 KiB or 128 KiB respectively. The texture follows the moving mesh. Fixed lower bars and imitation stone coping retain their previous finish.

## Checks

[WebGL2 in daylight](../evidence/circuit/enamel-349/ridegl.mp4) · [WebGPU under floodlights](../evidence/circuit/enamel-349/ridegpu.mp4)

Previous build left, current build right. A close inspection camera follows the back rail of Athens Schooling fence 2. These software captures use the contact replay with Thalia, Balanced by day and Performance at night. Each clip samples ticks 1259–1343 at six tick intervals and plays at 20 fps. The strike at 1271 and the four faults agree. Position, rotation, heading, score, source tick, draw count and triangle count matched in every pair of frames.

Type checking, the wing geometry tests and the browser pole release tests passed. The added texture seam duplicates vertices. The tests compare position, normal and paint at every indexed triangle corner and bound the texture span across the wrap. The browser checks covered 70 assemblies and 102 independent drops with reverse seeks.

The improvement is mostly visible at close range. At night the compact profile still shows flat segments. Check shimmer in motion, shadow stability and the cost of the shared material on physical hardware. Software replay timings give no frame rate guarantee.
