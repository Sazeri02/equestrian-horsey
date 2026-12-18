# Hind support · 0.10.357

[Standing comparison](../evidence/circuit/hind-support-357/halt.jpg) · [Canter and landing](../evidence/circuit/hind-support-357/align.jpg) · [Trackside on grass](../evidence/circuit/hind-support-357/playgl.mp4) · [Trackside on sand](../evidence/circuit/hind-support-357/playgpu.mp4)

The stills compare 355 to 357. The movies compare 356 to 357. Earlier views are on the left. Build 356 changed the skin and kept the same leg positions as 355. In the side view the standing pair looked tucked under the barrel. The bay in horse1.mp4 at 6159.85–6161.85 and 6170.12–6171.12 seconds shows a long reach behind the saddle on descent, then a quick swing forward under the body. The rear approach and finish in horse2.mp4 at 75.55–79.65 seconds help check spacing and weight transfer. The five centimetres are an artistic adjustment judged in profile. Neither video gives a calibrated distance.

New rides use simulation revision 18. Both hind targets move back from a mean of 710 to 760 mm behind the body origin during ground travel. Turning, terrain samples, push, planted anchors, print locations and hoofbeat events use the new targets. The solver keeps the same segment lengths. The hind legs blend from actual departure into the existing airborne trajectory and return to the revised reach on landing. A trailing foot can leave the ground a few ticks earlier. The first quarter of the flight includes this transition.

In the standing view, the left and right hocks moved back 35 and 34 mm. The stifles moved 21 and 24 mm and both hooves moved 50 mm. The four side views show ticks 14947, 14996, 15140 and 15180 of Thalia's Athens Challenge ride. The two Trackside clips follow the same ride from tick 14947 through 15045 at seven tick intervals, played at simulation speed. WebGL2 uses Cinematic with compact scenery on grass in daylight. WebGPU uses Balanced on sand at night. All captures used software rendering. Camera, heading, score and draw counts matched. The grass view gained 20 triangles at one tick. The sand view drew 2,164 to 4,608 fewer triangles per sample. The captures include dynamically placed footing and spray.

## Checks

- The rig check now measures the rigid shoe. Sampling the flexing pastern instead gave a false 15.2 mm sole error on the archived Schooling trace. The forward toe remains the reference during cross-country breakover.
- A Challenge sweep over all ten sites checked 32,274 airborne hind-leg samples. The hock angle stayed between 65.0 and 161.3 degrees during the sampled portion of flight.
- During the built-in gallop demonstration both detail settings held hind support at tick 425. Across 58 loaded samples the maximum horizontal drift was 0.0015 mm and the maximum vertical error was 0.46 mm. Ten reverse seeks reproduced the shoe transforms.
- The straight test spans halt through gallop. It checks 3,794 hind support samples and 64 hind strikes, including world anchoring, stride timing and event location.
- Over 526,095 ticks across 30 Challenge rides the only changes were in hind foot channels and release contact flags. All 648 efforts passed the plane checks. After 23.5% of flight the two simulations matched until landing. The same 18 taps occurred. Varying the request across 111 ticks of the contact lesson produced the same seven scoring faults.
- Tick state digests matched archived revisions 5–17 for six input traces. The gallop demonstration and current ride importer now support 18. Archived recordings keep their original physics. All revisions share current rendering.
- The 50 mm shift first increased the number of severely compressed edges at the junction of thigh and belly. Five mirrored offsets there now follow the existing stifle signal on the two detailed models. They use the same 26 mm falloff scale as the adjacent fold.

| Rear edge samples under 10% of rest length | Cinematic | Balanced | Performance |
| --- | ---: | ---: | ---: |
| Original nine Challenge efforts → new support alone → with skin correction | 26 → 49 → 26 | 5 → 9 → 4 | 0 → 0 → 0 |
| 28 efforts on the other seven courses | 90 → 104 → 61 | 15 → 24 → 13 | 3 → 1 → 1 |

These sets informed the correction. The [strain commands](tuck.md) include both leads of the archived Schooling lesson. Its counts stayed at 5, 0 and 0. Some skin still pinches, and the rear outline looks too round on a deep tuck. The [six standing profiles](../evidence/circuit/hind-support-357/herd.jpg) show how the same stance reads on each build. Test independent mounts in motion and verify sustained performance on physical hardware.
