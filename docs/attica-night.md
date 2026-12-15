# Athens under floodlights · 0.10.59

Choose Athens on the circuit, then select Floodlights. All eleven Athens layouts support the evening session on turf or sand. The selector disappears at other venues. Changing cities and returning keeps the choice within the menu. The session follows the ride into the jump-off and local replay archive. Existing day entries keep their original physics and route hashes.

[Watch the approach to fence nine](../evidence/circuit/attica.mp4) on Attica Marathon. These are 21 in-engine follow-camera frames at six simulation ticks per frame, played at 20 fps. This is a sampled replay, recorded on software WebGL 2 with Cinematic actors and compact scenery. It cannot establish live frame rate.

## What to look for

In horse1.mp4 at 53:50–54:02, the dark coat holds a narrow moving line of light against the green footing and coloured boards. The ground stays readable through the turn. The second reference at 00:11.5–00:14.6 helps compare separation of the horse from its surroundings. The game uses its own stadium and course.

The four banks in the new half-float environment sit at the angles of the existing floodlight towers as seen near the middle of the ring. Opposite sides have different colour temperatures. Each bank has a tight core and broad spill. Sand gives the lower half of the reflection a warmer tint. The existing directional lights still cast shadows. This is a fixed field approximation. Light directions do not move with the horse near a tower, and illumination on the far stands still needs work.

## Reproduction

- Run npm test to check all 132 combinations of route, mount and footing, both reflection maps and invalid night entries at other venues.
- Run tests/athens-night.mjs with Node and BASE pointing at the served build with ?graphics=gl. The test checks the phone layout, four course stages, switching venues and footing, riding Vesper, retiring and reopening the saved night ride after reload.
- Serve the development build and run tests/contact-views.mjs with BASE set to that server, NIGHT=1, KEYPLAY=1, COMPACT=1, PORTRAIT=1 and LENS=0 for the film. Use MEANDER=1 in place of KEYPLAY for six views.

Still to evaluate on native graphics hardware are the moving highlights at full resolution, exposure at the rail and the cost of the first evening load. Check crowd contrast, tower spill and shadow direction against longer pans.
