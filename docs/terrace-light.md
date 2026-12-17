# Daylight in the stands · 0.10.261

[West stand before and after](../evidence/circuit/terrace-261/west.jpg) · [Pan](../evidence/circuit/terrace-261/stand.mp4) · [Compact WebGPU](../evidence/circuit/terrace-261/compact.jpg) · [Trackside](../evidence/circuit/terrace-261/ride.mp4)

In horse1.mp4 at 5497–5504 seconds the pair move into deep shade while the opposite stand stays bright. At 5511–5512.55 seconds the close crowd shot shows white clothes lit quite differently across the seats. In horse2.mp4 at 61.5–64.5 seconds the far tier fills the view as the grey turns away from the press box. These changes in relative brightness make it easier to read the depth of the stadium.

In Athens daylight the structure and seats now use the same projected sunlight. The old version darkened entire rows. Narrow columns, breaks between bays and the staggered front edge of cover were missing. Each seat and back has its own sample, and each spectator takes a weighted average at the head and on either side of the torso. The lookup blends four depth comparisons at the shadow edge. Colours are set during construction, with no per-frame texture read or new geometry for the crowd. The two fixed WebGL2 views stayed at 1,083,025 and 1,103,327 submitted triangles respectively. The comparison crops the west camera below the sky, with the previous version above.

## Checks and limits

With Vite running, set BASE to its URL with a trailing slash. Run RICH=1 OUT=../stand node tests/terrace-light.mjs for the WebGL2 pan, then GPU=1 OUT=../compact node tests/terrace-light.mjs for compact WebGPU. Each follows sixteen simulation samples six ticks apart with a diagnostic 14° lens. The WebGL2 clip plays at 20 fps. Trackside is the normal in-game camera on the Athens Challenge, ticks 315–523 sampled every 16 ticks and encoded at 7.5 fps. Both are offline, at simulation speed.

TypeScript, gallery-shade, reservations, athens-light and attention passed. The projection test checks open sky, full cover, a gradual edge, out-of-bounds reads and disposal at both map sizes.

Both live guided rides ended clear with a visible horse and turf on the composited surface at 720 × 405. Chromium used SwiftShader at 0.72 render scale. Counting submissions during the timed portion gave 10 in 8.81 s for WebGL2 and 9 in 8.96 s for WebGPU. This is too slow for riding. The last full suite passed at 0.10.257. Check hardware frame pacing separately.

The crowd cut in horse1.mp4 from 5512.55–5520.55 seconds shows how cool the people in shade can look. In the game the coarse spectators still have blocky heads and shoulders. They retain the colour from their starting pose when standing or waving, with no shadow cast onto another spectator. Evening, dressage and other venues keep their existing lighting.
