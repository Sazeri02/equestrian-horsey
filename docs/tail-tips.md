# Tail ends after landing · 0.10.268

[Bay in Follow, before and after](../evidence/circuit/tips-268/tips.mp4) · [Grey in Follow](../evidence/circuit/tips-268/silver.mp4)

The rear view in horse1.mp4 at 5557.25–5558.25 seconds shows darker bundles just below the dock separating into loose wisps past the hocks. In horse2.mp4 at 58.6–60.6 the grey lands over the black and yellow poles with a soft outline against the grass. In our Follow camera the ends of dark locks separated into isolated black pixels during the fast sweep towards 1B.

The tip of each central lock now joins the existing translucent guard hair pass. In the full model the final five of 21 segments move into this pass. In compact detail the last three of 13 do. These ends widen slightly before tapering to zero and let progressively more background light through. The join shares the same positions and normals on both passes. The opaque portion continues to cast a shadow. The ends no longer do. No additional triangles or draw calls were needed. Transparent overdraw increases and needs hardware profiling.

## What to watch

The bay comparison shows a twofold crop of the 640 × 360 WebGL2 view from ticks 614 to 704 of Athens Challenge in six-tick steps, earlier on the left. The grey clip shows the full WebGPU frame from 626 to 710 in twelve-tick steps. Both use the Cinematic horse and the same simulation speed, assembled offline on SwiftShader.

A simple check counts isolated dark pixels on the right of the tail sweep. On the lossless WebGL2 frames at ticks 644, 650, 656, 662 and 668, count pixels in x 330–389, y 155–282 where all four axial neighbours are over 35 levels brighter. Use 0.2126 R + 0.7152 G + 0.0722 B on the eight-bit channels. This count fell from 67 to 11 in total. The region includes the background. The check only measures spatial speckles. Some fine strokes still break up at this resolution.

Type checking, the six-coat silk test, the browser hair checks and the leg clearance checks passed. In 526 poses at each of three mesh settings the closest sampled strand was 12 mm outside the tested leg envelopes. None entered the tested hoof interiors. Five motion excerpts across both hair settings gave 2,012 samples, with the largest consecutive tip motion at 55 mm.
