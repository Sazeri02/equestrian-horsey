# The saddlecloth in motion

[See the pad from the side](../evidence/circuit/pad.jpg) with WebGL 2 above and WebGPU below. Each row follows the same Athens Challenge approach, takeoff and descent at fence seven. The camera follows the saddle and most scenery is hidden. [See the Trackside sequence](../evidence/circuit/pad-track.jpg) with the arena visible on WebGL 2. Both use Cinematic detail and software rendering.

The long competition footage around 1h23m25s–1h23m26.5s shows a dark pad with a fine, bright rim moving with the barrel. Circuit horses now wear the selected rider’s colours with light and gold piping and a white number badge. Other events retain a light pad. Both rendering paths read the quilting in the cloth’s texture coordinates. The stitch lines repeat every 50 mm along the length and height of the print. A filtered height map adds relief at close range.

The forward binding and the part under the saddle tree stay fixed. Breathing moves the lower edge with the ribs. As weight leaves the saddle the loose corner curls a little, then rebounds on landing. Each pose evaluates directly from the current gait, flight phase and contact time so seeks restore the shape. This approximates drape without simulating cloth collisions.

Run `npx tsx tests/habit.ts` to check both sides and detail settings. Sweep 27 combinations of breath, release and lateral movement per panel. Verify that the anchored region and print coordinates stay put, that the corners move, that triangles keep their orientation and that a return to a previous pose restores the same vertices.

In the close camera the bottom edge still looks stiff. Check clearance around the flap on tighter turns. A step between the boot shaft and heel is conspicuous when the ankle flexes.
