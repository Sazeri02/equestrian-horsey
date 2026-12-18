# Night floodlights · 0.10.299

In horse1.mp4 around 5782.3–5784.3 s the low camera looks up past the rail and sees sharp diagonal rays around a distant bank. The former glow spread almost horizontally. Each outdoor bank now has a soft halo and six tapered rays on the same camera-facing surface. The texture compensates for the rectangular sprite so the diagonal arms stay 60 degrees apart. Warm and cool banks retain their colours. This is a photographic effect. It does not alter the light on the ground.

[WebGL2](../evidence/circuit/rays-299/side.mp4) and [WebGPU](../evidence/circuit/rays-299/gpu.mp4) each put the previous glare above the new one. These are upper crops of the moving Trackside view in Athens, ticks 2028–2184 every 12 ticks at half speed. Watch the lamp pass behind the helmet and jacket. The renderers use different scenery detail.

TypeScript passed. With BASE set to the local development server, `node tests/bank-rays.mjs` checks the six intensity peaks, transparent corners and depth-write setting at all four banks. Doubling each texture dimension from 128 to 256 costs approximately 1 MiB extra for four RGBA textures including mipmaps. No extra draw calls in the WebGL2 comparison.

The fixed sprite approximates glare without a full optical model. Test brightness in motion at native resolution, including a partial obstruction by a flag and a view straight into a bank.
