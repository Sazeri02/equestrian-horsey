# Breathing through the turn · 0.10.64

[Watch Thalia breathe](../evidence/circuit/nostril.mp4) · [Compare both sides](../evidence/circuit/nostril.jpg)

The comparison shows the previous surface above and the new one below, using the same poses and focal length. The film shows 24 samples of an Athens replay from tick 116 to 208 at 18 fps, or 60% of real speed. The camera follows the muzzle. Arena lighting remains in place and the scenery is hidden. These are diagnostic WebGL 2 renders.

The previous nostril grew as a whole. A changing fold now opens the lower rim farther than the tip and holds the edge against the face. The base follows the depression in the rest mesh. An angular fit describes its height around the opening. A gradient controls specular reflection inside the opening and a short translucent edge blends into each horse's coat. The fold receives shadows but does not cast a separate shadow. The breathing cycle follows the ribs and responds to exertion.

For all six mounts, two sides and both mesh settings, the check compared 72,576 triangle pairs. The smallest dot product between corresponding face normals was 0.826. The seam matched at both extremes, with zero measured movement on the outer ring and 8.62 mm maximum movement within the fold. The clip used 15.7% to 85.5% of the available motion. A repeat seek returned the same opening.

The fold still sits over the face. The dark inner surface approximates depth. Check the transition under floodlights, the whiskers, lip line and bridle at close range, and transparent sorting on native WebGPU hardware. Neither reference video resolves the cartilage at this magnification. The shape is an artistic approximation.

With the development server running on port 5330, use a separate output folder for each capture.

```sh
export BASE=http://127.0.0.1:5330/
node tests/nasal.mjs
OUT=../muzzle node tests/muzzle-views.mjs
MOUNTS=0 ROLL=1 OUT=../muzzle-film node tests/muzzle-views.mjs
```
