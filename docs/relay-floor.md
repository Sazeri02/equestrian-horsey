# Ground beneath the relay horse · 0.10.267

[Grass on WebGPU, previous view on the left](../evidence/circuit/floor-267/grass.mp4) · [Grey on sand](../evidence/circuit/floor-267/sand.mp4) · [Compact display](../evidence/circuit/floor-267/chase.mp4)

During the run towards the boat in horse1.mp4 at 5556.55–5558.05, the horse's shadow separates from its shoes as it takes off. The chase over the black and yellow fence in horse2.mp4 at 58.6–60.6 shows a similar separation. The Athens arena board used to draw a fixed oval below the girth. At a walk that left the ends of the legs looking detached from the field.

On the display a single transparent plane now carries the silhouette of the body, rider, neck, head and four jointed legs projected from the same direction as the board's key light. The live shoes drive small pressure shadows, fading over the same 16.5 cm as in the main view. The silhouette is drawn into a 256 × 128 canvas on visible refreshes, at most twelve per simulation second. Its limbs use rounded strokes. Loose hair, ears, tack and the rider's arms are omitted. It cannot receive light from the main scene.

A 768 × 256 texture uses the same decoded grass or sand colour scan as the competition surface. It adds broader worn patches and roller or rake marks, with generated grain if a scan is unavailable. One repeat spans 10.05 m of grass or 7.8 m of sand. Signed travel moves it faster across the picture than the more distant spectators. This small stage still lacks actual fence geometry, hoofprints and venue-specific lighting. Extra CPU drawing and texture uploads need measurement on hardware.

## Review

The WebGPU grass comparison samples the balanced replay at ticks 470–820 every 50 ticks, slowed to three frames per second. Sand uses ticks 710–890 every 20 ticks. The compact WebGL2 clip shows the same interval every ten ticks. All are direct board readbacks on SwiftShader assembled offline. The repeated view at tick 848 produced identical pixels after a seek and an interrupted refresh on compact WebGL2. Type checking passed.
