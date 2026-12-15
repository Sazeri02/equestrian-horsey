# Around the stands · 0.10.26

![The same stand at the same time in the previous and current versions](../evidence/circuit/grandstand-faces.jpg)

The upper frame shows 0.10.25, the lower frame 0.10.26. Both use the same Athens schooling replay at tick 1270. Look at the row behind the front rail, then follow the aisle up to the waving flags. The rider is hidden in this study.

Each of the eight seated body designs can now take three head designs and three shirt colours. Headwear, hair, glasses and facial hair vary. The same head choice persists in the simplified rows. The nearest figures have more detailed eyes, collars, noses and ears. There are 24 distinct head meshes and 72 possible combinations with shirts. The spectators still share eight base builds and arm poses. Longer hair, noses and sunglasses have simpler shapes in distant rows.

The added heads can cost up to sixteen more draw calls when many front-row figures are close to the rider. Each batch reserves space only for seats that use that head. Height, build, seat position, camera tracking, crowd reaction timing and the rider’s score are unchanged.

## Checks

The appearance test fills a block with all 72 combinations, switches to the distant representation and returns to the original tick. It checks mesh hashes, instance counts and the restored transforms at both detail levels. The press test checks 18 lenses and the attachment of three hand flags. The rail replay checks that the crowd leans after a fault, settles and returns to the same poses after a backwards seek. All passed.

```sh
npx tsx tests/spectator.ts
npx tsx tests/tier-range.ts
npx tsx tests/press.ts
BASE=http://localhost:5330/ VERSION=126final node tests/rail-crowd.mjs
```
