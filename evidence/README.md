# Local version 0.9.21 review

The playable web build is already in `dist/` at the repository root. You can play without assembling this evidence.

To restore a copy of the original review site and its three downloads, run these commands from the repository root. This uses the Python 3 standard library. Allow 1.5 GB for the restored files. Choose a new output folder if you already have one.

    python3 tools/restore_review.py
    python3 -m http.server 8008 --bind 127.0.0.1 --directory local-review-0.9.21

[Play locally](http://127.0.0.1:8008/) · [Compare the rider](http://127.0.0.1:8008/kit/#hips) · [Compare the canter](http://127.0.0.1:8008/kit/#canter) · [Compare the takeoff](http://127.0.0.1:8008/kit/#poll) · [Listen to the selected sound designs](http://127.0.0.1:8008/kit/#sound919) · [Full round with live audio](http://127.0.0.1:8008/kit/#ride921)

To get only the ZIPs, run `python3 tools/restore_review.py --archives-only local-zips-0.9.21`. For an integrity check without additional disk space use `python3 tools/restore_review.py --verify-only`.

The archive is stored in parts because it exceeds the size of a single GitHub file upload. Each part is at most 3,300,000 bytes. The historical set contains the 0.9.18 review. The data, update920 and update921 sets hold the changes for 0.9.19, 0.9.20 and 0.9.21. Their maps point at unchanged compressed records. Python reads these ranges in place without writing any intermediate archives. The extras, extras920 and extras921 sets hold the two smaller downloads and distinct review assets. The script verifies all seven sets and reconstructs the exact ZIPs listed in [sha256.txt](sha256.txt). It also builds the local site without downloading anything. All movies here are captures of the game. The private reference material was used for comparison only.

The larger ZIP includes prior builds, recorded inputs, films, measurements, flags still open in the art review and the experimental comparisons. The source ZIP is the tested development distribution. This checkout also contains archival test utilities, the restoration tool and evidence data. See [the measured release record](../docs/release.md) for environment limits.
