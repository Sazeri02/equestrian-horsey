# Reach over an upright · 0.10.270

[Bay in Portrait on grass, WebGPU](../evidence/circuit/reach-270/side.mp4) · [Grey in Trackside on sand, WebGL 2](../evidence/circuit/reach-270/grey.mp4)

![Bay at takeoff plus 40 ticks. Previous on the left, current on the right.](../evidence/circuit/reach-270/peak.jpg)

In horse1.mp4 at 5567.68–5569.68 the red rider's bay opens the angle under the throat while its forelegs fold. The blue rider's horse keeps the nose closer to vertical at 5493.24–5494.45. The chase view in horse2.mp4 at 58.55–60.95 mainly shows the rider unfolding and the horse's back. The two side views are more useful for judging the face. The angles below are rig measurements. Camera perspective and the resolution of the video limit how precisely the real angles can be estimated.

Each mount now has its own head rotation at the poll. A wide oxer adds up to 2.6 degrees. The motion fades in after 14.5% of flight and out by 84.5%, leaving landing and recovery alone. A first attempt used only the cleared gate and moved the bit abruptly when crossing its front plane. The lookup now follows the course cursor until the simulation records that crossing. This assumes an on-course jump. Check off-course eliminations separately.

## Checks

- Replayed five saved routes at 120 Hz in tests/carriage.mjs. Across 100 efforts, 10,855 samples and 300 repeat seeks per build the rider's grip stayed fixed relative to the prior animation, poll displacement was below 1e-12 m and cross-country measurements were unchanged.
- For the 550 stadium samples between 32% and 50% of flight, median poll-to-bit angle from vertical changed from 8.8° to 19.7°. Median sagittal distance between the bit landmark and the nearer knee changed from 46.8 to 56.4 cm. This does not measure skin clearance. Maximum one-tick change in angle for the full stadium sample was 1.42°.
- The quick rein-wave check measured both hands through two landings on each of three detail levels. The greatest one-tick length change was 10.6 mm, down from 32.5 mm in the rejected prototype. TypeScript and the six-mount carriage tests passed. A new recorded-route guard checks for a discontinuity at the gate.
- Both clips use the Cinematic horse over Athens Challenge 6, every ten ticks from takeoff +5 through +115, played at half speed. The grey uses compact scenery. These are sampled replays. SwiftShader live timing remains poor as recorded at .269. Physical GPU review remains open.

The grey in profile still shows the hind limbs merging with the croup and tail around the crest. Inspect the projected joints and skin from behind before changing the airborne hoof path.
