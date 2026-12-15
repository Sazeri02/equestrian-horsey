# Reflected outdoor light · 0.10.125

[Compare cross-country and dressage](../evidence/circuit/sky-probe.jpg). The first two rows show WebGL before and after, then the same pair on WebGPU. Look for reflected daylight along the neck, jacket sleeves, cheekpieces and boots. The daylight stadium system already supplies the Grand Prix ring. These two courses previously used a hemisphere and direct lights alone.

The renderer samples the cloud dome in linear colour and reads the silhouettes and colours at the outer edge of all three ridge meshes. A 256 × 128 floating-point map wraps this sky around the horse. The dressage rectangle receives a warmer reflection from the sand and a strip of shadow from the stands. Cross-country uses ochre earth and scrub colours. The strongest lobe is a broad glow aligned to the direct sun. A smaller hemisphere contribution keeps shaded details legible. Each map is disposed when leaving its scene.

Run tests/sky-probe.ts with tsx. The brightest green channel sample was within 0.14° of the directional key in both maps. Run tests/sky-probe.mjs with BASE pointing at Vite, OUT for the frame directory and GPU=1 to use WebGPU. Use OLD=1 when comparing to 0.10.124. The test captured four poses per mode and renderer on each build, 32 frames total. The WebGPU images became brighter by 4.2 to 9.1 mean byte values while WebGL shifted between −5.3 and +1.8. Compare colour and highlight response on native hardware before final grading.

The map stays fixed across the course. It approximates stands and ground, omits individual nearby trees and does not include reflections of moving objects. The checks used software graphics with reduced scenery. Neither preparation cost nor sustained frame rate has been measured on target hardware.
