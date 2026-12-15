# Competition hair and neck flexion · 0.10.41

[Watch the Athens jump](../evidence/circuit/stock-ride.mp4) at 24 fps with the previous build above and the current one below. Both runs use the same 36 replay samples with compact scenery. The [matched still](../evidence/circuit/stock-ride.jpg) uses full scenery. Chromium software WebGL 2 supplied the frames offline. Playback speed says nothing about GPU frame rate.

In horse1.mp4 around 1:19:59 the rider keeps looking down the course while opening the hip. In horse2.mp4 at 00:13–15 the helmet reads as a compact silhouette from behind. Neither clip resolves individual hairs. The coil, tones and shadow are original design choices.

The earlier bun had raised cords and could sink into the stock. A smaller spiral surface under the helmet now carries a mipmapped strand texture. The head follows the bending spine with a smooth correction along the collar normal when the bun approaches the rim. The throat has more rings at high detail and a wider transition to jaw shading.

## Checks

Run Vite on localhost port 5330 and use these Node scripts in tests.

* stock-motion.mjs checks 216 clear jumps in ten Challenge rounds, alternating rider detail by venue. Sample every flight tick, the first 85 ms of landing and every thirtieth tick elsewhere. The 30,969 samples gave 18,948 negative clearances before and zero after. Minimum signed distance rose from −53.81 mm to +1.89 mm. This compares the old ellipsoid without its cords and the new coil vertices against an infinite plane through the stock rim. A plane crossing is a warning, not an exact clothing intersection. Peak consecutive head displacement in rider space stayed at 35.87 mm per 120 Hz step and peak second difference at 14.11 mm.
* jaw-motion.mjs now checks nearby edges if the first ray estimate misses the flexed neck. The same search and limits apply to both versions. At full detail, median, 90th percentile and peak normal mismatch went from 0.55°, 1.96°, 6.59° to 0.24°, 0.83°, 3.55° (240 then 242 hits). At lower detail the median and peak improved from 1.57° and 8.48° to 1.43° and 6.63°, while the 90th percentile rose from 4.15° to 4.46° (138 hits each).
* expression-motion.mjs covers head and face repeatability. RIDER=1 CLOSE=1 node tests/flight-ride.mjs recreates the compact sequence. Check visor-game.mjs against the production build for replay controls and layouts.

The chin still casts a hard band across the neck. The hairline, skin, eye moisture, shoulder tailoring and helmet reflections need work. The software WebGPU device was lost at initialization. Check native WebGPU and sustained play on supported hardware before judging fidelity.
