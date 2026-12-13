# Over the first vertical · 0.9.56

In **Replays → The last stride**, compare Balanced and Deep from Grandstand. Slow the replay and watch the base of the neck as the knees come up. The hand should travel with the crest as the head reaches down. The study in the workspace includes a closer inspection camera and an uninterrupted live round with game audio.

## Changes

The skin now blends from the withers towards the poll along the neck. Separating the jaw from the lower neck reduces the bulge under the throat when the head tucks. Across the breast, the upper limb weights ease towards the midline and adjacent vertices share a portion of the load over three passes. The adjustment runs on each final mesh when first prepared. The underlying joint positions, hoof targets and controls are unchanged.

The lock roots follow the trunk, neck and poll. Tapered tips of different lengths replace the blunt tubes. Jumping uses 67 locks in Cinematic and Balanced, 37 in Performance. Dressage uses 15 knots. Their movement follows the skeleton without independent dynamics. Hard points and occasional intersections with the rider's hand remain visible at close range.

## Edge measurements

Each row compares 0.9.55 with 0.9.56 using the same inputs. All undirected body edges were checked once per pose. An edge counts once if its length falls below half or exceeds 1.5 times its length at rest. The apex sample uses tick 833 of the balanced lesson. The full sample includes 20 poses from each of two approaches and four cross-country poses. Percentages use one observation per edge per pose.

| Graphics | Edges per pose | Apex outside range | Across 44 poses | Largest ratio |
| --- | ---: | ---: | ---: | ---: |
| Cinematic | 525,000 | 14,090 → 7,727 | 0.952% → 0.761% | 11.59 → 4.54 |
| Balanced | 120,000 | 3,260 → 1,670 | 0.919% → 0.711% | 6.09 → 3.32 |
| Performance | 27,000 | 752 → 402 | 0.797% → 0.606% | 3.93 → 2.78 |

The 0.9.54 report sampled one edge per triangle. The table here recomputes the baseline using the new method. The regional groups use coordinate boundaries. In Cinematic, the neck group had 7,678 stretched edges at the apex before and 2,870 after. The elbow group had **more compression** across the full sample, rising from 3,649 to 5,956 observations. The smallest posed triangle measured 0.028 mm². These tests cannot exclude self-intersection, a reversed face or visible pinching. Check the chest, elbows and wrists on both leads before visual sign-off.

## Rig and contact

The Cinematic body has 175,002 shared vertices and 350,000 triangles. The 100 weighted joints include 79 corrective joints. Each corrective moved in the recorded poses, with the lowest individual peak weighted displacement measuring 0.303 mm. In the jumping test the revised mane, ears, nostril assemblies, feet and tail bring the subtotal to **203,505 render vertices and 398,032 triangles**. This counts seams and omits the eyes, forelock, tack and rider. The body alone remains 24,998 vertices below the target.

The primary joint and shoe matrices matched across Balanced and Cinematic. In 1,883 Cinematic poses, 1,581 loaded shoe observations against the ground ranged from −0.010 mm to +0.244 mm. The rein endpoint to hand gap was zero. The boot to stirrup landmark difference was below 0.001 mm. These checks use geometric landmarks, so finger contact, cloth intersections and physical pressure still need visual review.

## Reproduce

Run a 0.9.55 development server on port 55356 and the current one on port 5330. Execute from the current source tree with Chromium installed. The contact script is in the Git evidence directory. The review ZIP includes the paired reports and camera frames.

    mkdir -p ../flex956
    BASE=http://localhost:55356/ node tests/strain.mjs >../flex956/prior.json
    BASE=http://localhost:55356/ LABEL=prior node tests/strain-views.mjs
    node tests/strain.mjs >../flex956/current.json
    node tests/strain-views.mjs
    python3 tests/strain-report.py ../flex956/prior.json ../flex956/current.json
    npx --no-install tsx tests/rig-surface.ts
    node tests/rig-motion.mjs
    node evidence/checks/contact955.mjs
