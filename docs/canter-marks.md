# Canter tracks in sand

The grey in horse1.mp4 around 5837–5841 and the rear camera in horse2.mp4 around 49–53 show how quickly the line bends between fences. Both clips show grass. Sand drag, stride spacing and the number of previous rounds are art choices.

Fourteen earlier rounds leave four impressions per stride on separate drifting lines. Steps are spaced by distance, shorten into corners and switch leads with the bend. The outer pair rake a longer groove. The existing takeoff and landing wear has a protected area extending 4.8 m either side of the spread and 1 m outside each wing. These marks bake into the existing sand texture once. Current hoof interactions, turf and scoring are unchanged.

## Moving comparison

[WebGL2](../evidence/circuit/canter-337/ridegl.mp4) and [WebGPU](../evidence/circuit/canter-337/ridegpu.mp4) show 0.10.336 left and 0.10.337 right. Follow Selene through the second floodlit Athens Schooling bend on sand. Performance, contact replay ticks 3952–4108 by 12, 720 × 405 with the last row trimmed, SwiftShader. These are sampled at simulation speed, 10 fps, with no HUD. They do not measure live frame rate.

Look below and to the left of the horse. The darker patches separate into small scores as they pass under the camera. The effect is subtle at this scale. Before encoding, approximately 7.9% of pixels changed on each path. Their mean weighted RGB brightness fell from 128.3 to 124.0 on GL and 128.9 to 124.6 on GPU. Draw and triangle counts matched the baseline at every tick.

## Cost and limits

The divots test checked 112,099 marks across ten Challenge routes. Opposite 14 m bends sampled at two guide densities each left 760 marks. Outside average drag was 128–132 mm against 114–115 mm inside. Track wear, harrow, sand and spray checks passed.

On a shared CPU during testing, median divot baking over eleven timed repetitions after warmup went from 7.8 to 12.1 ms for Schooling at 12 texels/m and 15.8 to 21.7 ms at 20. The Athens Challenge went from 11.1 to 24.8 ms and 41.5 to 72.9 ms respectively. Check load cost and the visibility of individual grooves at playing resolution on hardware. There is no additional per-frame drawing or true displacement.
