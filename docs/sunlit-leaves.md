# Sunlight through individual blades

[Landing at the first fence](../evidence/circuit/leaf-249/contact.mp4) · [Previous grass](../evidence/circuit/leaf-249/old.jpg) · [WebGL 2](../evidence/circuit/leaf-249/new.jpg) · [WebGPU](../evidence/circuit/leaf-249/gpu.jpg)

The light through the tips now matches the [more distant field](sunlit-grass.md). The same view and sun directions give the same multiplier at 18 mm above the ground. Below that height the effect rolls off to zero at 1.5 mm. Pressing a blade down with a hoof therefore dims it. The thresholds are artistic choices for the cut height of this turf. Existing shadows and roof cover still control the light.

## Inspecting the change

Use the full schooling scene at tick 748 and a 39° perspective camera. Set the target to (horse X − 0.58, 0.015, horse Z + 0.71) in world space. Offset the lens by (−0.59, 0.118, 0.49) from that point. The stills use the first 720 × 405 view. The linked clip uses the regular hoof camera with compact scenery, from tick 711 through 766 every five ticks, at half speed.

The following mean RGB changes from 0.10.248 were measured in the uncompressed 8-bit captures before making the JPEGs. The sunlit crop covers columns 453–719 and rows 129–164. The horse shadow sample covers columns 20–199 and rows 240–329.

| Backend | Sunlit | Horse shadow |
| --- | --- | --- |
| WebGL 2 | +3.77, +2.26, +0.25 | 0, 0, 0 |
| WebGPU | +4.04, +2.40, +0.25 | 0, 0, 0 |

TypeScript, turf, cover, mowing, sward and daylight checks passed. The turf test exercises shader installation on both combined and instanced grass, along with pressure and reverse seeks. The low angle still exposes wide bare patches between tufts and angular leaf shapes. The SwiftShader captures do not establish native performance or physical accuracy.
