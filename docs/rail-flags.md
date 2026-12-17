# Flags along the front row

At 1:27:13 in horse1.mp4, the grey passes a Belgian flag on the near railing. The top folds over the bar and the lower edge hangs clear of the boards. The flags are small compared with the banners along the ring. At 10–15 seconds in horse2.mp4, the rider needs to read the next fence against the crowd.

The Athens stands have 19 small flags below groups of spectators. Some share a railing and others hang alone. Both long sides share one mesh and use the existing atlas for the flags above the stands. The header stays seated over the bar. The pleats deepen toward the loose edge, which moves with the breeze on the perimeter clock at 24 Hz.

[Previous rail](../evidence/circuit/rail-228/before.jpg) · [WebGL 2](../evidence/circuit/rail-228/after.jpg) · [WebGPU](../evidence/circuit/rail-228/gpu.jpg)

![Approaching 1B with the flags on the right](../evidence/circuit/rail-228/approach.jpg)

The close comparisons use a fixed inspection camera at replay tick 842. The approach uses the Cinematic chase camera at tick 691. Software Chromium rendered both backends. The fixed views still show simplified faces and repeated poses.

## Checks

- Run `npx tsx tests/perimeter.ts` for clearance, separation and motion over four seconds. The lowest sample was 1.782 m above the field. The largest step was 5.96 mm or less.
- Run `npx tsx tests/spectator.ts` to check the two crowd representations.
- With Vite running, set `BASE` to its URL including the trailing slash and run `node tests/rail-crowd.mjs`. The two detail settings each reproduced the flag positions after seeking backward through a rail fault. The crowd settled and the recorded ride state matched between settings.
- Review in motion under the lamps and on hardware. At distance watch for shimmer in the stripes and rail bars.
