# The open water in Athens · 0.10.114

At about 1h20m17s in horse1.mp4 the horse crosses a vivid blue open water between clusters of palm fronds, pale rocks and low dark crevices. The white takeoff edge and paired flags read clearly against the turf. I used the spacing of those groups to frame the direction of travel.

![Approach and banks](../evidence/circuit/oasis.jpg)

Top row compares the previous and current approach in Athens on WebGL 2 with full scenery. Below are overhead side views in Athens and on sand at stop eight on WebGPU with Performance scenery. These are inspection cameras in the game scene using software graphics. The rider camera shows the trees, while Trackside omits the crowns and trunks to preserve visibility. Check for popping on a camera switch and obstruction in other lenses.

Run tests/water-views.mjs with Node against Vite. Set RICH=1 for full scenery, GPU=1 for WebGPU, SITE=7 and SAND=1 for the second location. Set OUT separately for each.
The planting test built 54 pools on each detail level. All bank vertices lay at least 14.8 mm outside the marked width. The six Athens layouts include palms. The largest bank mesh on a single jump used 8,588 triangles at full detail and 3,576 on Performance. The geometry is decorative and does not change scoring or the horse's path.

The water surface still looks fixed. Palm fronds need wind response and the stone faces need smaller surface detail and more convincing shadows. Verify the approach at speed on hardware.
