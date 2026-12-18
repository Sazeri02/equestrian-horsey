# Under the west canopy · 0.10.323

[Trackside on WebGL2](../evidence/circuit/eaves-323/gl.mp4) · [Trackside on WebGPU](../evidence/circuit/eaves-323/gpu.mp4)

The left half shows 0.10.322. Look above the rider and behind the stairs on the right. Daylight now comes through a narrow opening under the roof. The supports descend behind the upper tier. Previously the columns passed through the seating area at −14 m in stand coordinates. The new piers sit at −15.63 m between the seat backs and the perimeter wall. Braces carry the lower truss ends back to the piers. The seven bays share the transverse beam. Service portals remain open.

In horse2.mp4 at 61–65 seconds the distant seats read as one shaded bank behind the bright ring. In horse1.mp4 at 5874.95–5877.95 seconds the upper rows stand out against dark sky. The covered daytime stand here uses those depth cues. The steelwork is an original design. The open stands in the competition footage have a different roof line.

## Repeat

Run `npx tsx tests/eaves.ts` to check all 15 piers, audience clearance, both ends and baked geometry. The net increase across the entire canopy is 2,612 triangles in Performance and 2,444 at full detail. TypeScript, gallery shading, reservations, press, crowd attention and park tests passed.

The clips follow tests/traces/contact.json on daylight Schooling with camera 3 and Performance settings at 720 × 405. The 14 samples start at tick 1199 with a 12-tick stride. Each pair matched on yaw, collision tick and score. Draw counters rose by 1,496–1,640 triangles on WebGL2 and 4,640 on WebGPU across all passes. The clips play at simulation speed at 10 samples per second. Rendering was offline on SwiftShader. The steps and vacant seats still look regular, and the louvres need a shimmer check under floodlights on hardware.
