# Fence detail at a distance · 0.10.353

Watch the late approach in horse2.mp4 at 75.55–77.55 s. The posts stay distinct throughout the chase, even when details on the brackets are hard to resolve. Horse1.mp4 at 6149.05–6152.05 s shows how small the distant frames look as the camera rises.

The renderer keeps the post, trim, cups and strip at all distances. It appends the stamped openings to the fixed assembly's index buffer. Once even the nearest edge of the bounding volume is far enough for a 22 mm opening to project to about one pixel, the renderer skips that part of the buffer. Zooming in restores the full range. The same geometry still contributes to the contact bake. The memory and setup costs remain.

## Athens Challenge approach to fence 12

Comparison films put 352 on the left and 353 on the right. Matches cover 15 game camera frames per renderer from ticks 14939–14995 at 30 fps with Thalia. Both captures used software rendering.

| Camera and surface | Fewer triangles per frame | Mean share of RGB pixels changed |
| --- | ---: | ---: |
| [WebGPU Balanced Follow on sand](../evidence/circuit/sockets-353/playgpu.mp4) | 18,540–19,980 | 0.0081% |
| [WebGL2 Performance Trackside on grass](../evidence/circuit/sockets-353/playgl.mp4) | 0 | 0.00016% |

The narrow side view keeps the visible support close. The new order of the merged faces can affect a few pixels even with the full index range. Heading, score and draw calls matched. Counts include renderer passes. Test sustained hardware frame times and watch for popping on long zooms. Each frame uses the main camera's choice for the auxiliary views.

Type checking and wing clearance tests passed. Browser checks covered 70 assemblies, 102 independent releases and reverse seeks. They verify that each omitted index belongs to the adjustment strip, that the aqueduct has separate supports and that changing focal length restores full detail.
