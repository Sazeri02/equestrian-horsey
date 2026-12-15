# Reading the crowd

[Inspect the long side beside the stairs](../evidence/circuit/forearms.jpg). Left shows the earlier figures. The capture uses a fixed WebGL camera in the Athens schooling replay at tick 1270. Notice the bent elbows below the two cameras in the middle rows.

The previous forearms were a few triangles seen side-on. On the full scenery setting, sections oriented along the upper arm and forearm now model the sleeve opening, elbow, wrist and palm. The change affects the batched figures in the stands. Compact scenery and individual articulated figures by the rail keep their existing models.

The first study took 200 triangles per spectator for both arms. The revision takes 96, up from 18 in the earlier release. Across 2,560 occupied seats that is 199,680 more triangles allocated to the tiers, with a total of 679,265. Sections outside the camera or replaced by individual figures are culled. No additional drawing batches are needed. The impact on physical GPUs is unmeasured.

The audience test checks finite positions, normals, attention attributes and triangle areas for 96 figures at each setting. An earlier version moved flag handles by up to 2 mm. The final attachment uses the same pose as the compact hand. The 24 grip comparisons pass within one micrometre. The camera and programme are still simple shapes, hands lack fingers, and the spectators share a small set of poses.

The replay checks on the arm revision counted 2,560 schooling spectators, 618 at dressage and 3,552 in the evening ring at each detail. Idle motion, rail response and seeking passed. The final grip correction was checked separately with the geometry test and two more renders at tick 1270.
