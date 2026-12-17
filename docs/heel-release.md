# Loose sand at the heel · 0.10.272

[WebGL 2, previous above and revised below](../evidence/circuit/scuff-272/heels.mp4) · [WebGPU](../evidence/circuit/scuff-272/sand.mp4)

The first forefoot receives the weight, the heel lifts and the grains disperse. Look at the rear edge of the dark impression under the belly as the next leg passes it. The shoe now pulls a shallow groove and leaves a ridge of sand behind it. The change develops over nine simulation ticks, following the same release time, heading and relative fore and hind strength as the visible spray. The front of the print holds its shape. The effect fades into the existing distant shoe decals. Dressage keeps its own surface response.

The landing and recovery at 5588.2–5591.2 in horse1.mp4 and 58.55–60.95 in horse2.mp4 show the timing from different angles on grass. Neither is a close sand reference. The groove and ridge dimensions are estimates.

The old cache stopped refreshing the mark after the initial compression. Patches now share revisions of the contacts they cover. A partial step, a skip past release and a seek back to before it must reconstruct the same positions, normals and colours as continuous play.

## Checks

- The two captures use a diagnostic camera in the live Athens scene. They sample ticks 718 through 754 every three ticks and play at one quarter speed. Both used SwiftShader and compact scenery.
- tests/sand.ts checks the existing pressure, mirrored tracks, limits, release at a turn, fractional time and seeks. tests/sand-scuff.mjs checks the exact cached attributes against ten rebuilds per detail level across four adjoining tiles and two overlapping prints.
- tests/footing-cost.mjs checked 28,363 compact and 90,344 full shared edge samples in dressage with no difference in height or normal. tests/sand-play.mjs checked spray playback in Paris at two detail levels. TypeScript, entry and spray checks passed.

The scrape is most visible at shoe height. Review at riding distance and measure CPU cost late in a hardware round. The history scan now considers older prints because the horse can lift a long-planted foot. No extra draw or texture is required.
