# Flex at the tip of the ear

[Watch the WebGL 2 approach to contact and recovery](../evidence/circuit/pinna.mp4), then [compare four WebGPU views](../evidence/circuit/pinna.jpg) at ticks 629, 638, 656 and 690 of the guided Athens Challenge. The WebGL 2 study uses ticks 573–717 at four ticks per sample. The inspection lens moves with the horse’s head and hides the scenery. Both use SwiftShader. The clip plays at simulation speed at 30 fps.

In the uploaded competition at 1h24m45s–1h24m48s and 1h24m58s–1h25m02s the silhouette of the ears shifts with the horse’s head. The game previously rotated the entire ear rigidly. The new shape allows up to 10 mm of deflection at the tip while keeping the first 48 mm fixed in the ear frame. The shell and the fine hair move together. Each ear responds separately to listening, the rise of the body and a short forward dip and rebound at contact. The dimensional and timing choices are approximations. The video does not resolve cartilage movement.

* `npx tsx tests/attention.ts` checks six clear rounds, 109,916 simulation steps and backwards seeks. An early trial using stride phase produced a 0.242 change in the tip weight in one step at the trot to canter transition. Using the continuous height after subtracting ballistic lift and softening the reception lowered the maximum change to 0.143. These figures measure the local bend only.
* With BASE set to the dev server, `node tests/ear-flex.mjs` covers both ears on all six mounts in compact and full detail. Across 200,400 vertex samples at four bend weights the base stayed fixed. Minimum alignment of the 209,664 face normals to rest was 0.981.

The ear root still shows a hard edge in close shots and the forelock has visible bands. Watch the movement under natural light at riding distance and compare flicks from behind. The earlier landing tail limits remain open.
