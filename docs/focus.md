# Looking through the turn

Watch the eyes as the helmet rises after landing, then watch the front shoe as the horse changes lead. In each comparison 0.10.367 is on the left and 0.10.368 on the right. The views share a simulation tick, pose inputs and camera. The close cameras hide scenery to isolate the moving pair.

| View | Moving comparison | Still comparison |
| --- | --- | --- |
| Forefeet in the first Athens combination, WebGL 2 | [Lead change at one fifteenth speed](../evidence/circuit/focus-368/change.mp4) | [Ticks 665, 666 and 669](../evidence/circuit/focus-368/fore.jpg) |
| Rider after fence 11, WebGL 2 | [Half a second at one third speed](../evidence/circuit/focus-368/eyesgl.mp4) | [Landing and recovery](../evidence/circuit/focus-368/eyesgl.jpg) |
| Rider after fence 11, WebGPU | [Half a second at one third speed](../evidence/circuit/focus-368/eyesgpu.mp4) | [Landing and recovery](../evidence/circuit/focus-368/eyesgpu.jpg) |

The competition footage in `horse1.mp4` at 6,275.5–6,288.1 seconds shows the rider lifting his head, eyes still shaded by the helmet. At 6,288.1–6,296.1 the next rider turns into the light. Both sequences guided the shape of the eye under the peak. The gameplay reference in `horse2.mp4` at 68.55–78.55 seconds shows how much of the foot and coat is visible from the rear between two jumps. The source videos stay outside the repository.

## What changed

**Rider.** The inner corner now has a small warm tear duct. The upper lid peaks closer to the nose and the lower lid curves around the eye. Lashes fan out from the moving lid. A shared 128 × 128 texture puts radial fibres, an irregular inner ring and a darker rim in the iris. The asymmetric highlight follows the pupil. The visor test checks gaze and closure. The waterline test measures the curve relative to the line between the two corners, accounting for the natural tilt. It covers both eyes on three riders at two detail levels through 30 blink samples. The reflection still uses an analytic light source. The inner corner still picks up a bright curved line at some angles, especially on WebGPU. Check how it fades during a blink. The cheeks and nose need review in harder side light.

**Horse.** At tick 666 both lifted forefeet briefly lost their forward travel. The display pose carries the airborne pair through the change over seven or eight ticks, with a separate interpolated offset for partial frames. A planted foot, a jumping horse, or a horse already committed to takeoff keeps the original movement. Contact events, saved states and scoring stay intact. The coat over the quarters has a diagonal change in hair direction and a softer sheen lower down. The compact WebGPU shader omits some directional detail.

| Four changes each | Largest change in travel per tick, earlier | Revised | Foreleg support ticks with zero correction |
| --- | ---: | ---: | ---: |
| Thalia | 104.9 mm | 17.7 mm | 507 |
| Orion | 127.9 mm | 26.6 mm | 420 |
| Sienna | 101.0 mm | 17.8 mm | 496 |

The measure is the magnitude of the second difference of the foretoe’s world position across the change at 120 Hz. The test also checks reverse seeks and the late request at tick 479, just four ticks before takeoff. These are limited examples. The underlying simulation still has the one-tick hold.

**Arena.** Check the [grass approach and 1A](../evidence/circuit/focus-368/grass.jpg) and [sand approach and 1A](../evidence/circuit/focus-368/sand.jpg). Each marker keeps one draw. The blue cap carries a shaded handhold and the plate has fasteners, a small olive sprig and sand along its base. The handhold is painted. A palm partly covers the side panel on 14B in the 1A riding view. Check frond placement from oblique approaches. Inspect the changing coat highlights in the [grass](../evidence/circuit/focus-368/grassback.jpg) and [sand](../evidence/circuit/focus-368/sandback.jpg) rear views.

**Sound.** Play the [trot into canter](../evidence/circuit/focus-368/transition.mp3) at one volume. The first four seconds use the earlier temporary sounds. At 4.3 seconds the revised temporary sounds begin. At 8.6 seconds the stock field recording takes over. These are separate passes through the same transition, with the same gain, a mono mix, simulated wind and arena reflections, before compression. The temporary voices are used while the recording loads or if it is unavailable. In four steady turf gaits the largest measured level difference from the recording dropped from 2.87 to 0.51 dB. The recorded takes stay unchanged. The delayed-load test checks 236 requests for 140 cached buffers, including a switch while earlier sounds are still available.

The right gaskin still carries a straight highlight in the close rear camera. Watch the tendon through ticks 630–665 before changing the direction of the hair there.

## Rendering and repeatability

The trees around the park were submitted as a complete group for each species even when most trees were behind the lens. Each camera now selects only trees whose bounds, including wind movement, intersect its field of view. The full set of 244 trees stays available. In the first survey view, 81 trees submitted 19,940 triangles in place of 65,344. On WebGPU the dynamic colour buffer may transfer about 2.9 KiB each frame, including when the view is stationary. The camera then turns 180 degrees, points skyward, seeks back and changes side. WebGPU initially reused the previous view’s colour for one frame after a seek. Marking the colour attribute dynamic removed that error. All eight views now match the image of the full park pixel for pixel in each renderer. No conclusions about frame rate follow from a count of triangles.

All 12 grass and eight sand captures matched the earlier build on tick, score, lead, yaw and phase. From Follow the park change saved 43,070 to 44,596 submitted triangles in the grass views and 43,070 to 43,850 on sand. The two low views by 1A include different numbers of passes. No capture added a draw call. The 13 close foreleg views used identical numbers of triangles and draws.

Start the development server. Set BASE to its URL ending in a slash. Give each capture a different OUT directory.

- `ROLE=gaze node tests/pair-close.mjs` captures seven views from touchdown at tick 13,258 through tick 13,318. Repeat with `GPU=1`.
- `FORE=1 node tests/flying-change.mjs` captures the 13 foreleg views at ticks 663–675.
- `SHADE=1 CONTACT=1 node tests/flying-change.mjs` checks the approach, footing and shoe. Repeat with `GPU=1 SAND=1`.
- `node tests/park-view.mjs` checks abrupt camera changes. Repeat with `GPU=1`.
- `npm test` includes the new foreleg, waterline, park and delayed-audio checks.

All image tests ran on software Chromium. The earlier guided eight-effort round on 0.10.366 was clear in 46.10 seconds but the solo forced WebGPU session submitted only 0.93 frames per second. Real-time performance, console-class lighting and close-up realism remain open. Preserve the hidden-tab and three-second stall protections when profiling.

## Next review

Watch a full-speed side pass on real graphics hardware. Inspect the pupil edge under moving shade, the cannon and knee just before a committed takeoff, and both ears as the horse turns. Repeat with a light coat on sand and a dark coat under floodlights. Then compare physical performance from Follow and Trackside with a packed grandstand, measuring frame times and checking for colour changes when the camera reverses.
