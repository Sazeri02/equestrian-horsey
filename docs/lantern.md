# Fence four under lights · 0.9.43

In the workspace review, choose **Fence four under lights**, **Olive branch**, then **Over rail**. The old wing had a dark flat face with seven bars. In the new version, each gold leaf catches light at a different angle. Switch back to **Full frame** to follow the horse against the white top pole. Pause on **Left fore** for the first grounded foot.

The [footage ledger](reference-ledger.md) records the moving passages used. The bank layout, lamp count and wing are original reconstructions. The game's night course uses four masts at the corners of the 90 × 120 m field. Each carries 18 individual light faces at a nominal height of 21 m. Their axes pass through the ground 19 m and 25 m from the centre along the two field axes. Two opposing diagonal directions approximate the cool key and warm fill. The first casts the moving shadow. Local shoe shade is separate. A baked vertex multiplier on the field ranges from 0.872 to 1.393 over a one-metre survey grid. Spectator shading varies with position and row.

## Matched comparison

The one-second movement plays over five seconds. A camera moves 1.19 m along the fourth fence during ticks 2774–2893 of the recorded C round, with the same 28° vertical field of view for each build. This inspection camera is separate from the in-game Follow, Portrait and Rider views included in the gallery. Both sides use the compact model at 680 × 384, recorded in Chromium on SwiftShader. The rail and ornament change visually. The contact model and scored opening are unchanged. All 120 paired hashes of the simulation state and shoe matrices agree. The measured separation of the gloves from their rein endpoints was zero.

| Range over 120 frames | 0.9.42 | 0.9.43 |
|---|---:|---:|
| Wing mean luma | 76.9–80.3 | 139.9–143.4 |
| Within-frame standard deviation | 17.0–17.4 | 31.2–32.7 |
| Brightest sample | 115.6–116.3 | 242.5–252.3 |
| Main scene draws | 170–180 | 167–176 |
| Main scene triangles | 151,811–156,230 | 158,603–163,516 |

The sample is a 49 × 49 square centred on the projected near wing at world coordinates (−16.43, 0.90, −14.14). Luma uses the weighted sum of encoded RGB channels with weights 0.2126, 0.7152 and 0.0722 before video encoding. The brighter highlights and deeper variation across the wing agree with the visible metal surfaces. These are image measurements. They do not measure actual arena illumination.

At tick 2834, disabling the additive glow around the lamps left every lower-frame pixel in the bottom 240 rows of the full fence view unchanged. Each bank remains readable in the close view. The game has no separate full-screen bloom pass. The moving bit ring is still difficult to resolve. No duration for a distinct second glint is established. The shade transitions and shadow penumbra could use further work, and the crowd and venue remain under review.

## Reproduce

Serve the previous source from the review ZIP under studies/source-0.9.42.zip with Vite on port 5362. Serve this source on port 5330. Use a machine with Chromium and FFmpeg.

    node tests/lantern-film.mjs
    npx --no-install tsx tests/floodlights.ts

With the Git evidence directory available, run the following from the project root. The measurements use Python with Pillow and NumPy.

    node evidence/checks/lamps943.mjs
    python3 evidence/checks/lantern943.py

The film and gallery use the game assets. The source footage stays private. The full-speed schooling ride is a separate recording with audio, in daylight. The [release notes](release.md) report the frame intervals.
