# Potted myrtles · 0.10.307

At 5799.3–5801.8 seconds in horse1.mp4 there are small upright plants against the cream towers. I chose myrtle for their narrow habit. The footage does not establish the species.

Athens cream lattice fences at least 1.10 m high now have two stoneware pots facing the approach. The lip, flutes, soil and branches cast their own shadows with the fence. Each crown varies with the gate and the side. A lighter underside would make a plant glow against the wing under the floodlights, so leaf undersides have their own darker colour and reversed normals. The foliage stays outside the jump opening. The course and collision geometry are unchanged.

TypeScript and the wing suite passed. Run `npx tsx tests/myrtle.ts` to inspect the baked geometry at both detail settings across the circuit. This checks 60 tower and detail combinations on 15 Athens fences, tests leaf normals and clearance, and guards against spilling into the other venues.

[WebGL2 with compact scenery](../evidence/circuit/myrtle-307/gl.mp4) and [WebGPU with full scenery](../evidence/circuit/myrtle-307/gpu.mp4) show the approach and takeoff at 10A under the floodlights. These are half-speed replays from a clear assisted round using the 205-joint Cinematic bay. At 720 × 405 the pots remain outside the jumping line. The right number board hides the bottom of one pot from behind the horse. The compact crown looks thin and the ground needs more shade directly under the pots.

The rail test initially failed its design inventory because it omitted the existing pergola. With that entry restored, `node tests/wing-rails.mjs` checked 68 assemblies across 21 designs. All 98 drops and reverse seeks passed.
