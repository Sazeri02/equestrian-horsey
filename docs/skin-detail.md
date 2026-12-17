# Cheek pigment and surface grain · 0.10.252

[Watch the Athens Close-up lens](../evidence/circuit/complexion-252/face.mp4) through the fold and recovery. The sequence uses WebGL at 960 × 540. It samples the third effort every seven simulation ticks, from 29 to 134 ticks after takeoff, with simulation timing preserved. SwiftShader rendered it offline. It cannot establish native frame rate.

[Compare the cheeks](../evidence/circuit/complexion-252/comparison.jpg) in the balanced lesson at tick 910. The upper crop shows the old complexion from 0.10.250. The lower crop uses the new face map. [View the WebGPU result](../evidence/circuit/complexion-252/angle.jpg) from the side. These diagnostic lenses magnify an area the competition video cannot resolve.

Hard changes in the old shader made some freckles look like squares. The smaller sun spots now use overlapping ellipses baked into the same filtered texture as the brows. Each rider has a distinct pattern. A separate seed keeps the lip contour unchanged. The pores affect colour, roughness and the direction of reflected light. The shaders use two oblique projections of the existing mipmapped noise tile in the resting face coordinates. An earlier two-wave test left a visible diagonal weave.

The expression test counts distinct local minima in the green channel over a 39 × 21 mm patch on each cheek. There were 180–274 per cheek on the detailed face and 149–249 on Performance. A single freckle can contribute more than one minimum. This check catches lost texture detail. It cannot assess skin realism. Type checking, peak shadow and visor checks passed.

The jaw still meets the neck abruptly at some angles. In profile the hair looks carved and the helmet webbing lacks depth. Inspect the strap beside the ear and below the chin against horse1.mp4 around 5401 seconds.
