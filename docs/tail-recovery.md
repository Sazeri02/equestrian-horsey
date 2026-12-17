# Tail recovery after landing

[Watch the bay at Athens fence 11](../evidence/circuit/tail-recovery.mp4) · [Inspect 100 landings](../evidence/circuit/landing-227.json)

In horse1.mp4, watch the dark horse at 4813.3–4813.7 seconds. The tail swings up above the point where it joins the body. Compare the grey at 5235.6–5236.6 seconds. The hair is high as the forelegs take the load and falls back as the horse moves on. These clips show why the brief lift and the return both matter. Broadcast perspective and motion blur limit any estimate of the height.

The game clip isolates the moving rig. It runs at half speed from 300 ms before touchdown through 500 ms after, with four simulation ticks between frames. The measurements below are from a separate set of five archived traces on the full mesh. They track the first long lock relative to its root. Positive values mean the tip is higher than the root.

| Time | Lowest | Median | Highest |
| --- | ---: | ---: | ---: |
| Touchdown | −637 mm | −325 mm | +118 mm |
| Peak at 100–158 ms | −466 mm | −102 mm | +344 mm |
| 300 ms | −700 mm | −462 mm | −243 mm |
| 450 ms | −1030 mm | −892 mm | −838 mm |

The tip rose above its root on 27 landings. Every sampled peak was at least 147 mm higher than at contact. By 300 ms the tip had dropped at least 200 mm from the peak, and by 450 ms it had fallen at least another 296 mm. The largest movement in a single 120 Hz step was 58 mm.

## Reproduce

With the source server running on port 5173, run `BASE=http://localhost:5173/ VERSION=recovery node tests/landings.mjs --recovery`. Add `--quick` for seven cross-country landings. The new check tests the rise, timing, fall and settling distance alongside the existing continuity, socket and clearance checks. Its thresholds are engineering bounds for these traces. They cannot establish anatomical accuracy.

The historical `--check` option still requires the peak to stay at least 75 mm below the dock and occur after tick 12. Of 100 landings, 49 miss one or both of those limits. This diagnostic leaves the animation and the historical assertions intact. Review the outer strands on other coats and test the rebound between closely spaced efforts before adjusting the motion.
