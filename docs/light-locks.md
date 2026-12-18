# Light inside the grey tail · 0.10.311

At 5808.5–5811.5 seconds in horse1.mp4 the grey lands, takes off again and flicks the pale tail high over the quarters. Watch the same effect from behind in horse2.mp4 at 58–60 seconds. The front-facing fibres in the earlier [night turn](flax.md) looked like separate dark cords when the tail crossed the floodlights.

[WebGL2](../evidence/circuit/light-locks-311/side.mp4) and [WebGPU](../evidence/circuit/light-locks-311/gpu.mp4) show the same bend on Athens Challenge grass. The left side is the 0.10.301 capture. The right side shows the current build. The camera samples ticks 2028–2184 in steps of twelve and plays at half speed. The Cinematic rig uses the same locks, vertex normals, alpha maps and motion as before. Some dark streaks remain at the strongest bend.

Each material on Selene’s tail now blends part of the direct diffuse response towards an average across a lock. Pigment controls the amount. The contribution still depends on the light after shadowing, with the original specular response over it. This approximates scattered light in pale hair. The shader does not trace rays through the fibres.

In the first 215 columns of each frame, pixels changing by over three levels of weighted display brightness averaged 127.45 to 136.64 on WebGL2 and 130.09 to 139.24 on WebGPU. Those numbers describe this comparison only. Other differences since 0.10.301 may affect the background. TypeScript, the silk tests including WebGPU material conversion, and shared lock normals passed. Hardware performance and the bright fringe under midday sun still need inspection.
