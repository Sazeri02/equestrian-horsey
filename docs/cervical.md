# The neck in extension · 0.10.142

[Watch the neck through takeoff](../evidence/circuit/cervical.mp4)

The left side shows the previous shape. On the right, watch the line rising from the shoulder toward the angle of the jaw. As the poll reaches forward, the lower band stands out and the upper lateral neck flattens a little. The correction follows the neck angle relative to the thorax. Banking on its own cannot trigger the effect. A relative surface displacement and its normal correction run on the body and the short guard hairs in full and Cinematic detail. Compact geometry keeps the prior motion.

In the supplied horse1.mp4 at 4951.32–4953.14 seconds the neck lifts rapidly out of the first landing, comes forward over the next rail and lowers for the following landing. I used that order to review the motion. The precise muscle contours are an artistic interpretation. The recording is too small to measure them. The comparison uses an isolated WebGL 2 camera moving with the neck during an Athens replay, ticks 673–801 at 15 samples per game second. A thin strip of sky below the long mane is visible on both sides. Fitting those strands is a separate task.

## Checks

- The new cervical test checked all six Cinematic builds at both ends of the shape. Peak shifts were 13.20–13.23 mm. Between 5,675 and 6,459 vertices moved by more than 2 mm at full strength. Minimum triangle normal agreement exceeded 0.942 and every sampled guard hair root matched its skin vertex.
- The sampled gain moved from −0.43 during collection to +0.93 in flight. This is a shape weight, independent of the official timing and jump physics.
- Guard hair, shoulder and mane checks passed. The WebGPU breath test repeated identical exhaled images after inhaling on compact, full and Cinematic models. The Grandstand camera also rendered the first jump on WebGPU. These software checks do not measure hardware frame costs. The extra target adds two three-component arrays at each affected vertex plus renderer storage.
