# Ear movement and blinking · 0.10.23

[Watch the four-second close-up](../evidence/circuit/attention.mp4)

The first two seconds show the right ear swivelling and an asymmetric blink cycle with a faster closure than reopening. The second shot crosses the short line between two fences. Look at the pinnae as the horse lands and gathers again. This silent 24 fps rig study follows the horse’s face against a plain backdrop. The camera changes side at the cut. A player’s view is wider.

The six horses now have different timings for ear movement and blinking. An ear can turn out briefly while its partner stays closer to the line of travel. The angle responds to bend and the small nod follows the stride. Preparation and flight bring both ears forward. The brow joints on the Cinematic horse and the animated eyelids on all tiers share the same blink signal. The response uses the ride clock, preparation, bend and jump state. The ears do not locate individual sounds in the arena. Their movement is procedural and needs further comparison with high-resolution horse footage.

## Measurements

All six mounts finished the Athens Challenge clear on grass. Over 109,916 simulation ticks, the largest single-axis ear step was 0.058 radians and the largest blink step was 0.173 of the lid travel. There were 27–32 substantial closures per round. These are measurements of the game. They do not establish an ideal biological blink rate.

The rig test sampled 44 poses in two schooling rides and a cross-country trace. All 184 corrective joints contributed to the Cinematic mesh. The test found no displacement at the grip or shoe references. At the worst sampled pose, about 1.55% of the tested triangle edges stretched above 150% or shrank below half their rest length. The smallest triangle reached 0.00396 mm². The shoulder and folded foreleg still need deformation work.

## Repeat

With Vite on port 5330, run the following commands at the repository root.

```sh
npx tsx tests/attention.ts
node tests/rig-motion.mjs
OUT=../ear-study node tests/attention-film.mjs
ffmpeg -framerate 24 -i ../ear-study/%03d.jpg -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart ../ear-study.mp4
```
