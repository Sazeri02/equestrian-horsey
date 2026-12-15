# The moving jaw · 0.10.172

[Watch the turn around the muzzle](../evidence/circuit/lips.mp4) · [Compare the same four poses](../evidence/circuit/lips.jpg)

Watch the third column. Previously a black loop appeared under the jaw in flight. The lower part of the muzzle still took up to 16.5% of its movement from the torso on the full source mesh. The lip line and whiskers followed the head while the chin pulled away.

The jaw now moves with the poll before the breathing and chewing correctives are applied. Rays from inside the jaw locate the crease and individual whisker roots on the selected mesh. The simplified chin has a hard facet, so the centre of the crease sits 6 mm higher there. The ends meet the bit in the same place. The movement of the nose in profile is informed by horse1.mp4 at 1:23:25.4–1:23:26.9. Neither video resolves individual hairs at this range.

## Checks

* In the first Athens Schooling jump I sampled 3,206 Cinematic vertices at x > 1.362 and y < 1.536 m on each tick from 535 to 825. Transforming the skinned points back into head space and comparing with their rest positions gave **101.32 mm maximum movement before** at tick 661 and **0.512 mm now** at tick 535. The remainder includes intended facial motion.
* Run `npx --no-install tsx tests/lips.ts` to check the weights and 401 radial samples along the centreline for each mesh. The maximum inset in the bind pose was 2.48 mm on Performance, 2.38 on Quality and 2.39 on Cinematic, within the 2.9 mm radius. The 42 whisker roots on each detailed mesh landed on the sampled surface. The separate rig surface and bridle tests passed.
* The still rows show previous WebGL 2, current WebGL 2, opposite side WebGPU and simplified WebGL 2. The silent WebGL 2 film follows ticks 550 to 755 at 24 fps. All are offline software renders, with the scenery hidden for inspection. The crease is a separate surface. The mouth remains closed, the bit junction is abrupt and the whiskers do not bend individually. Check head motion, nostril edges and the contact with leather under different lighting.
