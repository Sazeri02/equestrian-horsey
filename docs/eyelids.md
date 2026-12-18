# The rider's eyes through landing · 0.10.321

[Matched WebGL2 crops](../evidence/circuit/eyelids-321/lids.mp4) · [WebGPU close camera](../evidence/circuit/eyelids-321/gpu.mp4)

Watch the lower edge of the iris as Marcus passes the first Schooling fence. The left crop uses 0.10.320 and the right uses 0.10.321. The WebGPU clip shows the full frame with the latest expression. Both follow the Cinematic rider through ticks 711–781 in steps of seven, played at half speed. The horse touches down at 723.

The long upload shows a concentrated look under a low helmet at 5844.9–5850.2 s. The eyelids are hard to resolve there. The following timing and amounts are authored choices. The rider narrows both eyes with speed. The lower rim lifts more than the upper rim drops, slightly more on the right side. The stronger movement begins 200 ms before contact, holds through 190 ms after contact and eases back by 520 ms. The existing [gaze and blink](eyeline.md) stay independent. The lids meet at their original seam during full closure.

## Checks

In tests/visor.ts the centre gap 170 ms after touchdown at 7.2 m/s ranged from 7.41 to 7.93 mm. Over the sampled landing the largest change was 0.114 mm or less per simulation tick. Both eye meshes on all three riders returned to the same sample after the seek. The tests also exercise full blinks at rest, ordered lid rows and the visible iris. TypeScript, eyeline, facial mesh and helmet peak checks passed.

On the matched WebGL2 captures all changes greater than three code values lay within the eye region. The render counts and face morph weights agreed. Inspect from the opposite side and from below the brim in sunlight. The cheek skin below the moving lid still follows the broader facial expression.
