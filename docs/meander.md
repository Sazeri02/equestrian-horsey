# Fence nine in Athens

[Watch the side camera](../evidence/circuit/key.mp4) as Thalia takes the ninth numbered fence of the Attica Marathon. The 21 frames span a second at 20 samples per second. They come from the replay at ticks 10023 to 10143 with a Cinematic pair and compact scenery on Chromium WebGL 2 via SwiftShader.

I followed the bay from the preceding landing to the turn in the long competition recording at 53m50s to 53m57s. The two colours separate the ends as the camera pans, and the depth of the open sides becomes clearer when the camera cuts overhead. The shorter recording at 11.5 to 14.6 seconds shows how much of the opening a following rider obscures. I checked both the approach behind the ears and the view from behind the pair.

The new design uses blue on the left, lime on the right and a white centre band on the falling poles. Turned returns, corner posts, a patterned lower panel and open joinery give the wings depth. At full detail the lengths of timber have 7 mm bevels. Grass and sand use the same geometry. It appears on single Athens fence nines at least 1.12 m high. The original game’s courses, scoring and pole dynamics are unchanged.

Run these checks from the repository with a development server on port 5330.

    npx --no-install tsx tests/wings.ts
    BASE=http://localhost:5330/ node tests/wing-rails.mjs
    MEANDER=1 OUT=../angles node tests/contact-views.mjs
    KEYPLAY=1 COMPACT=1 PORTRAIT=1 OUT=../film node tests/contact-views.mjs

The geometry suite checked 14 designs, 1,672 wing meshes and 346 lower panels across both detail settings. The replay test dropped 80 poles in 54 assemblies and reversed the clock. No wing moved. Six angles covered the approach and exit. The slats still read as uniform paint, the garden is simpler than in the competition and the close camera can lose the lower legs behind a wing. The clip uses daylight. The reference round ran at night.
