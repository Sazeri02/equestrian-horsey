# Tracking under lights · 0.10.298

Watch the crowd behind the riders in horse1.mp4 at 5767.3–5768.8 and 5773.3–5774.8 s. The background streaks in the direction of travel while the rider stays in focus. The rear approach in horse2.mp4 at 38.5–42.7 s keeps the obstacles legible ahead.

The Cinematic tracking cameras now estimate the distance travelled in 1/52 second at night. Daylight keeps 1/94 second. The depth filter and five-pixel radius cap remain in place. Stationary, comfort, mounted and Follow shots retain the previous settings.

[WebGL2 comparison](../evidence/circuit/shutter-298/side.mp4) and [WebGPU comparison](../evidence/circuit/shutter-298/gpu.mp4) crop the same Trackside replay in Athens. Previous exposure above, longer below. Each samples 14 frames at half speed through the bend at ticks 2028–2184.

TypeScript and all 12 WebGL2 checks in tests/pan.mjs passed. Across the two resolutions, both detail settings and both shutters, the synthetic foreground had zero changed red levels, no measured colour bleed and identical results on repeat. The test also exercises the enabled cameras and comfort mode.

In the 640 × 360 Trackside frames, mean absolute horizontal RGB differences in a fixed patch of distant seating and rail (x 456–609, y 114–197) fell from 6.65 to 4.07 in WebGL2 and 5.55 to 3.50 in WebGPU. The centre patch over the saddle and horse changed by 0.034 and 0.067 levels respectively on a 255-point scale. The two paths use different scenery detail here. Compare each path against its own baseline. Software captures cannot establish real-time performance. Vertical camera travel and rotational blur remain unmodelled.
