# Light on the rail · 0.9.37

In the 0.9.37 workspace review, open Light on the rail. Choose Hooves and use the Left fore and Right fore buttons. The readouts show each forefoot’s height and the number of changed pixels between the two versions. The same study is in review/compare.html in the review ZIP. One second of simulation plays over five seconds. The continuous game recording below the comparison includes sound and the live frame timing.

## What changed

Performance mode on software WebGL, including automatic selection, now reads the depth attachment of the moving directional light. A comparison sampler filters the result of testing the receiver against the stored surface depth. The light, the shadow camera, the 512 × 512 texture dimensions and the meshes keep their previous settings. The title, full detail, WebGPU and hardware rendering paths retain their existing shadows.

For a fractional position f in one axis of the map, Three.js soft filtering combines four comparisons in proportion to 1−f, 1, 1 and f. The new shader pairs the first two with total weight 2−f and the second two with weight 1+f. This gives four filtered texture reads for the two axes combined. Short turf keeps its narrower filter with one read. The original packed colour attachment remains available for other shaders. The new depth texture replaces the render target’s depth buffer. The existing shoe shade and light positioning are unchanged. On leaving the venue the renderer restores the original material hooks before releasing the shadow map.

The weight test covered 2,359,296 combinations of binary depth patterns and subpixel positions. The maximum computed difference in double precision was below 2 × 10⁻¹⁶. The test also reuses a shared material and switches scenes four times. Real shader precision and packed versus depth texture storage introduce small differences.

## Check the landing

On Thalia’s first schooling vertical the left fore reaches the grass at tick 716. The right fore is still 335 mm up. It touches at tick 723. Both builds recorded the same contact masks, shoe shade values, pose and simulation hashes and draw counts over 120 samples. See [the ledger](reference-ledger.md) for the distinction between reference observations and the game.

| Paired views | Pixels compared | Changed pixels | Maximum change in one channel, out of 255 |
|---|---:|---:|---:|
| 120 Trackside frames | 31,334,400 | 801 | 9 |
| First and last fixed fence views | 522,240 | 12 | 6 |
| Nine other views including night and water | 2,350,080 | 39 | 5 |

Counts use original browser PNGs before movie encoding. Only one landing pixel changed by more than eight levels. In a separate temporal check, with the horse hidden, a fixed camera watched the rail while the sun followed 32 successive positions spaced 5 cm apart. At a combined absolute RGB change of at least six, the mean number of pixels that changed between frames rose from 0.87 to 1.23. The maximum deviation from an integral shadow texel shift was 1.71 × 10⁻¹³ texels. A few pixels can still flicker.

## Rendering time

Chromium 156.0.8078.79, Linux x86-64, WebGL 2 on ANGLE SwiftShader, 680 × 384. Each row covers 32 measured draws per build. The previous and current versions ran in that order, then in reverse, in separate tabs of one browser. Each pass discards four warm-up draws and measures 16 draws, five simulation ticks apart. The time includes stepping, pose, rendering and a synchronous one-pixel read. No screenshots or video recording ran in these windows. Values are milliseconds.

| View | Prior median | New median | Prior p95 | New p95 |
|---|---:|---:|---:|---:|
| Approach | 109.6 | 101.8 | 156.5 | 139.1 |
| Turn | 88.4 | 81.9 | 110.7 | 102.3 |
| Landing | 96.9 | 86.3 | 116.1 | 119.2 |
| Sand | 82.9 | 82.9 | 109.2 | 94.1 |
| Bank | 91.2 | 86.4 | 139.2 | 161.6 |
| Water | 117.3 | 110.3 | 157.7 | 172.8 |

Across the three schooling views the median fell from 97.2 to 90.4 ms and the slowest draw rose from 157 to 203 ms. Across the other three views the median fell from 93.5 to 90.6 ms and the slowest draw fell from 368 to 250.4 ms. No draw calls or triangles were removed in these comparisons. The medians improved in five views, but there are still long waits on this machine. These short samples do not establish an improvement on hardware. See [the release record](release.md) for a recorded ride.

## Reproduce

Use the current checkout and the previous version from git commit 6b9ccad. You can also extract the new source ZIP and studies/source-0.9.36.zip from the workspace review. [Test reports](../evidence/checks/) are available directly in the repository. In each source directory install dependencies with npm ci. Use npm run dev -- --port 5356 --strictPort for 0.9.36 and npm run dev -- --port 5330 --strictPort for 0.9.37. From the new directory, with Chromium, FFmpeg, Python 3, NumPy and Pillow available, run

    npx --no-install tsx tests/daylight.ts
    node tests/light-film.mjs
    BASE=http://localhost:5356/ VERSION=936 node tests/pace.mjs
    BASE=http://localhost:5330/ VERSION=937 node tests/pace.mjs
    node tests/light-cost.mjs
    node tests/light-cost.mjs --field
    python3 tests/light-pixels.py
    BASE=http://localhost:5330/ node tests/stress.mjs

This run reused the existing 0.9.36 images from the preceding study. The review download contains selected pairs and all measurements in review/light937, review/light937.json, review/field937.json and review/pixels937.json. The comparison generator writes every PNG. The continuous rides can be compared using the two recordings in the workspace review using the following command from the source tree, with the path adjusted to the restored location.

    python3 tests/flow-live.py the-last-stride-review/motion/live-trackside936.mp4 the-last-stride-review/motion/live-trackside937.mp4

That script checks the central image in two 44-second windows. Image change is sensitive to video compression and camera movement. The independent animation callback timings are in the release record.
