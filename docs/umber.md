# Bay under the Athens lights · 0.10.355

At 6152.55–6157.55 seconds in horse1.mp4 the bay clears the coin fence, then turns toward the lens. The warm colour runs across the big muscles even as the glints travel. The grey in horse2.mp4 at 75.55–80.55 gives a rear and side check on the brightness of the game's much paler horse. Only Thalia changes here, in Athens jumping at night.

The four areas over the quarter, shoulder, crest and gaskin now keep more of the underlying red. The adjustment is bound to the resting skin, fading towards the midline. The face, black points, white markings and deep central barrel stay dark or light according to the existing coat. On the two source meshes, the shoulder and quarter keep about 73% of their original linear red, the crest 70% and the centre flank 38%. The colour test also checks 459 white and 2,344 barrel samples. Type checking, polish and Athens lighting checks passed.

## Trackside at Challenge 12

[WebGL2 Performance on grass](../evidence/circuit/umber-355/playgl.mp4) · [WebGPU Balanced on sand](../evidence/circuit/umber-355/playgpu.mp4)

The left half shows 354 and the right shows 355. The 15 paired samples per renderer cover ticks 14947–15045 at simulation speed. Heading, score, triangle and draw counts matched. On grass 4.47% of pixels changed on average, on sand 4.55%. Among pixels gaining at least four red levels the median change in RGB was (+7, +1, 0) on both paths, measured before encoding. The haunch still looks round and separate from the thigh at full reach. Specular response needs a hardware review.

## Live ride

Both guided night Schooling runs finished clear in 46.10 game seconds. At 720 × 405 and 0.72 render scale, the software WebGL2 run submitted 101 draws of the live scene in 48.14 seconds and software WebGPU 49 in 48.39 seconds. These counts exclude callbacks without a new draw. Replay capture at simulation speed cannot establish live frame pacing. Repeat on physical graphics hardware.
