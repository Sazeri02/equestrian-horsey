# Opening portrait · 0.10.61

[Packaged opening screen at 960 × 540](../evidence/circuit/idle.jpg). On short laptop and tablet screens the buttons previously overlapped Thalia's eye. They now stack below the title at widths above 760 px, heights from 480 to 590 px and aspect ratios of at least 1.1. The stack also fits a seventh button for an ongoing championship.

## Software WebGL 2

The blurred stadium now uses the compact scenery set for the menu. Only the backdrop pass uses a smaller viewport, half the width and half the height rounded up. The portrait keeps the original canvas size and detail level. Reopening the menu after a ride or resizing regenerates the background. The next idle frame draws just the horse and rider. Actual riding uses the existing quality choices.

At 1100 × 660 the background went from 780,993 to 317,263 submitted triangles and from 726,000 to 181,500 pixels. The foreground retained 221,764 submitted triangles. At 393 × 813, the second draw retained the full phone viewport and drew 199,900 foreground triangles. The phone sees a different part of the model. These are rendered counts for the portrait, independent of the mesh targets for the Cinematic horse.

The reduction in work is measurable. The effect on wall time remains uncertain. In a busy four-core software-rendering environment, cold setup through forced canvas readback took about 42 s in the earlier full-scene sample and 43–52 s in two new compact samples. Shader compilation, CPU contention and readback all contribute. This is too slow for a real-time target. Capture cold and warm frame timings on native hardware and split scene assembly and shader preparation into smaller steps.

## Repeat

Use BASE with the development server and run tests/idle-cost.mjs to check both canvases, the portrait viewport and the second frame. Run tests/home-layout.mjs to measure title, menu and footer at five sizes with and without a championship. On a served production build, tests/brief-ready.mjs exercises leaving and revisiting the briefing, changing horses and returning home. A preliminary run under heavy software rendering load timed out waiting for the first result. The repeat on the final package switched from Orion to Sienna, resized the window, cleared the first fence without penalties in 6.89 s and returned to the opening screen. Check the display interruption prompt if the renderer stalls more than three seconds during live play.
