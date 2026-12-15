# Grass in the shadow of the stand

In horse1.mp4 around 1:21:56 the turf loses much of its yellow as the horse rides under cover. The return to direct sun around 1:22:04 brings back the warm tips. The second clip around 0:34 shows long mowing lanes in the open. These are visual cues for the relative contrast. The broadcast has no colour chart.

Outdoor daylight now uses the local loss of direct light to shift the grass base and the near blades towards a cooler green. Where the light is diffuse, the baked contrast from rolling is reduced by up to 54%. Sand, floodlights and the diffuse indoor fields bypass this adjustment. The light field is still an approximation of the roof. This adds a sample per grass map texel during preparation and does not model moving cloud shadows.

![Old and new turf at the edge and under cover](../evidence/circuit/canopy-grass.jpg)

Each pair of rows shows the earlier build above the revision. WebGL appears first and WebGPU second. Left is the canopy edge, right is full shade. These are controlled poses from tests/cover.mjs at tick 748 with the side camera. The horse was moved laterally for this test.

At x = 39, a turf rectangle at pixels [740,927) by [355,480) in the 960 × 540 captures shifted from mean RGB (91.9, 99.6, 65.0) to (83.4, 98.1, 70.2) on WebGL. WebGPU moved from (91.6, 99.2, 64.1) to (83.1, 97.7, 69.3). At x = 26 both paths retained their original sunlit patch means. The WebGL sand control at x = 39 produced identical JPEG bytes.

The sward test checks 110 courses and samples a one-metre grid at all ten venues. It found 11,435 points receiving a cool shift and 76,653 at unit brightness. Turf, mowing and cover checks passed. The previous packaged build also passed guided first-fence rides on both paths and an offline replay with mobile Footwork. All renderer tests here used Chromium with SwiftShader. Hardware timing, temporal stability at the canopy boundary and inspection at native display resolution remain open.
