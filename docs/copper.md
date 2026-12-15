# Copper in a dark bay coat

As the horse in the long competition film comes past the camera at 1:24:19–1:24:21 and enters shade a few seconds later, the large muscles are still distinguishable against the barrel. In our side view the dark bay lost much of that separation. The new coat warms towards the soft hair at the flank and elbow, with a copper cast over the shoulder, crest, hip and thigh. Weak irregular dappling crosses those areas. These are changes to pigment on the skin, independent of the moving reflections.

![WebGL before and after followed by WebGPU with the revised coat](../evidence/circuit/copper.jpg)

The frames follow the seventh numbered effort in the Athens Challenge. Columns show 60, 97 and 155 ticks after takeoff. Rows show WebGL 2 before, WebGL 2 after and the revised WebGPU image, all in Cinematic on SwiftShader. The side camera tracks a clear guided ride. The new coat leaves the hooves, white sock, facial star and positions untouched. The shaded shoulder still has less relief in WebGL 2. The barrel remains smooth and the colour needs a hardware check in motion.

Run `npx --no-install tsx tests/colours.ts` for the six mounts, ten light patterns and both source mesh sizes. The mean linear red channel gain was 1.80 over the shoulder, 1.22 over the barrel and 1.69–1.70 over the hip. These ratios describe the material before lighting. The source meshes remain reusable. The coat is applied to a private copy before sampling the guard hairs, with no additional lighting pass or texture lookup per frame.
