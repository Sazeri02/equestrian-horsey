# The tail in motion

Choose **Ride → Guided → Start riding**. Press **C** three times to watch from the side, then tap **W** three times. Look behind the saddle as the rider opens at the hip. In the rear view, watch which way the tail moves as the horse finds its next stride.

For the comparison use **review/compare.html#tail** in the review archive. Try **Side by side → Tail lift**, then step two frames toward **Sweep**. In **review/studio.html**, choose **Croup and tail**. Choose **Open** and press **Play ¼×**. Drag to orbit. The playback advances at most three simulation ticks per displayed frame so it can run slower under load. Choosing a bookmark, stepping, dragging the slider or hiding the tab pauses the study. The player stops at the end of the stride. Press Play again to start at the beginning. Choosing a surface that hides the hair redirects this camera to the flank.

## What went wrong

The hair has a curved central guide. Earlier versions distributed the locks along two fixed directions in the horse’s local frame. Near the top of the flick, one of those directions could run almost parallel to the tail. The cross section then collapsed until the hair looked like a single thin cord in profile.

The new guide provides a tangent and two perpendicular axes at every station. The axes follow the bend. The locks, their tapered rims and the smaller trailing strands rotate around the guide. A delayed lift runs down the hair, followed by an outward sweep and a settling motion. The moving cross section uses both the jump and the phase of the following stride. No previous frame is needed to restore a pose on a reverse seek. The geometry remains a single draw with 78 locks in Full and 32 in Performance.

The first correction kept the volume but made the end of the tail curl too tightly. I shortened the delay, softened the change in curvature at recovery and spread some tips beyond the main silhouette. The close camera still shows clusters rather than individual hairs. The bundle has no general collision solver for each loose lock against the hindquarters, and the motion still needs scrutiny over combinations, slopes and changes of lead.

## What the graph measures

For each of four stations along the central guide, calculate the centres of the individual locks from the actual triangular sections in the WebGL position buffer. At each station project the centres onto twelve directions in the plane perpendicular to the central lock. The span is the largest projection minus the smallest for a given direction. Take the minimum over directions and stations. The result is a test for a flattened bundle. It excludes strand thickness and the tapered ends. A narrower span does not always imply a worse pose.

| First vertical, full model | Earlier span | New span | New tip height above dock | New lateral offset |
| --- | ---: | ---: | ---: | ---: |
| 716 · First forefoot | 44.1 mm | 111.4 mm | 333 mm | 201 mm |
| 728 · Tail lift | 9.5 mm | 111.2 mm | 588 mm | 420 mm |
| 732 · Studio bookmark | 15.6 mm | 110.4 mm | 629 mm | 453 mm |
| 740 · Sweep | 61.9 mm | 106.7 mm | 499 mm | 429 mm |
| 780 · Next stride | 159.3 mm | 104.2 mm | −1191 mm | −130 mm |

The comparison samples 1,006 ticks per detail level across a clean vertical, a back-rail touch, a night jump, a cross-country landing and dressage. Of 2,012 poses in the earlier model, 331 had spans below 80 mm. The smallest measured span in the revised model was 94.06 mm. The 85 mm test threshold is an internal regression limit. These are model dimensions. See the [viewing record](reference-ledger.md) for qualitative comparisons to both uploads.

A separate test covers 100 landing windows and checks the maximum step of the central tip in the moving frame, clearance from knee to bit and motion at the shoulder. The maximum central tip step increased from 79.3 mm to 88.1 mm at 120 Hz, below the existing 115 mm limit. The extra motion is visible. In the 277-tick matched jump, the simulation, leg points and neck inclination agreed at every tick. This change affects appearance only.

## Reproduce

Use the source and development setup in README.md. For the previous build use studies/source-0.9.14.zip in the review archive. Extract it separately, install dependencies and start npm run dev -- --host 127.0.0.1 --port 5204 --strictPort there. Run the current source on the default Vite port 5173. With Chromium, Playwright and FFmpeg available, run the following from the current source with BASE otherwise unset.

    BASE=http://127.0.0.1:5204/ VERSION=914 node tests/hair.mjs
    VERSION=915 node tests/hair.mjs --check
    VERSION=915 node tests/rig.mjs
    VERSION=915 node tests/landings.mjs --check
    BASE=http://127.0.0.1:5204/ REACH=../follow914 node tests/reach.mjs --film --check
    REACH=../follow915 node tests/reach.mjs --check --film
    node tests/tail-compare.mjs
    bash tests/reach-film.sh ../follow914 ../follow915
    node tools/studio.mjs
    cp ../review/studio.html ../staged915/kit/
    STUDY=http://localhost:4205/kit/studio.html node tests/studio.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers xvfb-run -a -s '-screen 0 1320x860x24' node tests/studio.mjs --firefox

For the paired film I reused the actual first-vertical captures from 0.9.14. To reproduce them, run the older capture command above. The side view is the top row and the following camera the bottom row. Each panel uses 832 × 468 pixels. The four panels use the same 70 simulation times from ticks 564 to 840. Their combined silent film in motion/tail915.mp4 uses a fixed 30 fps. The live recordings and wall times are in [the performance report](release.md).
