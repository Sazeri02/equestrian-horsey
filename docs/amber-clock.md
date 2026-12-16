# Reading the Athens end board

The pass by the timing end in horse1.mp4 at 5107.5–5111.5 shows a dark tiled face above a blue support. Yellow lamp rows recede abruptly as the horse crosses the camera. The new clock uses 13 lamp rows per figure. The separate fault column stays centred when a rider goes from zero to double digits. Course and time allowed now fill the board before the first clock update.

![From the fence, the centre line and near the end board](../evidence/circuit/amber-clock.jpg)

From left to right, each row shows the previous WebGL 2 view, revised WebGL 2 and revised WebGPU. The camera moves from the first fence to the approach and the base of the display. The score is fixed at 39.83 seconds and four faults for comparison. The earlier empty panel seen in a diagnostic run came from omitting the clock call in that capture. The live HUD already sent those values.

The browser test checks all ten scores at quarter resolution, the preview, a five-character fault value, day and night rendering, final place, duplicate upload suppression and a return to the identical image. Run `node tests/lamps.mjs` against Vite and `npx tsx tests/cabinet.ts` for the depth check. TypeScript also passed. The views use software rendering. The header still fades at long distances and the board needs a moving daylight check on a hardware display. Other venues use their own boards.
