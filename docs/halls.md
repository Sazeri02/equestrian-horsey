# Inside the two halls · 0.10.46

The uploaded rides show outdoor competition. These halls are original designs. Both now have entries to the collecting ring, service doors, louvres, windows and concourses in place of the grassy banks, tents and outdoor flags.

## Paris

![Paris from the saddle before and after separating the glass](../evidence/circuit/glass-vault.jpg)

These are two stages of this build, both with the concourse, over the same approach at tick 784. The upper image shows the problem with baking the glazing into the opaque building. Below, 40 tinted panes between each pair of ribs form 24 runs across the vault. They let the sky show through without writing depth over the clouds. The second capture also uses the new lighting.

## Geneva

![Geneva from beside the combination before and after the hall changes](../evidence/circuit/palexpo.jpg)

Above is 0.10.44 and below is 0.10.46 at tick 800. The wall now extends to the roof. Hangers and cable trays support the lights. The grass wedge at left has become the face of the service corridor. The intervening physics update also affects the hind legs later in the effort.

Each hall supplies a 512 × 256 linear half-float environment map computed from a point 1.8 m above centre. Paris samples the elliptical skylight, Geneva the overhead lamp banks. The maps contribute to materials such as the helmet, leather and coat. Hemisphere lighting is reduced. At the first Geneva intensity of 0.59, two sand patches (x 0–139, y 370–439 and x 230–429, y 440–493) averaged 201 and 190 in 8-bit JPEG luma. At 0.394 they read 185 and 172. Both are brighter than before the probe (154 and 138). These are screen samples, not calibrated reflectance.

## Review

Run tests/hall-light.ts for deterministic radiance and highlight checks. With Vite running, set BASE to its URL and run node tests/contact-views.mjs with FEW=geneva,paris and LENS=track,saddle,approach. For compact switching use COMPACT=1 FEW=athens,rome,paris,geneva LENS=track. These check the expected environment, translucent pane batch, and removal and restoration of outdoor elements in one scene. The images above are crops of 960 × 540 WebGL 2 gameplay on SwiftShader. Software WebGPU lost its device and fell back to WebGL 2. Native hardware still needs review.

The probes do not track local motion or parallax. Window positions and sky light are approximations. Some compact materials have diffuse shading only. Repeated flags and seating, the uniform colour of the upper walls, thin roof bars and the regular sand pattern remain conspicuous. The rider’s view also exposes bands across the mane.
