# Ground outside the WebGPU camera

On Performance, WebGPU now checks short runs of terrain triangles against the camera before submitting the visible parts. Scoring, contact tests, shadows and pressed sand patches retain the full source geometry. Only marked non-casting ground meshes enter this path. The WebGL 2 path continues to select terrain, distant ridges and gallery sections.

The [Trackside comparison at ditch 13](../evidence/circuit/ground-frame.png) caught two independent problems during development. Multiple poses in a single browser animation frame left the horse skin behind because Three updates the skeleton once per frame. The comparison now waits for the next frame for every draw. A strip of terrain still disappeared on returning to a recycled tile. Both the visibility test and the renderer now use the current index arrays after promotion from 16 to 32 bits. The earlier version could test bounds using a retired array.

## Measured cost

With BASE set to the development server address, run node tests/ground-frame.mjs. This uses recorded playback in Chromium with SwiftShader at 680 × 384 and compares the lossless canvas after restoring the camera. The counters reset on every draw and include the rest of the scene. All thirteen pairs were identical. See [the frame counts](../evidence/circuit/ground-frame.json).

| Recording | Views | Full | Selected | Reduction |
|---|---:|---:|---:|---:|
| Grass schooling | 4 | 2,229,922 | 2,205,962 | 1.07% |
| Dressage with 20–38 pressed patches | 4 | 1,439,472 | 1,341,732 | 6.79% |
| Cross-country | 5 | 1,697,569 | 1,597,513 | 5.89% |
| Total | 13 | 5,366,963 | 5,145,207 | 4.13% |

The CPU test in tests/surface-view.ts checks omitted triangles individually, rotates the camera, replaces both index arrays and reverses the source order. The complete regression suite passed on 0.10.202. The new checks and TypeScript passed on this revision. These counts cannot establish a speedup. The visibility checks and dynamic uploads have their own cost. Hardware frame pacing and longer rides remain open.
