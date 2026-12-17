# Floodlight banks in Athens

The night final in horse1.mp4 at 1:34:25–1:34:42 sets the colour and contrast reference. The riding view in horse2.mp4 at 37.5–41.5 seconds keeps the fence easy to read between the tall masts. The precise lamp design is original.

[Both banks at replay zoom](../evidence/circuit/lamps-281/reflectors.jpg) · [Schooling from the saddle](../evidence/circuit/lamps-281/bank.mp4)

The upper row shows the warmer bank and the lower row shows the cooler bank. From left to right the crops are 0.10.280 WebGL 2, 0.10.281 WebGL 2 and 0.10.281 WebGPU. These are diagnostic lenses aimed at the glow of each bank. The target shifts slightly with the new reflector depth. The clip stacks a crop of the previous WebGL 2 view above the revision at Performance detail, ticks 585 through 717 in steps of 12. The offline replay runs at 10 fps.

The old posts cut through the lamps. The new crosshead sits behind the bank with two braces and a short central support. Open rails carry eighteen housings with hoods, shallow reflectors, bright centres and a little variation in output. A wider halo with a horizontal streak softens the silhouette. Light on the grass and shadow directions are unchanged.

The full npm test suite passed, including reflector geometry, Athens light, crosslight and gallery shade. In WebGL 2 the saddle camera at ticks 0, 370, 710 and 1500 submitted 2,676–3,722 extra triangles per frame and zero or one extra draw call. WebGPU shows a stronger amber halo in the close view on SwiftShader. Check additive colour, highlight clipping and motion on a physical GPU. The glow is a depth-tested sprite. It does not simulate the camera aperture or automatic exposure.
