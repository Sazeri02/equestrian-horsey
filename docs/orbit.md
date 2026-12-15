# Eyelid and coat transition

[Watch the eye during the Athens replay](../evidence/circuit/orbit.mp4) or [compare the two sides](../evidence/circuit/orbit.jpg). Earlier build on the left, revision on the right. The bay blinks in the upper row. The grey keeps its eye open during the same part of its run. The film shows ticks 119–147 at 15 fps, one eighth of simulation speed. The camera follows the head in isolation with the Cinematic rig and arena lights. These are diagnostic views on software WebGL 2.

In the long competition upload at 54:58.1–55:00.3 the brow, cheek and bridle read together as the horse carries its head through successive strides. The detail of a lid is too small for direct measurement. The earlier game close-up showed a detached-looking eye with a hard edge and a dark round patch, especially on the grey.

The upper and lower lids now extend out over the hollow around the eye. Their coverage falls away sooner at the corners. The seam still follows the existing blink motion. Each coat gets a hair colour transition over the brow and cheek, preserving a dark area towards the tear duct. The first trial produced heavy lower bags and tabs at both ends. Varying the depth and tapering the coverage reduced these.

## Checks

Run the following against a Vite instance on port 5330. GPU=1 on the portrait command selects the software WebGPU test path. The portrait tool shares one renderer between successive horses to follow the same scene disposal path as the game.

```
node tests/eye-contact.mjs
FILM=1 MOUNTS=3,0 OUT=../eyes node tests/eye-views.mjs
npx --no-install tsx tests/orbit.ts
```

Across six mounts, two sides, two eyelid densities and 101 closure amounts, the 72,720 sampled margins had no inversion or gap at the corners or full closure. The smallest sampled local clearance above the cornea was 0.925 mm. These are margin checks only. The pigment test covers both 21-joint meshes and the 205-joint mesh. It checks the area changed on each side, the unmodified inner region, value ranges and the original shared colours.

The eye remains a curved surface. The lid is a separate transparent mesh. Watch for sorting around the lashes and reins, excessive shadow under the brow and inconsistent reflections in motion. WebGPU still lacks the fine WebGL coat grain in this version. Neither uploaded video resolves the texture of a horse eye at this scale.
