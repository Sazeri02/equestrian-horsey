# Over the first vertical · 0.9.10

Choose Replays → Clear schooling round and switch to Trackside with C. For two versions of the same ride open review/compare.html#reach in the review archive. Select Side by side and press Play. Use the frame buttons to compare the knees before and after the white upright. Switch to Follow for the recovery. The old picture is on the left. Both come from the game's renderer.

## Two moving references

I reviewed two overlapping samples of the close leftward pan in horse1.mp4 at eight samples per second. The first ran from 1:19:58.75 to 1:19:59.65 and the second from 1:19:58.94 to 1:19:59.94. The rider and shoulder pass behind a blue post. At 1:19:59.065 the forelegs are tight beneath the chest and the crest is almost level. At .190 the rider is still forward as the knees begin to open. By .315 one foot is reaching down. At .440 the horse tips steeply onto the forehand. At .565 and .690 the tail is streaming above the dock. It has come down considerably by .815.

In horse2.mp4 I revisited 00:58.55–01:00.15 at five samples per second. The rider rises against the board and the hind feet tuck over the yellow rails. From 00:59.55 to 00:59.75 the tail fans to the side as the rider comes upright. By 00:59.95 the pair are through and the camera still looks down the line. The side view tells us about load transfer. The rear view makes the lateral motion and timing visible.

These are observations from the supplied files. The short windows were sampled from the moving videos at the rates given. No audio was requested in this pass. The 480 × 360 sources, occlusion and different fences limit the comparison to the order and character of movement. The angles and distances below are measurements in our game only.

## Motion checks

| Quantity | 0.9.9 | 0.9.10 |
| --- | ---: | ---: |
| Base of neck to poll, degrees above horizontal at tick 675 | 25.2 | 15.3 |
| Leading elbow to carpus, degrees down at 695 | −17.6 | 4.2 |
| Same segment at 710 | −1.5 | 22.7 |
| Largest neck inclination change in one tick, 713–724 | 2.38° | 1.20° |
| First and second forefoot on the grass | 716, 723 | 716, 723 |
| Central lock tip above dock at 735 | 6.6 cm | 41.1 cm |
| Central lock lateral offset at 735 | −3.0 cm | 18.2 cm |
| Maximum central tip movement per tick in horse coordinates | 6.51 cm | 6.04 cm |

The new shoulder slide and elbow solve start opening the carpus before the lead foot reaches out. The neck reaches over the pole, yields on landing and then returns. A length-constrained guide with limited changes of bend carries a delayed pulse from the dock to the tips. Each lock uses the same guide plus its own length, width, direction and curl. The rise peaks 19 ticks after first contact. Phase, lead and time relative to the landing event drive the guide, including when a replay goes backwards. The old debug tip was measured before applying the landing rotation. The new test samples a vertex at the very end of a lock in both versions. The new debug tip and that vertex differ by less than a micrometre.

The 277 public simulation states from ticks 564–840 were identical between builds. All 1,670 sets of four shoe transforms matched the archived 0.9.6 fit survey. The previous fit check initially rejected the intentional pose changes. After checking the revised poses and deformation, I kept the original fitting inputs in tools/fold/poses.json and saved the 90 new regression poses in tests/traces/reach-poses.json. The test separately requires the old spine, hind chains and shoes. The proportion of sampled full-detail schooling knee faces outside 50–150% of rest area fell from 0.161% to 0.147% on average. No sampled face fell below 20% in either mesh. The night jump still reaches 11.41% outside the 50–150% band on one frame. The six rig checks include repeated jumps, dressage, the field, compact geometry and the floodlit arena.

The live broadcast has a much steeper descending trunk, a more pronounced hind kick and a higher tail than our first schooling effort. The rear approach in the game leaves more room around the wings. The solver still works around an authored flight path and a single guide for the locks. It does not solve collisions of individual hairs with the hindquarters. The knee crease and shoulder still need work on larger fences.

## From the stadium to the bank

The first six rig windows missed a problem on longer cross-country efforts. A new test samples every tick from mid-flight to 54 ticks after the recorded landing on 100 efforts. The runs include eight clean schooling efforts, eight in the rail-contact ride, fourteen in the floodlit round and two field rides with 35 efforts each. Compare review/landings-099.json, landings-first.json and landings-910.json.

The socket check measures how far the animated point of the shoulder travels from its bind position transformed by the moving trunk. The existing rig limit is 22 cm. Ten landings exceeded it in 0.9.9. The first shoulder revision improved the opening in the stadium but increased that count to twelve on the field rides. Maximum travel rose from 27.60 cm to 28.37 cm. Driving the chest straight from the foot distance corrected the excess but caused an abrupt movement in the tail. The game now anticipates the longer reach of banks and ditches, pivots the chest around the hindquarters, compensates at the neck and reserves a smaller adjustment for the slope.

All 100 efforts now pass. Maximum shoulder travel was 21.68 cm. Maximum tail displacement was 6.37 cm per tick in the horse’s moving frame. The minimum projected distance from the carpus to the bit was 27.28 cm. This last measure does not establish precise clearance between the two mesh surfaces. In the bank comparison, ground support changes from neither forefoot to one at tick 19055 and to both at 19063. Six matched Trackside views span ticks 19010–19076.

## Rider and tack

The final Follow view shows the tail trailing between the hocks at 676, displaced to the right at 736 and down again at 776. The rider is upright by the latter two views. The forelegs and the rider’s hands are easier to compare in Trackside. At the apex the pelvis marker is 139 mm above the saddle datum in the schooling rig check. This measures the position of a joint. It is not the physical gap between cloth and leather.

Across both meshes, no sampled rein centre entered the horse in 176 poses. A dense test of the hem against the upper breeches found no intersections in 2,080 poses. The largest local hem change between consecutive ticks in these samples was 12.48 mm. The clothing probe now excludes its initial zero-filled buffer from the step measurement. These checks cover points on selected surfaces. Boot pressure, leather thickness and complete cloth collision still need visual review.

## Reproduction

Start the development server at port 5173. The commands below run from the source root. A second, frozen 0.9.9 source tree on port 5199 supplied the earlier renders. Both data sets ship in the review archive. To repeat just the comparison pass the two extracted JSON paths to tests/reach-compare.mjs. Rebuilding the old renders requires the older source.

    BASE=http://localhost:5199/ REACH=../reach099 node tests/reach.mjs --film
    REACH=../reach910 node tests/reach.mjs --check --film
    node tests/reach-compare.mjs
    bash tests/reach-film.sh
    VERSION=910 node tests/rig.mjs
    BASE=http://localhost:5199/ VERSION=099 node tests/landings.mjs
    VERSION=910 node tests/landings.mjs --check
    BASE=http://localhost:5199/ VERSION=099 node tests/bank-landing.mjs
    VERSION=910 node tests/bank-landing.mjs
    REFERENCE=../review/foreleg/surface-096.json VERSION=910 node tests/foreleg.mjs
    VERSION=910 REQUIRE_CLEAR=1 node tests/strap.mjs
    BASE=http://localhost:5173/ VERSION=910 CLEAR=1 DENSE=1 node tests/hem.mjs
    node tests/fit.mjs
    node tools/studio.mjs
    STUDY=http://localhost:4200/kit/studio.html node tests/studio.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers xvfb-run -a -s '-screen 0 1320x860x24' node tests/studio.mjs --firefox
    node tests/reach-page.mjs

The old material was recorded before adding the reverse-seek assertion to the harness. The registration test for the new build seeks to ticks 747, 615, 735, 705, 646 and 735 and compares every tail position with forward play. Each WebGL 2 view samples 70 frames at 832 × 468 from 564 to 840. FFmpeg stacks them into a single 30 fps silent comparison, keeping the cameras and versions in sync. Set PAGE to the served review/compare.html#reach to check the player separately. Use motion/live910.mp4 to judge the actual speed on this machine. The standalone studio includes the current pair and landing timing.
