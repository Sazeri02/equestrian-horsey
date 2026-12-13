# Local version 0.9.26 review

The playable web build is already in `dist/` at the repository root. You can play without assembling this evidence.

To restore a copy of the original review site and its three downloads, run these commands from the repository root. This uses the Python 3 standard library. Allow 1.7 GB for the restored files. Choose a new output folder if you already have one.

    python3 tools/restore_review.py
    python3 -m http.server 8008 --bind 127.0.0.1 --directory local-review-0.9.26

[Play locally](http://127.0.0.1:8008/) · [After the ditch](http://127.0.0.1:8008/kit/#gatherRide) · [Live ride](http://127.0.0.1:8008/kit/#fieldRide926) · [Foreleg fold](http://127.0.0.1:8008/kit/#foldRide) · [Expert approach](http://127.0.0.1:8008/kit/#expertRide) · [The last ground stride](http://127.0.0.1:8008/kit/#hindPush) · [Cross-country takeoff](http://127.0.0.1:8008/kit/#push) · [Compare the rider](http://127.0.0.1:8008/kit/#hips) · [Compare the canter](http://127.0.0.1:8008/kit/#canter) · [Compare the takeoff](http://127.0.0.1:8008/kit/#poll) · [Listen to the selected sound designs](http://127.0.0.1:8008/kit/#sound919) · [Full round with live audio](http://127.0.0.1:8008/kit/#ride922)

To get only the ZIPs, run `python3 tools/restore_review.py --archives-only local-zips-0.9.26`. For an integrity check without additional disk space use `python3 tools/restore_review.py --verify-only`.

The archive is stored in parts because it exceeds the size of a single GitHub file upload. Each part is at most 3,300,000 bytes. The historical set contains the 0.9.18 review. The data, update920, update921, update922, update923, update924, update925 and update926 sets hold the changes for 0.9.19, 0.9.20, 0.9.21, 0.9.22, 0.9.23, 0.9.24, 0.9.25 and 0.9.26. Their maps point at unchanged compressed records. Python reads these ranges in place without writing any intermediate archives. The extras, extras920, extras921, extras922, extras923, extras924, extras925 and extras926 sets hold the two smaller downloads and distinct review assets. The script verifies all seventeen sets and reconstructs the exact ZIPs listed in [sha256.txt](sha256.txt). It also builds the local site without downloading anything. All movies here are captures of the game. The private reference material was used for comparison only.

The larger ZIP includes prior builds, recorded inputs, films, measurements, flags still open in the art review and the experimental comparisons. The source ZIP is the tested development distribution. This checkout also contains archival test utilities, the restoration tool and evidence data. See [the measured release record](../docs/release.md) for environment limits.

## How far the shoulder moves before the jump

After packaging, I repeated the [Ditch and fork measurements](../docs/gather.md) with an earlier start. From the repository root run `npm run dev` and in a second terminal run `node evidence/shoulder926.mjs`. The test uses Chromium, the full model, both forelegs and the same seven approaches. It measures the foreleg attachment relative to its rest position in the trunk frame. This includes motion of the shoulder blade. It does not measure a visible gap in the skin.

| Window around the jump, inclusive | Revision 11 maximum | Revision 12 maximum |
| --- | ---: | ---: |
| −44 to +51 ticks | 202.05 mm | 215.16 mm |
| −100 to +99 ticks | 215.05 mm | 215.16 mm |
| −100 to +99 ticks, planted only | 209.79 mm | 212.18 mm |

Both longer samples peak on Orion's wide line at fence 5, on the first tick the right forefoot is free. The old peak at tick 1027 fell two ticks before the original sample began. In revision 12 the limb releases at 1030, inside both samples. The apparent 13 mm increase in the short sample almost disappears over the longer interval. The excursion itself remains a concern. At 1030 the ankle is 188.94 mm beyond the reach of a fully extended chain from its rest attachment. Simply pinning the shoulder would break the leg lengths or move the foot. Review the timing of the support, ankle trajectory and trunk position together.
