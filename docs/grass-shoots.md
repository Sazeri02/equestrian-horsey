# Young grass around the hoof

The field stays readable under the floodlights in horse1.mp4 at 6046.55–6051.55 and in the daylight follow view in horse2.mp4 at 55.55–58.55. These views guide the overall green and straw tones. Individual shoots are too small to measure.

Performance now bends the leading leaf and adds two shorter shoots pointing away from their neighbours. They share the existing roots, wear response and wind. The eight blades use ten triangles per clump, up from six. The top of each catches more diffuse light. The detailed mesh keeps its five bends.

## Inspection

[WebGL2](../evidence/circuit/tufts-344/ridegl.mp4) and [WebGPU](../evidence/circuit/tufts-344/ridegpu.mp4) show 0.10.343 on the left and 0.10.344 on the right. The daylight Athens Schooling replay follows Thalia’s right forefoot on grass. Each movie has 15 pairs of 720 × 405 views cropped to 404 high. The inspection camera follows the Footwork pass without the overlay, sampling ticks 566–650 every six simulation ticks for 20 fps playback. Look for the yellow-green forks crossing the dark edge of the shadow. The ground between clumps still looks flat at this distance.

Draw counts matched. Across the recorded passes the increase was 15,276–15,568 triangles on GL and 30,552–31,136 on GPU. About 14% of pixels changed in this close view. Mean luma among those pixels rose from 83.94 to 87.83 on GL and 90.04 to 94.21 on GPU, on an eight-bit scale.

## Live play

Both Performance runs finished Athens Schooling on grass at night in 46.10 seconds, clear over eight fences with guidance and line. At 720 × 405 and scale 0.72, SwiftShader submitted 109 frames in 48.39 seconds on WebGL2 and 54 in 48.49 seconds on WebGPU. The respective 95th percentile animation callback intervals were 493 and 1,051 ms. These software runs check functionality only. The movies play faster than the test machine can render.

TypeScript, turf, batch, divot and sward checks passed. The turf test checks the compact fold and fork directions as well as the detailed topology.
