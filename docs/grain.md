# WebGPU grass and sand

[Compare the approach](../evidence/circuit/floor-ride.jpg) and [look down at the prints](../evidence/circuit/floor-print.jpg). Earlier version left, revised version right. From top to bottom the pairs are Athens on grass, Athens on sand, Geneva indoors on sand and Aachen on grass. The Athens examples use the compact detail level. The other two use the balanced model. These are software WebGPU screenshots from the same riding commands.

The old WebGPU floor displayed the broad arena colour and surface normals but skipped the fine colour variation in the WebGL material. The new node material uses the existing Poly Haven scans for two aligned samples at different scales. It repeats a second, rotated detail pattern to separate fine fibres from large patches. Daylight on grass changes with the view along the mowing direction. The sand shows rake passes with wear near the rail. The ground and inserted sand patches share a material and texture coordinates. Missing scans leave the generated detail in place.

In the competition footage at 54:03.9–54:08.6, the horse turns towards the aqueduct and lands on grass. The footing looks more uniform at that distance than near a hoof. The second upload at 21.5–23.5 seconds gives a moving chase view of the light and dark cuts. Neither clip resolves individual grains or provides calibrated colours.

## Checks

Run the commands below with Vite instances on the two ports. The capture checks that the horse and surface render without shader errors and that a pressed sand patch shares the floor material. The close view hides the horse after the landing so the print remains visible.

```
OLD=1 BASE=http://127.0.0.1:5405/ OUT=../old node tests/grain-views.mjs
BASE=http://127.0.0.1:5406/ OUT=../new node tests/grain-views.mjs
```

The table measures greyscale levels in the foreground of the 720 × 406 JPEGs. It uses the region starting at x 25, y 280, 665 pixels wide by 118 high. Contrast is the median of the standard deviations of the complete 8 × 8 blocks. Compression, lighting, viewing distance and wear affect the numbers. More contrast on its own does not establish realism.

| View | Mean before | Mean after | Contrast before | Contrast after |
|---|---:|---:|---:|---:|
| Athens grass | 92.8 | 91.8 | 1.71 | 8.45 |
| Athens sand | 151.3 | 153.1 | 1.26 | 10.24 |
| Geneva sand at night | 156.4 | 158.0 | 1.27 | 10.44 |
| Aachen grass | 107.5 | 105.5 | 7.89 | 10.87 |

The Athens close view still shows sparse dark blades and chunky sand spray. Check for shimmer and repeat patterns in a long ride. A packaged SwiftShader run paused when the interval between frames exceeded the three-second display guard. The guard stays enabled to protect the competition clock. The images do not establish hardware performance.
