# Summer daylight · 0.10.174

[Compare the previous and new ride](../evidence/circuit/noon.jpg) · [Three competitions in both renderers](../evidence/circuit/midday.jpg)

Watch the shoulder facing the stands and the shape of the horse's shadow as the back legs leave the turf. In horse1.mp4 at 1:23:33.2–37.2 the bay breaks away from bright rails into a comparatively dark patch of grass. The rear approach in horse2.mp4 at 1:07.9–11.9 shows how a narrow strip of shadow helps separate several fences on the same line.

Athens, Aachen and Monaco now use stronger direct sun, cooler diffuse sky light and less backlighting. A slightly denser blue haze softens the furthest terraces. The stadium reflection and ground colour still depend on the footing. These settings apply to daytime jumping in these three arenas. They leave indoor lighting, night sessions, dressage, cross-country, overcast Dublin and the low afternoon sun alone.

The first comparison shows two passes over the same Athens Schooling replay at ticks 566, 666, 744 and 1815. The upper row is the previous version. The new row shows slightly warmer highlights and a deeper shadow under the horse. In six Follow frames the standard deviation of display luma went from 29.80 to 31.12 on a 0–255 scale with average brightness up 2.83. Six Trackside frames went from 44.97 to 45.72. These are JPEG measurements at 736 × 414 on WebGL 2, with compact scenery. The practice clock in this comparison is fixed.

The second comparison uses complete Cinematic scenery in Challenge. Each row shows the approach, takeoff, landing and exit at the third effort. The upper three rows are Athens, Aachen and Monaco in WebGL 2. The lower three repeat them in WebGPU. The camera switches between Follow, Trackside, Grandstand and Follow at 960 × 540. Each simulation reached the finish clear before replay. The gallery uses the replay clock with a test rider label.

Both paths used software rendering. These stills cannot establish live performance. The dark horse in Aachen loses leg detail in backlight and Monaco needs a hardware check for clipping on pale sand. Test a moving camera at stand edges and compare the neutral rail whites at full resolution. The grass shadows, moving awning shade, raised and fallen rail projection, hemisphere fill, indoor and night probes, weather and sky checks passed.

Monaco is the outlier in this test. In four WebGPU frames, 3.43% of the pixels have luma above 250 and 17.88% have at least one channel above 250. WebGL 2 measures 0.007% and 1.55%. This includes the sky, rails, spectators and all other objects. The next sand check should isolate the surface and look for lost texture.
