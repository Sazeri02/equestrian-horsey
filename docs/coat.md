# Thalia in the light · 0.9.5

## Try the model

Open **review/studio.html** in the extracted review package. The page contains the horse, rider, fonts, WebAssembly module and recorded approach. No server is needed in Firefox with WebGL 2 enabled. If your browser restricts local HTML, serve the review folder on localhost as described in the README. The downloadable game remains a separate, smaller package.

1. Select **Browband**, then **Canter**. Drag to see the continuous leather over the white marking. Move the light to the other side.
2. Select **Hair direction**. The gold arrows follow the comb direction stored at vertices. On the forehead they turn around a whorl. Try **Shoulder** and **Flank** as well. The arrows stay attached when you change the tick.
3. Select **Fore knee** and **Clay sculpt**. Step from **Fold** to **Open** and **Land**. Switch between the full horse and Performance at the same tick. The mesh, anchors and lighting can be examined from several angles.
4. Select **Competition coat** to restore the rider and tack. Use **Stirrup** to check contact on landing or **Side profile** to follow the first two forefoot contacts at ticks 716 and 723.

The slider spans ticks 500 through 795 of a schooling replay. The arrows step one simulation tick, or 1/120 s. With the canvas focused, left and right turn the camera, plus and minus zoom, and Home restores the selected view. Camera controls include touch gestures. Rendering is on demand. The studio removes venue translation and heading so the pair stays centred. It uses a separate light rig and a plain background. Its timings and lighting are unsuitable for gameplay performance claims.

**review/compare.html** works without 3D support. It includes thirteen pairs from the game renderer in Chromium. The last five pairs have an optional directional overlay. Both versions use identical lens positions, targets and ticks. In the isolated views the renderer hides separate eye, face, rider and equipment meshes to expose the body. The arrows show a subset of surface directions. At an occluding contour a projected arrow may overlap a neighbouring surface. The live study depth-tests its lines.

## Data and shader

Both GLBs retain the earlier rest positions, topology and UVs. Standard linear vertex colour holds pigment. tools/groom.py authors two additional normalized unsigned-byte vectors per vertex. The eight bytes per vertex add 320,016 bytes of raw field data on the 40,002-vertex horse and 72,016 bytes on the 9,002-vertex horse.

| Attribute | Components | Interpretation |
| --- | --- | --- |
| _GROOM | RGB | Bind-space tangent direction, encoded from −1 to 1 into 0–255 |
| _GROOM | A | Relative strand length |
| _HIDE | R | Local ambient visibility |
| _HIDE | G | Signed curvature compressed around 0.5 |
| _HIDE | B | Susceptibility to moisture |
| _HIDE | A | Short hair and exposed skin near eyes and muzzle |

The field changes direction at the shoulder, back of the flank and limbs. It spirals about a point slightly off the centre of the forehead. The generator projects each direction onto the tangent plane. tools/audit.mjs limits the stored direction’s absolute dot product with its normal and its unit-length error to 0.007 after quantization. Both checks passed on both levels. The largest observed values were 0.00616 and 0.00658 respectively.

The visibility bake samples 64 directions distributed over the sphere. It uses the outward hemisphere at each vertex, with cosine weighting and nine distances from 25 to 420 mm along each ray. It queries the original implicit sculpture. The result approximates occlusion in the rest pose. It cannot account for the rider, tack or limbs coming together. Convexity comes from normal variation along adjacent edges. The generated fields stay separate from colour. Their small size avoids additional texture fetches for these masks.

web/coat.ts transforms the directions with the same weighted skin matrix as the rest of the body. A short weighted line of seven texture samples follows the strand in undeformed space. A second projection supplies broader variation. The full model uses both. Performance drops the seven-sample layer. Directional edge light, roughness, grain, pore detail, ambient visibility and dampening respond to different parts of the field. The moisture mask combines with fatigue from the simulation. The noise texture has mipmaps. Fine detail uses procedural normal perturbation. A dedicated baked tangent-space normal map and a verified hardware WebGPU version of the detailed layer remain open. Separate eye geometry, eyelashes, mane and tail do not use these body attributes.

## Knee deformation

The 0.9.4 weight solver let some vertices just above the carpus move with the torso. This produced a narrow line of stretched faces at roughly 0.62 m in the standing pose. Extending the band alone pushed the problem higher. The current tools/forehand.py blends a curved weight profile into the existing upper leg and preserves the lower half of the knee transition. The pose, gait timing and collision judge have not changed.

The table reports the percentage of triangles outside 50–150% of their original area. The knee column uses the existing carpal region. The combined column counts each knee and chest triangle once, so shifting a defect into the upper foreleg is visible. See [the sampling method](shoulder.md). Each row compares the earlier build with this one.

| Ride | Full knee | Compact knee | Full combined | Compact combined |
| --- | ---: | ---: | ---: | ---: |
| First vertical | 1.008 → 0.489 | 2.421 → 0.876 | 3.662 → 3.444 | 3.207 → 2.937 |
| Back-rail contact | 1.269 → 0.665 | 3.343 → 1.058 | 5.394 → 5.067 | 4.654 → 4.241 |
| Night course C | 2.060 → 1.561 | 3.735 → 2.003 | 4.712 → 4.481 | 4.156 → 3.879 |
| Water entry | 1.558 → 0.928 | 3.356 → 1.378 | 4.151 → 3.924 | 3.836 → 3.506 |
| Dressage diagonal | 0.144 → 0.000 | 1.152 → 0.000 | 2.921 → 2.897 | 2.667 → 2.503 |

The zero values apply to **19 dressage poses per model**. They mean no sampled knee triangle crossed that threshold. They cannot establish correct anatomy or absence of collisions. At full detail the worst share of leg edges outside the same length limits across 35 first-jump poses fell from 3.04% to 2.84%. On Performance it fell from 2.35% to 2.05%. The individual compact shoulder measure increased from 2.968% to 3.000% in dressage. At the first vertical, compact knee triangles under one fifth of their original area increased from two to nine occurrences. Tiny creases still need work. All four shoe matrices matched exactly in 232 paired poses.

## Bridle

The earlier two half-straps made a visible split against the white forehead marking. web/headstall.ts now carries a single bevelled profile across the centre. The noseband closes around the entire muzzle. The bit ends reach the rings. tests/bridle.ts checks one continuous named piece for each of the four main straps at both levels. It tests nonzero face area, matching edge directions, centreline symmetry and the central cross-section. The largest centreline symmetry residual was below 10⁻¹⁵ m. This checks construction only. The forelock still intersects parts of the trim, the lower jaw lacks independent motion and the leather and saddle fit still need work.

The measurements are in reports/inspected95.log, reports/surface95.log, reports/rig95.log and reports/accept95.log. The raw samples, camera matrices, arrow origins, direction angles and ticks are in review/groom-094.json, groom-095.json, surface-094.json, surface-current.json and skin-comparison.json. See [release commands](release.md) for reproduction.
