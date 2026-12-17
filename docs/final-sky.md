# Above the boards in Athens

The night final in horse1.mp4 opens with a zoom out from the moon at 1:34:25–1:34:34. Its warm face stays clear above the cooler flags and lights. From the riding camera, the priorities are a stable horizon and a clear view of the next fence, as in the approach at 37–41 seconds of horse2.mp4.

[Opening view before and after](../evidence/circuit/moon-280/start.jpg) · [First fence from the saddle](../evidence/circuit/moon-280/saddle.mp4) · [WebGL 2 wide view](../evidence/circuit/moon-280/0-12.jpg) · [WebGPU long lens](../evidence/circuit/moon-280/0-11.jpg)

Choose Athens, Floodlights and the saddle camera. The moon sits above the open end of the arena. The two extra camera views use 26° and 4.6° diagnostic lenses to inspect the sky. The clip follows a Schooling replay through the first fence, WebGL 2 Performance ticks 585–717 in steps of 12, played at 10 fps. The sequence is rendered offline.

The sky carries a little more reflected light above the stands and the cloud cover has lower contrast. The moon is a fixed gibbous phase with a procedural surface and a soft glow. A 256 × 256 half-float texture preserves the faint glow that banded in the 8-bit prototype. The plane subtends about 0.69° across the disc. This slightly exaggerated size keeps it legible in the wide saddle view. The direction is an artistic choice. The moon stays above the same end of the arena and doesn't cast shadows or pass behind clouds.

TypeScript, weather, sky probe, floodlight and Athens lighting tests passed. The weather test checks the phase, angular size, faint outer glow and fully transparent margins. A visible moon costs one plane and one blended draw. The WebGL 2 checks looking back toward the entrance at ticks 2400 and 3500 had identical submission counts to the earlier sky. Inspect glare, colour and frame pacing on a physical display.
