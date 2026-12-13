# Grass and sand · 0.9.8

The new layer is visual. The simulation continues to use the competition reference plane. The ground follows support events and does not feed forces back into the judge. Changing graphics quality, scrubbing the timeline or switching to a low camera cannot change the competition result.

## What to look for

Choose Ride → Guided → Start riding and tap W three times. At the first landing, look for compression under the forefeet. For sand choose Training → Schooling test and tap W twice. At X ask for halt with H, hold still and use Space to salute. In a replay use C to change view, Space to pause and the arrow keys to step. Tracks remain through a seek and reset at a new start. There is no shared wear across competitors or separate maintenance command in ordinary play.

In the review archive open review/compare.html#footing. The slider compares 0.9.7 and 0.9.8. The last two selections isolate the surface before and after contacts on the same build. Both sets were rendered from the game in Chromium 156, SwiftShader, WebGL 2, 960 × 540. These images use inspection cameras and the running scene with the interface off. The ground-only views hide the horse. See the labelled live ride for wall-clock play.

The source references are the user-supplied recordings in [the ledger](reference-ledger.md). In horse2.mp4 at 00:14–00:30 and 00:49–01:01, grass reads as one continuous low surface from the riding view. In horse1.mp4 at 09:59–10:03 and 1:19:58.8–1:20:01 the broadside motion remains readable down to the shoe. Compare the approach, contact, canter and landing views with these observations. Neither source establishes the shape of a sand impression or the actual depth of the turf. The following material parameters are authored assumptions.

## Method

- Each support event supplies an absolute anchor, tick, speed and leg. The first traversal also stores a reference to the active foot until the mask drops. That release tick and heading drive the hind scuff. A newer release cannot appear in a restored earlier frame. The history is generated as the player moves or seeks into previously unseen time. It is separate from saved results. Water uses its existing ripple routine. The long cross-country loop retains its rolling contact pool.
- Grass clumps are seeded in metre cells. The blades taper, use varied elevations up to about 3.5 cm and recede within roughly two metres of the pair. Compression lasts through support and relaxes with a 5.1 s time constant. A small residual continues for the ride. The hind scuff has a five-tick onset and keeps its position. Two batches of translucent marks hold up to 2,048 instances each. The short displacement is inferred from speed and heading. Blade flex, soil failure and the simulated shoe are not mutually coupled.
- The sand uses a 1.75 m material repeat over darker maintenance passes, an inside track and a centre line. A press samples a fore or hind profile with an open heel. Hollow and toe ridge accumulate within limits of 18 mm down and 10.5 mm up. A square mesh section is replaced only near an impression. A 40 cm square contains 24 × 24 subdivisions at full detail and 14 × 14 in Performance. The mesh pools contain 112 and 52 patches respectively. The radius contracts in busy areas before detail is exhausted. Edge normals sample a shared surrounding strip. At distance a shaded profile takes over, up to 8,192 marks. No physical change to the plane means close inspection can show a small gap under a bearing surface. Individual tufts repeat and the distant grass remains a texture.

## Tests and measurements

The schooling test fixture lasted 16,469 ticks. Its 693 contacts and 94.6829605472165 percent result were preserved. Twelve seeks matched the expected contact sequence including the empty start. The shoe and track captures at tick 855 matched their encoded image hashes after a seek to the end and back. A newly groomed court produced different images at the same tick.

The CPU surface probe calls update every eight ticks for 2,058 samples per detail level. It checks geometry without drawing frames. All 28,086 compact and 88,922 full-detail shared-edge comparisons matched in height and horizontal normal components. The script checks that the underlying plane has no exposed triangles through the hollows and that clearing the court restores every original index. The full median, p95 and p99 were 0.5, 1.2 and 1.8 ms. Compact measured 0.2, 0.5 and 1.3 ms with a 15.3 ms spike. These are small samples on one CPU. The first full-detail trial before caching took 1.5, 3.8 and 4.4 ms. The comparison is indicative because the final boundary sampling margin is wider.

The three stadium fixtures recorded 926 contacts over 30 jumps. Every stamp occurred on a supporting limb at or below 1 mm above the reference plane. Each jump had a nearby forefoot landing mark. There were 60 landing strokes in total. In the first schooling ride 132 hind scuffs were active by the end. They are not all deep cuts. Captures at tick 748 matched between the continuous path and the reconstructed contact history. A clean field and the later, partially recovered surface yielded different images.

## Reproduction

From the source directory install dependencies as in README.md. Run npm run dev in one terminal. Run these commands in a second terminal. Browser tests default to localhost port 5173 and /usr/bin/chromium. Set BASE and CHROME to change those. Output images and measurements go to ../court.

    npx --no-install tsx tests/sand.ts
    npx --no-install tsx tests/turf.ts
    node tests/footing-cost.mjs
    VERSION=098 node tests/footing.mjs
    VERSION=098 node tests/turf-view.mjs

To regenerate the historical half of the comparisons, run the same two image scripts from the new source with VERSION=097 and BASE=http://localhost:5198/ pointing to a separately running copy of the previous source. The archive supplies both sets of images. The HTML comparison is in tools/studio/footing.html and uses those filenames. Test the browser control with PAGE set to the full URL of the served review/compare.html#footing page and run node tests/footing-page.mjs.
