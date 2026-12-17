# Ground worn by previous rounds · 0.10.273

[Grass in WebGL 2](../evidence/circuit/divots-273/grass.mp4) · [Sand in WebGPU](../evidence/circuit/divots-273/sand.mp4) · [Previous and revised grass](../evidence/circuit/divots-273/wear-grass.jpg)

Follow the ground between the feet, then look at the worn strip after the tail passes. On grass, the old continuous brown patch breaks into green and pale areas with darker cuts along the line of travel. Sand shows pale displaced edges at different angles. The clips show Athens Schooling at ticks 716–824 every 12 ticks through a diagnostic lens at 8 fps, 80% of simulation speed. The comparison uses tick 824.

The bay clearing the coin fence at 5598.2–5601.7 seconds in horse1.mp4 shows a predominantly green landing area. The grey turning at 46–48 seconds in horse2.mp4 shows the grass at chase distance. The aerial and side shots do not resolve the shoe impressions. Their size and density here are estimates. On the Follow camera, judge the extent of churn as you go over the fence.

## Construction and cost

Each effort has 17 seeded passes. Each pass retains the lead, angle and lateral drift across the fence. Emphasise the hind pair behind the rail and the front pair beyond the spread. Put the lip opposite the direction of travel at push-off and forward under braking. The old marks affect colour in the existing ground texture at preparation time. Only the current ride drives the dynamic sand relief, particles and grass bending. Existing exercise tracks remain.

The placement check covers 197,064 prior contacts on the ten venues. The nearest centre was 0.52 m clear of its fence plane. The texture test checks directionality under opposite lights, deterministic replay, alpha preservation and the two texture densities. On a 21-effort Athens Challenge course the isolated pass took a median of 3.77 ms at 12 pixels per metre and 8.52 ms at 20, over 26 Node runs each with concurrent rendering. These figures exclude the rest of preparation. No additional texture or draw is submitted during play.

The previous build passed npm test. This change passed TypeScript and the divots, sward, track wear, harrow, turf, mowing and ground light checks. The Follow checks used the opposite renderer for each surface at ticks 606–774. All renders used Chromium SwiftShader. The sand is still soft at shallow angles. Inspect the print spacing in short combinations and the light side of marks under the canopy on hardware. The local shading uses the principal light for the whole field.
