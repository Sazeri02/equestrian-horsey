# The return behind the Athens boards

At 4954.4–4955.4 s in horse1.mp4 the camera follows the pair out of the shade with a low planted strip running between the blue base of the screen and the judging room. The finish close-up follows almost immediately. In horse2.mp4 at 49.3–52.4 s the same end is visible on the approach to the combination. These views inform scale and contrast. The bed construction, materials and plants are original interpretations.

[Stair and bank comparison](../evidence/circuit/terracing.jpg) shows the old and new compact WebGL 2 view from the same point, followed by full WebGPU scenery and the WebGL 2 Cinematic replay at tick 848. The first three are inspection cameras. The bottom view includes the live arena screen and results.

The stair treads used to disappear into the slope. The bank now dips locally along each staircase and the treads have deeper risers, pale edges and side walls. The two upper beds on each side of the judging room have solid foundations and darker mortar between stone courses. The low apron planters share their construction. Hedge colour follows height, and each leaf or flower spray starts on a sampled triangle of the mound. The gallery no longer contains hidden upper beds.

Run the bank test with `npx tsx tests/bank.ts`. At each scenery setting it casts 1,440 rays across three flights of 32 steps, then checks foliage position, tint, normals, aisle clearance and merged geometry. Minimum distance from tread height to earth was 0.348 m in compact and 0.357 m at full detail. The 17 planted beds including masonry cost 18,976 and 32,472 triangles respectively. Their colours merge into the existing timing-end batches.

The timing-end replay test covers a grass round, camera restoration, stepping back from another angle, a different venue without a relay and floodlit sand. Both captures of the same tick must agree within each lighting setup. These tests use Chromium software rendering. Dynamic shadowing on the masonry, the vegetation beyond the bank, movement at the new leaf tips and hardware frame cost remain open. The timing end is specific to Athens.
