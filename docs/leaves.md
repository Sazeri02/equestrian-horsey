# Scanned turf under floodlights · 0.10.301

The [previous comparison](olive.md) left excess blue in the full-detail ground. A new control run used full scenery in WebGL2 too. Its average blue value was 46.64, matching WebGPU. The material was the next place to look.

The dense, cut surface now uses a physical material with specular intensity 0.17 in the Athens night jumping arena. The first trial at 0.24 lowered blue and darkened the leaves too much. The final trial also raises the diffuse red and green channels. The game keeps the scanned normals, roughness, blades, wear and local shadow maps. The change applies to the standard and Cinematic beds. Compact scenery retains the previous diffuse material. The intensity is an estimate for the aggregate surface seen from a distance.

[WebGL2](../evidence/circuit/leaves-301/side.mp4) and [WebGPU](../evidence/circuit/leaves-301/gpu.mp4) show the former full grass on the left and current full grass on the right. The clips sample ticks 2028–2184 every 12 ticks at half speed. Both use the Cinematic grey in Athens Challenge at night.

## Display colour

Use the same per-frame green mask as [the original test](olive.md). The seven video samples average RGB 83, 102, 27. The pair of full-detail runs uses 14 frames per backend.

| Path | Before | Current |
| --- | --- | --- |
| WebGL2 | 84, 101, 47 | 80, 100, 30 |
| WebGPU | 84, 101, 47 | 85, 104, 38 |

Both materials improved in this shot. WebGPU still has a cooler response than WebGL2. Isolate the two specular lighting implementations under a neutral probe before any further calibration. Check the approach and takeoff zone at full resolution on hardware. WebGL2 draws were unchanged on all 14 ticks. The physical material can still affect fragment cost. TypeScript, Athens light, ground light, floodlight and coat colour checks passed during the material trial.

The full 0.10.300 suite stopped at an outdated test for [Selene’s tail](flax.md). The grey now has a wider fringe, fuller coverage and an earlier transition to pale hair. The revised regression checks bound the opacity at each density, width in metres and both colour ratios. The other five horses keep their previous bounds. The revised test, TypeScript and all remaining suite commands passed in separate runs. The complete suite was not rerun as one invocation on this version.
