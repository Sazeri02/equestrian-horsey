# Three rider profiles · 0.10.140

![The same rider from three angles before and after sculpting](../evidence/circuit/profile.jpg)

The upper row is 0.10.139. The new lower row follows the bridge down to the nose tip, then the curve of the lips back to the jaw. The nostrils are now recesses with shaded inner rims in the moving face mesh. The old separate dark inserts made them look painted on. The three riders have different nasal bridges, cheek volumes, lips and chin depths.

These are diagnostic crops of the same starting pose on WebGL 2, with a fixed inspection camera. I also checked all three riders from the side at an angle, the first rider folding forward and the in-game Close-up camera on WebGPU at ticks 0 and 748. Both renderers used software adapters. These are original synthetic faces. Neither supplied video resolves enough facial detail to establish individual proportions.

## Checks and next work

The six combinations of rider and mesh detail passed the expression, visor, ear and gaze tests. Across the sampled expressions peak displacement stayed below 3.23 mm. Normal agreement with the resting face stayed above 0.945. In the moving jaw test the largest angle between the intersecting skin normals was 3.36° or less at full detail and 5.37° or less in compact mode. This measures the join with the neck. It does not establish that the face moves naturally.

The eyes still look too wide and uniform under the visor. Look for a hard line at the lower eyelid, a very smooth patch beside the mouth and visible steps under the chin strap in side views. Review in changing light during a continuous round.
