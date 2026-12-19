# Athens at landing · 0.10.362

Compare the bay and rider over fence 11 of the Athens Challenge. In the first three clips, the left side is 0.10.361 and the right is 0.10.362. The top row shows WebGL 2 in daylight and the bottom shows WebGPU under floodlights. The cameras move with the pair, with the environment hidden to isolate the moving edges.

| Look for | Motion | Still |
| --- | --- | --- |
| The small reflection under the visor as the eyes turn | [Look ahead](../evidence/circuit/landing-light-362/eye.mp4) | [Face](../evidence/circuit/landing-light-362/eye.jpg) |
| Where the upper lip meets the mouthpiece as the jaw opens | [Mouth](../evidence/circuit/landing-light-362/bit.mp4) | [Bit](../evidence/circuit/landing-light-362/bit.jpg) |
| The outer hair settling a little later than the heavy centre | [Tail](../evidence/circuit/landing-light-362/tail.mp4) | [Hindquarters](../evidence/circuit/landing-light-362/tail.jpg) |

## What moves

The bright spot in each eye follows the gaze along a shorter arc than the pupil. The model uses an 11.9 mm globe and a 7.8 mm corneal radius. The eyelid masks the filtered reflection. This is a single opening relative to the head. Individual lighting banks still need a world-space treatment. The change is small, even in close-up. The face still needs work around the lips, nose and cheeks.

The upper lip rolls as the mouth takes contact. The farthest sampled gap from the crease to the **axis** of the mouthpiece is 0.42 mm. The smallest sampled clearance from the jaw is 0.13 mm. These are geometric checks against a line and a moving surface. The test does not cover the full bit solid or all the extra upper lip and nostril motions on Cinematic. Inspect the mouth in a tight turn and in a longer chewing sequence.

At 6 m/s in the isolated landing test, the middle 80% of the locks near the tip span 250 mm on the compact model and 253 mm on the detailed model 350 ms after contact. The previous spans were 163 and 193 mm. The lighter hair fans out, then settles back onto the original path. The integrated test also exposed a pre-existing snap during a change of lead. Reproduce it at tick 666 with a request at 638. The next step is to smooth the reversal and test clearance on both leads.

The first landing contact is at tick 13258 in all four matched captures. Eye and mouth start on that tick, then sample every 10 ticks at 12 fps. The tail excerpt runs from 30 to 94 ticks after contact, sampled every eight ticks at 15 fps. The full comparisons used 33 recorded poses per build and renderer. Timing, gaze, jaw weight, yaw, stride phase and score matched. The [mean pixel differences](../evidence/circuit/landing-light-362/pairs.json) use eight-bit JPEG samples in the two rows and include the neutral background. The end of the tail excerpt matches exactly.

## Beyond the pair

[Pan across the hills](../evidence/circuit/landing-light-362/ridge.mp4) or [inspect the centre view](../evidence/circuit/landing-light-362/sky.jpg). The near ridge now has breaks for pine and cypress crowns. Warmer faces of exposed rock catch the sun above cooler valleys. The same outline recedes under lamps. Both rows here are WebGL 2, using the Athens atmosphere in isolation with a 19° lens at 2.6 m. The pan uses nine positions at six frames per second.

[Watch the Swedish supporters](../evidence/circuit/landing-light-362/sweden.mp4) in bay 8, row 11, at night. The cloth hangs between two animated grips in the same mesh as the Danish and Brazilian flags. The one-second Performance clip uses a fixed 18° lens and ten samples from ticks 5500–5608. The crowd is visibly simplified at this range. The cloth preserves the hanging strip lengths but can stretch sideways and has no crowd collision solver.

## Listen to the approach

[Grass](../evidence/circuit/landing-light-362/grass.mp3) · [Sand](../evidence/circuit/landing-light-362/sand.mp3)

Each file plays the same 12.5 seconds twice, with a 0.4-second gap. The second pass starts at 12.9 seconds. Listen for the first push into the ground and the brush behind each strike. The grass layer rounds the leading edge after saturation. The sand layer lets the heel sink before a quieter scatter at the toe. The canter still repeats individual takes too closely in some strides.

These are comparison mixes from the field audio test. They use the same 24 kHz mono cue sequence, unaltered event gains and rates, the two existing daytime location loops at 0.064 and 0.018, and a common threefold gain for audition. They omit tack, breathing, the room and stereo processing. No additional music or downloads were used.

## Repeat the checks

The long recording shows flag handling at 6181–6194 s, visor and eye movement at 6199–6202, the bit at 6225–6231 and the tail through a landing and turn at 6237–6252. The shorter video shows the rear silhouette through the turn at 64–68 s. Both uploads stay outside the repository.

Run against development servers with BASE pointing to this build and BEFORE pointing to 0.10.361 for the ridge comparison. Include a trailing slash on both URLs.

```sh
for test in lips visor tail-rebound press weather attica-ridge field-audio
do
  node_modules/.bin/tsx tests/$test.ts
done
OUT=../sun node tests/pair-close.mjs
GPU=1 OUT=../lamps node tests/pair-close.mjs
COUNT=10 OUT=../crowd node tests/sweden.mjs
OUT=../hills node tests/ridge-pan.mjs
```

Software captures validate the sampled poses and materials. The live Balanced ride needs separate work on software adapters. The earlier WebGL run timed out at first presentation and the WebGPU run paused on a display interruption before the first aid. A fixed-pose film cannot establish smooth input, frame pacing or console-level realism.
