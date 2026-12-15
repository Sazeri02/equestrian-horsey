# How the fabric bends

![Left leg through takeoff and flight, with views from the opposite side](../evidence/circuit/piping.jpg)

The side view at 83 min 25 s in the long film shows a bright thigh between two darker regions under the coat and inside the boot top. The highlights shift over a tight knee as the rider rises. At that resolution the seams are an interpretation.

Read each row from left to right at ticks 610, 650 and 690 of the Athens Schooling replay. The upper row shows the earlier WebGL 2 model, the middle row the revised version. The last row looks at the other side on WebGPU. Compare the line of the outside seam and the short diagonal creases above the leather. The effect is small in a distant Follow view.

The fabric now gathers near the hip and behind the knee. Extra loops follow the compressed part of the leg, leaving the straighter section of the thigh lighter. Flexion drives the depth of the folds. The outside seam is recessed. The compact model keeps a coarser profile with the revised contact shading. The knee target and boot are unchanged.

- The new breeches test flexes each pair through 111 poses in both settings, comparing reflected vertices and colour, normals and maximum travel over a degree.
- The fit replay checks Schooling in both settings plus contact, dressage, a course trace and cross-country. It checks 19,340 simulation ticks. A separate boot-local check measures zero gap at 108 contact samples. All 30 rewinds reproduced the sampled geometry. Maximum garment movement in one simulation step reached 45.7 mm.
- The inspection views are from software Chromium. Check close occlusion at the knee roll, shading in the indoor halls, and frame cost on hardware. These folds are procedural and do not simulate cloth friction.
