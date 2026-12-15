# Tail edges in motion

[Watch the Athens challenge](../evidence/circuit/silk.mp4). Above is 0.10.55. Below is 0.10.56. The clip crops the same trackside camera at ticks 783–861 every six ticks. Playback is at 60% speed. The source renders use the Cinematic pair and compact scenery in Chromium WebGL 2 with SwiftShader.

The bay’s tail in the long competition at 53m53s to 53m57s keeps a continuous dark centre as the horse turns. The game showed scattered dark dots against the sky. The new tail keeps 81 opaque locks and draws the 35 outer ones with a wider translucent fibre texture, fading toward their tips. They share the moving vertex buffers. The central locks cast the shadow. This adds one colour pass per horse at full detail. Performance keeps the previous solid construction.

In the original 576 × 324 JPEG frames numbered 6 through 10, I counted isolated dark pixels inside x 151–325 and y 92–170. Each pixel below 74 in greyscale with four direct neighbours at or above 74 counted once, excluding the border. The counts went from 11, 22, 47, 46 and 60 to 0, 1, 7, 4 and 0. That measures fragmentation in this view only. The mask can include scenery, and the clip is re-encoded.

The first two experiments accidentally thickened the solid hair as well. The new radius test checks individual inner locks on every mount. Run the following with the development server on port 5173.

    npx --no-install tsx tests/silk.ts
    node tests/hair.mjs --check
    BASE=http://localhost:5173/ FEW=rome,paris,geneva LENS=track,approach node tests/contact-views.mjs

The geometry check repeated 60 seeks across six mounts. The replay check covered 1,006 poses per detail level. I inspected the jump from trackside in Rome, Paris and Geneva. The ends still move in grouped locks. Overlapping translucent hairs can sort incorrectly, particularly against other transparent geometry. Check fine edges at real playback speed on a physical GPU and under backlighting.
