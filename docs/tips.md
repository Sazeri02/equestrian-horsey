# Light through grass blades

[Inspect the paired grass views](../evidence/circuit/tips.jpg). Athens in compact detail is above Aachen in balanced detail. The left image in each pair shows 0.10.90. The right shows the new treatment on the same patch of grass. Both versions use the same recorded ride, lighting and WebGPU software adapter. The close camera omits the horse so you can see where the hoof disturbed the grass.

The front and reverse of each blade now share an upward-facing normal on WebGPU. This prevents subpixel leaves from flickering between a lit face and a dark reverse face. The existing WebGL material already used this convention. A small amount of transmitted light varies with the blade colour. Each clump contains both young green tips and straw-coloured ends.

A new inner band fills gaps between clumps. The compact setting now approaches 277 clumps per square metre near the horse, up from 91. The denser setting reaches 992, up from 634. Each band grows in smoothly with distance. Existing roots stay in place when crossing cell boundaries. The irregularity and broad strokes of wear in the first upload at 54:21–54:23.6 inform the approach. The footage does not resolve individual blades.

## Checks and limitations

Use the following commands in the current source with development servers on the corresponding ports. WebGPU adds the Athens night sample. The WebGL 2 replay checks the actual streamed geometry, including press and recovery. The root test walks across 94 positions and returns to the original cell. The same 251 compact and 982 high-detail roots come back in the inner 55 cm circle. A loaded forefoot flattens the centre and a seek before the landing restores the undisturbed cover.

```
LEAVES=1 OLD=1 BASE=http://127.0.0.1:5407/ OUT=../old node tests/grain-views.mjs
LEAVES=1 BASE=http://127.0.0.1:5408/ OUT=../new node tests/grain-views.mjs
FEW=first,again,settled,fresh,hoof,compact,landing BASE=http://127.0.0.1:5408/ OUT=../new node tests/turf-view.mjs
npx --no-install tsx tests/turf.ts
```

The blades are still individual triangles. The root density and colour are artistic choices. Inspect oblique views, camera motion, wear near water, repeat patterns and the additional instance cost on representative hardware. The full lighting and grass review remains open.
