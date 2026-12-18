# Light in the stands · 0.10.336

In horse1.mp4 at 6000.55–6004.55 and 6015.55–6017.55 seconds the camera cuts to the crowd. Even under hats the spectators’ cheeks and hands are visible. In horse2.mp4 around 62 seconds the press stand crosses behind the rider. Its overall brightness matters more at this distance.

The Athens night arena has two main directional lights. The crowd material on the seating tiers does not use the horse’s environment probe. It now adds a warm and a cool contribution from the other diagonal of lamps, with a soft term for light reflected by grass or sand. The response turns with the head. The same values feed both shaders. The existing seat and canopy shade still applies.

### Comparisons

Each movie shows 0.10.335 on the left and 0.10.336 on the right, captured in software Chromium at 720 × 405 per side with one line removed. Each uses 14 samples of the contact replay in Performance at 10 Hz, played at normal speed.

- [Grass close-up on WebGL2](../evidence/circuit/terrace-336/dyegl.mp4) and [WebGPU](../evidence/circuit/terrace-336/dyegpu.mp4) use the 18° inspection lens from the [supporters check](brazil-stand.md), ticks 5500–5656. Within changed pixels the share below 35 on a 0–255 display luma scale fell from 22.3% to 9.2% on WebGL2 and 21.8% to 8.9% on WebGPU. This includes clothes and hair.
- [Sand Follow on WebGL2](../evidence/circuit/terrace-336/ridegl.mp4) and [WebGPU](../evidence/circuit/terrace-336/ridegpu.mp4) use the full camera effects on Selene in the second turn, ticks 3952–4108. At riding distance the main change is the visibility of shirts in the covered blocks.

TypeScript, audience, tier range, press, spectator, reservation and floodlight checks passed. The new tests check the palette, axis, footing and lighting exclusions at both geometry levels. The extra calculations run in the vertex shader with one interpolated colour. All 56 pairs retained matching draw and triangle counts.

The separately articulated front seats, the deck and the flags retain their old lighting. Check for an exposure change when switching to the articulated model near the rail. The fill is an approximation with no individual shadows between people. The crowd still looks angular in close-up. Hardware timing remains open.
