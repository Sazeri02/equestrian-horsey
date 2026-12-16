# Markopoulo research ledger

The Last Stride is independent fiction. The athletes, horses, courses, event identity and results are original. The photos, video links and source reports stay outside the game. The bookmarks refer to captures made by the browser renderer, named in the evidence folder.

| Evidence and location | Confidence | Observation and use | Bookmark |
| --- | --- | --- | --- |
| R01, federation facility description, outdoor arenas paragraph | documented measurement | The grass is 90 × 120 m. The dressage sand is 80 × 40 m. In the game these become separate level planes. | chase, halt |
| R01, cross-country paragraph | documented measurement | The facility description gives 5,710 m and approximately 35 obstacles. The game uses 35 numbered questions as an adaptation. The race length comes from R06. | water |
| R02, architects’ project description | single-source estimate | The equestrian centre is to the north, with racing facilities to the north-east and the cross-country site to the south. The text distinguishes 6,000 permanent places for jumping and 2,000 for dressage. This informed the smaller second stand and the open landscape. The meshes do not make a capacity claim. | chase, diagonal |
| R06, PDF p. 27, 17 Aug team dressage and cross-country results | documented measurement | 5,570 m, 570 m/min, 9 min 46 s allowed, 19 min 32 s limit. A 10 min 01 s row adds 6.00 to 58.80 for 64.80. The game uses 15 × 0.4 = 6 and rounds partial overtime seconds up. The rounding choice is an adaptation. | exit |
| R06, PDF p. 109, Round A advancement note, and p. 114, final table | documented measurement | Twenty riders plus ties advance. The recorded 86, 69 and 59 s are historic times. The authored tracks have their own allowances derived from length and target pace. | night, relief |
| R07, Olympedia individual jumping, Format | single-source estimate | Three qualifying rounds, 45 admitted, three per nation, two finals. Applied to a fictional 72-entry draw. Scores start again in Final A. | board |
| R08, individual dressage, Format | single-source estimate | Final order uses the mean of three percentages. The game uses original tests paced to approximately 5 min 40 s, 7 min and 5 min 40 s on reference rides. | diagonal |
| R09, individual eventing narrative, opening paragraph | single-source estimate | An additional individual jumping test for 25 followed the tests shared with the team event. Team totals are sealed before that last ride. | water, night |
| P05, Horse Times review, PDF pp. 3–4, coin wings and painted rails. P06, Horse & Hound, first three paragraphs | corroborated visual observation | Oversized round ornaments and strongly striped poles in the pictures agree with the report of the coin fence. The report describes night spotlights, reflective silver and gold and a water effort. The relief in the game is an original fluted pattern. | relief |
| M02, kinematic results and discussion of sEMG variability | single-source estimate | Approach speed, hindlimb shortening and timing vary across the observed groups. These motivated independent hind flexion and takeoff timing controls. The paper does not determine the game’s numerical thresholds. | compress, apex |
| M03, stance-phase description and discussion of measurement limitations | single-source estimate | Separate braking and propulsion and uncertain transfer from surface tests to living hoof contact motivated world-space support anchors. No clinical or safety inference is intended. | land |
| Course exercise in the supplied brief, §§ 04, 14–16 | original design | Local coordinates are (u, height, −v) in metres. The main grass extends to ±45 and ±60. The dressage court extends from A at (0,0) to C at (0,60) inside the sand. The long diagonal is √4000 m. The circle is 20π m. The nominal school line is 182 + 30π m. | chase, halt |
| Original site interpretation and sky | original design | Hill shapes, entrance, seats, flags, masts, roof supports, sun vectors, lighting and camera positions are artistic reconstructions. The venues use independent local frames. A common surveyed site transform and photographic camera fit remain outstanding. | canter, night, exit |
| Original field loop | original design | The Catmull–Rom centreline has 10,000 stations. Horizontal coordinates are iteratively rescaled until the sum of 3D chords using the terrain function is within 0.01 m of 5,570. This measures the reference line over ground, excluding airborne height, voluntary detours and alternate branches. | water, exit |
| M02 and M03, brief §§ 09–12, and matched internal motion studies | original design | The sliding fore attachment, three-link solve, hind release, entry into gallop and rider hip timing were tuned from the game’s own poses. The review limits are for regression tests. No physiological limits or motion tracks were inferred from the papers. | bends-apex, stride-715-08, rig-current-xc |
| Design brief §§ 01, 08–10 and 27, face, breathing and riding comparison | original design | The resting breath uses a nominal 3.47 s oscillator. Canter and gallop use the simulation phase. Hair direction, lid motion, forelock, leather sections, brasswork and the recorded effort timings are artistic and gameplay choices. They carry no measured veterinary or historical claim. | bridle, awake, blink, lesson-deep |
| Original rig and music | original design | Thalia is an original field sculpt. The timing follows the beat sequences in the brief. Helmets are used throughout. The current game combines synthesized contacts with [four selected Suno recordings](sound.md). | canter, apex |

## Material and tack study in 0.9.5

Original design and technical measurements. The comb field, forehead whorl, short-range occlusion, curvature and moisture masks were authored from the project’s mesh in tools/groom.py. The browband, crown, noseband and throatlash use original curves in web/headstall.ts. Their details are artistic reconstructions. No horse photographs or scans were sampled for texture values. Camera targets, field vectors and measurement limits are described in [Thalia in the light](coat.md). The studio embeds the project’s GLB, WebAssembly, recordings and renderer components. Its HTML credits include the Three.js MIT and font OFL notices. Neutral lighting and the studio background are inspection choices.

## Foreleg and shoulder in 0.9.4

Original animation and mesh work. The flight envelope, 14 joint excursion examples, smoothing weights and two carpal pivots are artistic choices. None are observations of a 2004 competitor. The [anatomy map and area measurements](shoulder.md) come from the project rig and recorded inputs. Earlier and revised frames in the same study both use the project’s browser renderer. The plate labels and camera positions identify the study, without implying that the venue or pose is a historical photograph. The contact strips use the simulation’s own support and sound events. They cannot validate the biomechanics against a real horse.

## Landscape interpretation in 0.9.3

The groves and water margins are original designs based on brief sections 05, 06 and 16. The pale olive, umbrella pine, dark cypress and low scrub shapes are artistic interpretations of a dry Attic landscape. The sparse meadow and the two water landmarks serve navigation. The 3,478 planting coordinates, canopy density, width and depth of water, limestone and plant types at the banks, wind timing and wake shapes have no claim to archival measurement. Read the [landscape study](groves.md) for route clearance and replay checks. The measured historical course distance is unchanged.

## Motion decisions in 0.9

The lateral balance curve, rider guide positions, tail locks, hoof profiles and shoe designs are original approximations. [The circle tests](balance.md) measure the implementation. They provide no new historical observations or motion-capture data. The Blender views document the exported mesh only. No images from an external event or commercial game are used as textures or presented as evidence.

## Field audience in 0.9.1

The group sizes, colours, camera and binocular designs, printed programmes and head turns are original period interpretations. The 464 standing positions on the field course are a rendering choice. No inference about historical attendance or spectator locations follows from that count. See [the bank study](banks.md) for the current viewpoints and route-clearance method.

## Rider design in 0.9.2

The adult faces, competition apparel, helmet covers and boots are original. The garment patterns, wrist pose, seat lift and iron positions are inferred artistic decisions. The [joint and contact study](rider.md) measures the game model. The angles do not describe an identified athlete or establish a biomechanical standard.

## Access record

R01, R02, R06, R07, R08, R09, P05, P06, M02 and M03 were used as described above. A separate copy of the results via R05 was unnecessary after R06 could be examined by page. P02 and the P04 pages loaded but were not used as calibrated photographic sources. R03, R04, P01, P03, M01 and M04 were inaccessible in this session. V01–V07 could not be played. Frame rates, edits, field order, camera pans, exact support durations and slow-motion intervals remain unverified for all of those recordings. No broadcast footage was copied. The repeated-start regression is based on the written scenario.

## Direct MP4 comparison in 0.9.22

I watched short moving sections again with sound from both uploaded files. They show stadium jumps. The cross-country effort in the game uses their movement as a qualitative reference.

- **horse1.mp4** at 601.04–601.60 s, sampled at 12 fps. In the side view, the rider in red stays tall for the last reach, tips forward as the bay rises around 601.21 s, and descends towards the crest by 601.46 s. The forelegs fold while the hind pair are still low. The rider’s hands are too small to measure their path precisely.
- **horse2.mp4** at 13.36–14.05 s, sampled at 10 fps. Behind the grey, the blue back stays central over the white rails. The shoulders rise above the fence before the jacket shortens and the hind feet draw up.
- **motion/push922.mp4** from 0.52–1.55 s, sampled at 7 fps. I inspected seven samples between 0.533 and 1.377 s of the quarter-speed comparison. The side view shows the rider tipping towards the neck while the hind legs trail. The lower Follow view holds the back centrally above the timber. The adjustment to the glove path is subtle at this size. The forelegs still rise quite symmetrically, and the rear feet seem to lift too early in the side view. The rider and neck still look stiff compared with the bay.

The first two passages are reference material. The third shows the same game input on 0.9.21 and 0.9.22. The plotted distances come from the game rig alone. See the [takeoff study](push.md).

## Direct MP4 comparison in 0.9.21

I reviewed moving windows of both supplied files with the video tool. These are selected passages, not a continuous viewing of either full programme. The filenames identify the uploads. I did not independently establish which link corresponds to which file.

- **horse1.mp4, 600.033–601.120 s**, sampled at 10 fps. On the first side pass the red jacket comes back over the saddle as the bay’s foreleg comes under the chest. The rider’s breeches and coat hem travel with the back. The head and shoulders stay relatively quiet fore and aft. This repeats as the pair pass the blue wing. I used that separation to revise the saddle motion.
- **horse2.mp4, 11.645–13.005 s**, sampled at 8 fps. The grey bends to the right. The rider’s back stays nearly upright as the quarter swings across the view. By the white wings the rider again sits between the rails in the camera view. This guided the small lateral movement and the counter-rotation of the upper body. These images do not provide a measured pelvic angle or an isolated view of the hip joints.
- **motion/hips921.mp4, 0.467–0.940 s**, moving comparison sampled at 12 fps. The newer rider on the right stays more nearly above one point as the horse rolls through diagonal support. From behind the change is slight at this scale. The aligned game views are straight and show a regular canter. They do not capture the grey’s bend or the varied movement of the live rider. The closer study enlarges the existing Trackside replay. It adds no interpolated motion.

The [measurements](hips.md) refer to game landmarks. The jaw, hands and horse still move with a regularity that is conspicuous beside the footage. The rider needs more independent movement through the waist, shoulder blades and upper spine.

## Direct MP4 comparison in 0.9.20

I watched these moving passages from the two uploaded files at the sample rates below. They cover a few strides. The player time is relative to each local file. The pairing of files and external links remains unconfirmed.

- **horse1.mp4, 599.71–601.11 s**, eight samples per second. From the side, the red-coated rider on the bay tracks to the left. The head comes up as the hind pair gathers underneath near 600.09 and 600.71. It travels down over leading fore support near 600.34 and stays low into 600.46, then comes up through toe-off. The face stays close to vertical. The rider’s shoulders move less than the saddle. This was the main reference for the order of movement, the steadier jaw and the quieter lean.
- **horse2.mp4, 11.90–13.36 s**, seven samples per second. Seen from behind at an angle, the grey turns right into line. The head shows outside the rider on the bend, then moves behind the rider as the approach straightens. The shoulders stay fairly steady while the pelvis follows the stride. The tail swings beneath the rider. I used this passage to check the view from behind. The game comparison is straight and does not reproduce that turn.
- **The Last Stride, motion/canter920.mp4, 0.34–1.38 s**, ten samples per second, 11 images from the silent 30 fps comparison. Above, the left horse keeps its nose out and brings its head up while travelling over the forefoot at 0.74–0.84. The right one drops its muzzle over that foot, then brings its ears up as the next hind step arrives around 1.04. The right rider's shoulders swing less. Below, both horses line up with the fence, the tails shift from side to side and the rider obscures much of the head. The rear view establishes continuity better than neck timing. The game’s straight approach still lacks the asymmetry of the bend and the back looks comparatively stiff.

The [canter study](canter.md) covers numerical checks and limitations. The new movement was timed to the order of supports. Its amplitude was selected in the game. I did not extract joint coordinates or physical measurements from the supplied footage.

## Direct MP4 comparison in 0.9.19

I viewed both uploaded movies in the video viewer, including the audio in the following passes. Times start at each upload’s own zero. These windows sample motion from roughly 29.97 fps material. They do not establish a complete watch of either file or a verified pairing between link IDs and filenames.

- **horse1.mp4, 00:10:01.075–00:10:01.850** at 14 samples per second, 11 images across the moving sequence. The real bay moves to screen left. Around 601.146 s the near fore still reaches down. At 601.289 s the knees have risen and the red jacket is folding while the hind feet are low. At 601.361–601.432 s the muzzle comes under the ears. Through 601.504–601.646 s the low jacket follows the neck and the nose stays down over the knees while the hind feet rise. At 601.718–601.789 s the tail lifts and the forelegs start to open behind a foreground standard. The spoken commentary was excluded from the game.
- **horse2.mp4, 00:00:13.370–00:00:14.500** at 10 samples per second, 12 images. The rider rises in a narrow column between the white and dark wings and then folds low over the grey. From behind, the back of the jacket is briefly shortened. The hind feet disappear above the rails before they extend. As the wings move to the lower corners the jacket rises again. This establishes the timing and framing from behind. It cannot resolve the angle of the muzzle. The course of the first movie carries more weight for that detail.
- **The Last Stride, motion/poll919.mp4, 0.430–1.790 s** at eight samples per second, 11 images from a 30 fps silent comparison. Both columns hold the same approach at 0.555 s. At 0.680 and 0.805 s the left horse points its chin up and away. The right horse brings the face down in front of the folding forelegs and reaches forward with the neck. At 0.930 and 1.055 s the hands stay near the crest. The side views converge as the legs open at 1.180 s. From behind, the rail passes beneath the body, the hind limbs unfold and the rider returns by 1.555–1.680 s. The horse and jacket in the game remain stiffer through the torso than the live bay and rider. See the poll study for landmark checks, scale assumptions and remaining limits.

The views are aligned by phases of the jump. They establish qualitative movement goals. The game’s angle and distance measurements come entirely from its own 3D rig. Neither film has been embedded as a game asset.

I also played back the game running in the browser at its own speed with the actual audio. In motion/live-trackside919.mp4 at 13.25–19.25 seconds (1.5 samples per second), the new lower carriage is visible at 16.58 seconds and there is a gap in the contact sounds over the rail. In motion/live-stadium919.mp4 at 58.40–64.02 seconds (1.5 samples per second), the last rail passes out of the view below, the rider sits back up, the finish bell sounds and the crowd response starts over the sheet. The sheet shows 0:46.10, eight efforts and no penalties. The displayed movement is visibly uneven on this machine. The silent comparison is more useful for timing the fold.

## Direct MP4 comparison in 0.9.18

I watched these moving windows in the uploaded files using the video viewer. Times are relative to the beginning of each upload. The sample rates below describe the inspection. Both sources have a nominal rate near 29.97 fps. I used the broadcast to judge the scene and the other clip to check how the arena reads behind a moving player. The models, scenery, sound and interface are original.

- **horse1.mp4, 00:09:47.20–00:09:50.35**, two samples per second. In this wider shot the pale stairs and white structure at the top move across the frame behind the horse. There are banks of empty blue seats, several much denser areas, a group in orange, two light canopies and another occupied section beyond the green bank. The rail and blue and gold fabric continue past the gaps. I used patches of empty seats, different densities from bay to bay, one small warm-coloured group and darker shades on people under cover.
- **horse1.mp4, 00:09:58.60–00:10:01.15**, three samples per second. The bay emerges to the left from behind flowering greenery. During the side pan the horse passes pale stair edges, blue gaps and bright groups behind the rail. The plants move through the foreground much faster. The background loses fine detail while the bay and white pad stay legible. This is a useful check on contrast and the speed at which scenery passes the rider. There is no specific colour sample or measured camera pose here.
- **horse2.mp4, 00:00:11.05–00:00:14.15**, 2.5 samples per second. From behind the grey, the darker rows and densely occupied light sections are separated by pale vertical aisles as the horse bears right. The palm shapes, contrasting wings and striped rails grow in the frame. The rider lowers over the neck. I used the way the groups form bigger blocks at a distance and how the bright and dark areas move behind the horse.
- **horse2.mp4, 00:00:18.35–00:00:21.40**, 2.5 samples per second. The pair moves away towards the bend. A dark board sits to the right of a pale block of seats. The low planting grows and slides right. The horse stays central and the far block changes slowly as the curve starts. The two references show very different occupancy. I used the broadcast for the spacing in daylight and the second clip to check what is legible from behind.

In the game film **motion/stands918.mp4** I watched the two builds together from 0.00 to 5.99 s at 2.5 samples per second. A blue and white rail leaves the bottom of the frame. The scoreboard crosses from right to left as Thalia turns right. The seats behind her on the right of the comparison have larger uninterrupted blue patches than in the older ride on the left. The side section begins with a deliberate change of shot at 4.00 s. In the current side alone I also followed 4.39–5.99 s at six samples per second. Flowers enter from the right, the stair passes behind the horse's head, and the near upright briefly crosses the hindquarters. At 5.39 s the hands are down the neck. At 5.72 s the forefeet reach towards the grass with the hind legs still trailing over the rails. The open blue areas remain legible during landing. The camera looks in the opposite direction to the second horse1 window. The background stays much sharper and the tail rises more stiffly than in the real canter.

I watched the current half of **motion/stands-compact918.mp4**, 0.00–5.00 s at 2.5 samples per second. The white and red flags at the third fence drop away and a light stair divides the two groups above the bright panels. The black board passes to the left. At 2.50 s the clip cuts to Trackside. The open stand at the left appears much brighter than the roofed rows to the right. By 4.80 s a bank of empty seats and a second stair move behind the horse as she lands. The side view shows the contrast more clearly than the distant frontal view. Both comparison films use deterministic browser frames at 24 fps for the movement study. Real-time playback in the browser is slower here.

### Following the horse and listening for landing

I also watched and listened to these shorter sequences. The observations concern relative movement and rhythm. I have not inferred the exact position of a joint or timing of a footfall behind an obstacle.

- **horse1.mp4, 00:10:01.05–00:10:02.52**, eight samples per second with audio. The bay moves left. The last reach at 601.07 s leads into the knees folding at about 601.30–601.43 s while the hindfeet are still low. By 601.55–601.68 s the nose has dropped, the neck is rounded and the red coat lies low over the white pad. The hindquarters rise above the shoulders. A red wing and a white panel partly hide the descent at 601.92–602.30 s. Blue seats and pale breaks blur behind the pair. The commentary makes the beats difficult to distinguish.
- **horse2.mp4, 00:00:13.52–00:00:14.92**, eight samples per second with audio. Seen from behind, the rider almost disappears over the saddle at 13.77 s. The grey's rear hooves gather over the rail at 13.90–14.02 s. The tail moves out to the right as the rider returns to the seat around 14.27–14.40 s. The wings spread apart and the pale broken line bears left. There is a sharp beat, a gap in flight and a cluster of beats on the far side.
- **motion/live918.mp4, 14.50–17.41 s**, four samples per second with sound. The distance falls from 9 to 2 m in right-lead canter. Palms and dark flowers spread apart. The visible back of the jacket shortens around 16.00 s. The hooves separate from the rail and the tail swipes right by 16.50 s. The rider settles back on a straight line towards the finish. The broad arc is close to the second reference but the transition at takeoff looks much less fluid.
- **motion/live-trackside918.mp4, 14.45–16.83 s**, five samples per second with sound, then **15.34–16.16 s** again at 14 samples per second. Thalia travels to the right. Pale steps pass behind her head around 14.85 s. The shoulders and head are high at 15.45 s. By 15.70 s the rider has folded with hands forward over tucked knees. The front legs open at 15.77–15.91 s, one forehoof reaches down at 16.05 s and the tail rises. The horse is back in canter by 16.25 s. The landing beats return in a cluster under the crowd sound. They are more percussive than in horse2. The game horse carries her head higher with a straighter neck than the bay in horse1. On this machine the same takeoff pose held over the first three samples at 14 per second and then changed abruptly.
- **motion/live-stadium918.mp4, 26.70–30.65 s**, three samples per second with audio. The white and blue rail passes under the hindfeet as the rider lowers. The tail swings to the left just after the fence. The horse shifts left in the frame on the right turn as the board travels from the upper right past the seats to the left edge. The pale stairs and open patches of blue remain clear above the rail, like the distant blocks behind the grey in horse2. The horse moves farther from centre here. The hoofbeats stop briefly over the fence.
- **motion/live-stadium918.mp4, 52.45–56.25 s**, three samples per second with audio. The double keeps the same stand in view through both jumps. The board stays to the left and the near roof casts shade on the right. The rider folds around 53.45 s, returns to the seat before 54.12 s and folds again at 55.12–55.45 s. Two distinct gaps separate the groups of impacts. The central flags and seat blocks stay still against the fast movement of the approaching wings. The two poses look very similar and the large changes between displayed poses remain visible.

## Direct MP4 comparison in 0.9.17

I watched the moving material from both uploaded MP4s in the video viewer. The following are the source windows sampled for this pass. The names identify the uploads. No extraction of art or sound from the references went into the game.

- **horse1.mp4, 00:09:47.00–00:09:50.60** at 2.5 samples per second. Nine time samples. As the camera follows the horse to the right, gaps between spectators expose blue seats behind the white rails. The blue and gold panels continue under these gaps. The grass bank and a long shadow enter from the right and another cluster of spectators comes into view. The reference is a much wider view than Trackside. I used the relative movement of the banks, steps, occupied blocks and white rails to decide which detail to protect.
- **horse2.mp4, 00:00:10.42–00:00:14.17** at three samples per second. Twelve time samples. A grey canters away and bends right past a fence to the left. The dark plants move apart and the white and dark wings fill the view as the line straightens. The rider shortens the upper body over the crest. I used this turn to check the sweep of the rows behind the standards, the visible gap between the planters and the need for more frequent updates on the approach. The challenge is keeping the gap and the approaching rail readable while the horse is moving.

I kept the seat geometry, grade of blue, steps, individual rows and the local grass meshes. The software renderer now draws the same faces in groups. I checked the 0.9.17 side of motion/flow917.mp4 from 0.00 through 3.44 s at 3.2 samples per second and 3.50–5.00 s at 7.5 samples per second. At 0.31–2.19 s the pair canters out of the blue fence, bends right and stays visible as the board travels to the left. At 2.50 s the comparison cuts back to the first approach. The white rail and bright fabric move behind the horse. The right flower bed appears before the blue wing. From about 4.03 s the rider folds, the forelegs open and the horse reaches for the grass. The rows held their shape in this pan. They look more regular than the real crowd. The grass shadow is soft and the hair still separates into clumps. The wider grey-horse reference includes a second fence closer to the turn than this schooling line.

This comparison uses matched browser frames and a deliberate edit between camera sections. The 120 uncompressed pairs shared state and pose fingerprints. Seven pixels changed in the entire side sequence, by one channel level at most. The fixed playback rate of this film does not measure live frame rate. See docs/flow.md for timing limits and the live comparison.

For live play I watched motion/live917.mp4 at 13.05–16.05 s (4 samples per second) and 15.85–17.05 s (10 per second). The numbered white and blue wings move outward on approach. The flower beds remain visible either side of the rider, as on the approach in horse2. The HUD distance drops from roughly 18 m to 2 m. Some adjacent samples repeat at takeoff and landing. In motion/live-trackside917.mp4 at 15.15–17.15 s (6 samples per second) the open stair passes behind the rider, the rider lowers at lift, the front legs extend, the tail lifts as the hindquarters descend and a canter stride resumes. The closer camera makes the simplified hands and repeating spectators more obvious than in horse1.

I also compared the earlier motion/live-stadium916.mp4 at 14–20 s (one sample per second) and 59.8–62.7 s (2.4 per second) with the new live ride. I watched motion/live-stadium917.mp4 at 26.90–30.80 s (three samples per second) and 53.00–56.40 s (2.5 per second). The blue and white stripes of fence three disappear below the horse at 28.23 s as the rider rises back into the saddle. The black board passes behind the rider from right to left between 28.90 and 30.23 s. The open grass between the occupied blocks, empty seats and blue and gold borders stay visible. At 53.00–56.40 s the palm fronds and paired flower beds spread apart twice, around 6A and 6B. The second rail stays visible through the first landing. The rows of spectators are still too uniform and the horse still steps between poses on this machine. The recording comparison uses equivalent timed spans to count visual changes. The sampled windows alone cannot establish performance.

## Direct MP4 comparison in 0.9.16

These are the passages I watched directly from the uploaded videos while revising the rider. The filenames are the reference identifiers. The assignment of the two YouTube IDs to these filenames is unverified.

| Moving passage | Sequence observed | Use in the game |
| --- | --- | --- |
| V08 · horse1.mp4 · 1:19:58.660–1:20:00.340, 8 samples/s | A blue upright passes across the horse and rider on the leftward pan. At 59.160 the rider is still low while the horse's knees are tucked. At 59.285 the forelegs come out and the rider begins to open at the hip. At 59.410–59.535 the upper body rises above the hands as the hindquarters lift. The rider briefly bends forward again around 59.785 before resuming the ride past the dark board through 1:20:00.285. | Hold the fold as the forelegs open. Let the rider receive the weight with a quieter torso, then return over the stirrups as the hind legs come through. Use a separate allowance for vertical motion of the pelvis so it does not stop immediately with the saddle. |
| V09 · horse2.mp4 · 00:58.630–01:00.630, 5 samples/s | From behind the grey, the blue jacket rises as the elbows spread just before the yellow rails. It foreshortens over the top by 59.230. The haunches briefly obscure the lower back on descent at 59.430. More of the rider appears above the back from 59.630 through 59.830. The jacket stays upright entering the turn from 1:00.030 to 1:00.430. | Inspect the changing outline of the shoulders above the croup and the return to a taller seat from Follow. Keep the line of the turn readable while the rider settles. |

These are qualitative timing cues. The game uses its own horse, rider, tack, obstacles, camera movement and presentation. I did not import pixels or sound from either clip. The game figures in the comparison were measured on the original rig. The camera and the time scale are different in each source.

I then watched motion/seat916.mp4 from the browser comparison. The review covered 0–0.91 s at five samples/s, 0.91–1.731 s at ten samples/s, and 1.731–2.333 s at six samples/s. Each frame aligns the 0.9.15 ride on the left with 0.9.16 on the right. The upper pair uses Trackside, the lower pair Follow. Each view is a 30 fps replay sampled every fourth simulation tick. No sound was added to this comparison.

On the upper right at 0.933–1.110 s the rider's shoulders stay nearer the neck while the knees unfold. At 1.210 the forelegs extend as the rider opens. At 1.310–1.410 the horse is down in front and the two riders are nearly equally upright. At 1.510 and 1.610 the right rider follows the saddle farther forward and the elbow bends again. By 1.898 both are cantering in the same posture. This ordering is closer to the V08 rise and second bend. It remains less pronounced than the movement in the broadcast.

In the lower views the white saddle pad takes up more of the frame and the visible jacket shortens at 0.933–1.010. The back of the rider is visible again as the rails leave the picture at 1.310. The shoulders read tall by 1.898. This corresponds to the sequence in V09. The new timing is easier to distinguish in profile. In Follow the game holds a higher, wider view, the elbows stay closer to the sides, and the croup does not obscure as much of the jacket as in V09.

The build also has separate real-time takes. Use motion/live-trackside916.mp4 and motion/live-stadium916.mp4 to judge the missing poses on the software renderer. The motion study and the angle graph isolate the revised rider under controlled conditions.

## Direct MP4 comparison in 0.9.15

I returned to the uploads and watched the landings again, this time following the base of the tail and the delayed motion of the ends. The two filenames identify the supplied files. I have not confirmed the pairing between filenames and YouTube IDs.

| Moving passage | Sequence observed | Design decision |
| --- | --- | --- |
| V08 · horse1.mp4 · 1:19:59.320–1:20:00.130, 9 samples/s | At 59.328 the blue upright masks part of the tail. It trails almost level behind the high croup at 59.431. A bend travels up and out through 59.542 and 59.653. The ends continue rising as the hind legs come down. By 59.876 the hair streams nearly level, then curves back below the dock by 1:20:00.098. | Preserve the bundle’s depth while the direction changes. Let the ends lift after the base. Soften the tight hook seen in the first trial. The game’s horse travels the opposite way and the camera does not match the broadcast lens. |
| V09 · horse2.mp4 · 00:59.180–01:00.420, 8 samples/s | The grey has both rear shoes tucked in view from behind over the yellow rails at 59.305. The tail passes against the rump at 59.430–59.555 and flicks clearly out to screen right at 59.680. It drops through 59.805–59.930 and trails low through 60.305. | Increase the sideways sweep at the end of a jump. Let it decay as the next canter beat comes through. In the game the direction follows the lead. The clip alone cannot establish the lead as the cause of the flick. |

The size and speed of the movements are artistic choices. The measurements in the comparison are from the game mesh. No measurements in metres, riders, graphics or sounds were extracted from the uploaded footage for the distribution.

I watched the 2.33 s browser replay in motion/tail915.mp4 from 0 to 1.10 s at four samples/s, 1.10–1.79 at ten samples/s, and 1.79 to the end at five samples/s. The top panels are Trackside. The bottom panels use Follow. On the left is 0.9.14 and on the right is 0.9.15.

At 1.10 s both versions trail low. At 1.20 the new tail approaches horizontal as the forelegs reach. At 1.30 and 1.40 the old hair nearly disappears edge-on while the new locks retain their depth and curve upwards. In the new rear view the hair sweeps beyond the outline of the rump to screen right at 1.40. At 1.50 the feet are coming through, and the new tip still hangs to one side. At 1.60 it passes behind the lower hindquarters. By 1.80 both versions are trailing low again. This reproduces the order of lift, delayed swing and settling visible in the two uploads. The older version also curled the tip into a tight hook at 1.50. The revision softens this. The lower edge still looks combed at riding distance, and the hair remains in visible locks in the close viewer.

## Direct MP4 comparison in 0.9.14

I viewed these passages in motion from the two MP4 uploads. V08 and V09 refer to the filenames. I have not independently matched each filename to a YouTube ID. This is a record of the windows reviewed. It does not imply coverage of the full running time.

| File and playback window | What I watched | Check in the new browser replay |
| --- | --- | --- |
| V08 · horse1.mp4 · 1:19:58.920–1:20:00.110 at 9 samples/s | Moving left past a blue upright, the horse has its neck extended and both knees tightly folded at 1:19:59.031. The front legs unroll through .142 and .253. The rider opens at the hip as the shoulders go down. The front feet approach the ground around .364 to .476 while the back feet still trail high. The tail streams up at .587. A hind leg starts to swing down at .698 and the back levels out through .809 to .920. The near wing hides part of the crossing. | In the top row of landing914.mp4, the horse moves right. At 1.00 the hands reach along the neck. At 1.125 the knees start to open. By 1.25 both hinds have dropped close to the turf on the left. On the right the haunches stay high and the back slopes down to the withers. At 1.375 the rider has opened up while the hind legs still trail over the grass. They fold under by 1.50. The frame rate, fence height, gait, camera and individual horse differ. I used the order of events to shape the motion. |
| V09 · horse2.mp4 · 00:58.700–01:00.050 at 8 samples/s | The grey fills more of the frame from behind on the approach to yellow rails. Both shoes rise separately behind the tail at 59.200–59.325. They disappear as the rider sits taller around 59.450. The tail flicks aside through 59.575–59.825 and starts to fall again around 59.950. | In the bottom row, look below the saddle at 1.125–1.375. The heels on the right separate and lift to either side of the tail. The tail follows the back upwards, then curves down. By 1.725 both views have settled into the next stride. The game camera stays farther back. The two feet still overlap in some views and the sideways flick is weaker here. |

I checked the silent 1664 × 936 comparison from 0 to 0.75 s at 4 samples/s, 0.75 to 1.50 s at 8/s, and 1.60 s to the end at 8/s. It pairs Trackside and Follow at the same simulation ticks in 0.9.13 and 0.9.14. Switch to First contact in review/compare.html#landing for tick 716. The earlier mean hind sole height is 0.389 m and the new height is 1.134 m. At the second support, tick 723, the means are 0.108 m and 0.930 m. These are measurements in the game. No dimensions or forces were extracted from the video. No uploaded footage, logos or textures were placed in the game or evidence files.

I also watched the continuous Trackside browser recording from 8.50 to 18.50 s at 1 sample/s and 14.75–16.25 s at 8/s. The right lead is visible at 11.50. At 15.125 the rider reaches along the neck. From 15.50 to 15.625 the hinds are still up as the forefeet take the weight. At 15.875 the horse recovers its canter. The recording repeats poses at 15.25 and 15.375, then 15.625 and 15.75. Software rendering loses much of the unrolling action seen in V08. At maximum lift the game tail also looks too thin edge-on. The fixed-rate comparison and this recording show different aspects of the same change.

In the full live schooling ride I checked 11.50–21.50 s at 1 sample/s and 19.30–20.70 s at 8/s. The HUD changes to left canter in the lane at 13.50. From 19.675 to 19.800 the recording skips from just before lift to the descent. The tail passes to the right of the hind feet at 19.800, curls up at 20.050 and falls back by 20.425. This is closer to the sequence in V09, with a much smaller horse on screen. The missed lift makes estimating the shape of the fold from this particular capture unreliable.

## Direct MP4 comparison in 0.9.13

I reviewed these additional moving sequences from the two uploaded files. V08 and V09 identify the files by name. The file names alone do not establish which sharing link corresponds to which file. The observations below concern the windows viewed. All browser captures are from The Last Stride.

| Recording and windows | What changes in motion | Comparison in this version |
| --- | --- | --- |
| V09 · horse2.mp4 · 00:11.10–00:14.20, repeated from 00:11.20 at 3 samples/s | As the grey follows the bend, the rider sits left of centre. The foreground wings leave to the left, the seating crosses the top of the screen in distinct banks, and the white obstacle settles in front of the horse. The rider folds as the grey comes up. | Follow, 0–4 s in stadium913.mp4. The board crosses behind the rider from right to left. The new stands carry the horizon through the turn, with more seats at the far end. The view opens onto more grass before our next question. The bend and time to the next jump differ. |
| V08 · horse1.mp4 · 09:46.00–09:50.00 at 2/s, 09:50.00–09:55.00 and a repeat at 09:48.00–09:53.00 at 1.6/s | The camera follows a horse to the right toward a broad white fence. Gaps reveal cyan seats, a steep green corner between the terraces, a blue top rail, pale access stairs, flags and tents. More people fill the stand on the right. The two parts of the white boundary meet in front of the coloured fabric. | Compare the two sides of the film through 2.00–3.75 s and the paired views Turning right, Open seating and From above. The added bank fills the former gap under the horizon. Seating is unevenly occupied and the bare rows have a lighter blue edge. The change of slope still looks sharp. |
| V08 · horse1.mp4 · 29:49.50–29:53.00 at 2/s | From higher up the bay moves left behind a bright foreground wing. The white flowers, small trees, lower rail and blue and gold boundary slide past at different speeds. | Trackside at 4.50–5.75 s travels the other way. The near wing briefly hides part of the body. The flower bed goes by first. The white posts travel faster across the picture than the coloured boundary and seats. The planting is still more regular in the game. |
| V08 · horse1.mp4 · 40:00.60–40:04.60 at 1.5/s | A leftward evening pan picks out the white line and supports in front of set-back blue, yellow and olive sections. | The daytime side view now separates these layers. The Night session pair shows the same arrangement under the game lights. It is a single angle. Floodlight spill and the range of the recorded shadows are still missing. |

I checked the 1920 × 540 browser comparison at 2/s from 0 to 3 s and 4/s from 3 to 6 s. At 4 s the camera cuts back to the first fence. At 5.25 s the forelegs are under the chest, the hands are forward and the nearer wing crosses the girth. At 5.75 s the forefeet reach the ground. The halves use the same 144 recorded moments. They isolate the venue change and preserve the earlier riding motion. This film uses a fixed 24 fps sampling rate. The separate full schooling recording shows actual rendering speed and audio. No part of either uploaded recording is embedded in the game or review archive.

I checked motion/live-stadium913.mp4 from 0 to 24 s and 36 to 60 s at one sample every two seconds, from 24 to 36 s at one per second and from 58.80 to 62.70 s at two per second. The first eight seconds include browser startup and the entrance to the collecting lane. Between 27 and 35 s the horse comes down from fence 3, the board exits left and the line leads into a right bend before fence 4. Compare this view with V09 at 00:11.20–00:14.20. The offset in the frame comes from the existing camera. The background changes in 0.9.13. Between 44 and 52 s the next turn goes the other way and the new stands pass behind the horse. By 61.80 s the sheet reads 0:46.10 and no faults. The recording runs for 62.72 s including loading, a walk, trot and the untimed approach.

## Direct MP4 comparison in 0.9.12

| Uploaded recording and windows reviewed | Motion cue | Check on the new build |
| --- | --- | --- |
| V08 · horse1.mp4 · 09:59.60–10:00.90 at 4/s and 09:59.50–10:01.20 at 5/s | The bay travels left. The red coat stays quiet above the swinging forelegs. The dark diagonal of the reins stays visible against the coat. Blue seats and a low flower bed pass behind the horse. | In the opposite direction at 2.50–3.75 s of the synchronized study, the head and rein line stay readable as the front legs change support. At 4.25 s the rider reaches along the neck. The compact bridle has a slightly thicker edge. The crowd is less varied and the game’s knees still fold sharply. |
| V09 · horse2.mp4 · 00:09.20–00:10.70 and 00:08.80–00:11.30 at 4/s | Coming around the flower island, the grey horse moves just left of centre in the frame. The rider and guide curve right. Rails and a continuous band of spectators move across the horizon. | In the Follow study from 0–2.50 s the bay lands, then drifts left in frame as the board travels from right to left. The turn leaves space ahead of the nose. The stands are sparser. Check the paired white aids on the actual guided line from 11–15 s in live912.mp4. |

I reviewed the recordings as moving sequences sampled directly from the uploaded files. These windows are additional passes over the footage. I reviewed the new 24 fps game sequence at 3/s for the first 2.50 s and 4/s from 2.50–5 s. I also checked the live capture from 5–16 s at 1/s and 14.60–17.60 s at 3/s. The initial hold occurs before the timed line. At 15.27 s the horse is over the first rail. The white marks return on the landing side. The game still has visibly lower live cadence on software rendering. The single cut in the comparison joins two separate pieces of a saved round. No source image, sound, model or video from the references is bundled.

## Direct MP4 comparison in 0.9.11

| Recording and window reviewed | What moves in the recording | What was checked in the game |
| --- | --- | --- |
| V08 · horse1.mp4 · 29:59.00–30:00.75, 4 samples/s | The horse comes in from the right. The green and blue patterned wings pass across the lower body as the camera pans. The forelegs appear again below the neck beyond the wing. | Use low planting and a horizontal painted edge to leave space for the legs in profile. The side view at tick 19055 shows the legs and the rear face of the bank together. |
| V09 · horse2.mp4 · 00:21.00–00:23.85, 2 samples/s | The grey horse turns left on the marked line. A low flower island and the colored ends of the next fence appear as the view comes around behind the rider. | Keep the landscape low near the flags and separate the neutral track from the warm timbers. In Follow at 1.33–2.00 s of the new film both ends are visible as the rider lines up. In Tactical at 4–5 s the ditch and the next two routes are distinct. |

These are further direct views of the two uploaded recordings. Both passages show stadium jumping. The country obstacles, excavation, plants, wind, coloring and route were designed for the game. They are not surveyed historical objects. The [country study](woodwork.md) lists the game camera positions, timestamps and limitations. The comparison used the moving browser recording as well as the separate inspection views.

## Direct MP4 comparison in 0.9.10

| File and sampled windows | Visible evidence | Applied interpretation |
| --- | --- | --- |
| V08 · horse1.mp4 · 1:19:58.75–1:19:59.65 and 1:19:58.94–1:19:59.94 at 8/s | Near-level crest, staggered opening, pronounced downward rotation of the trunk. High trailing tail after first contact. A blue post obscures part of the approach. | Lower the crest, change the timing of shoulder travel, let the neck yield during first support and carry the tip higher. Trackside, ticks 675–773. |
| V09 · horse2.mp4 · 00:58.55–01:00.15 at 5/s | Rise against a stable board, then a sideways tail flick as the seat comes back over the saddle. | Keep the Follow camera stable and let the motion travel down the hair with a lateral component. Follow, ticks 716–773. |

[Over the first vertical](reach.md) describes the observations and comparison. Inferences about timing and displacement are original animation choices. The sampled MP4 files remain the main moving references. No reference footage is included in the distribution.

## Primary motion references for 0.9.7

The user supplied the recordings directly after the [first](https://youtu.be/GtU7dPMayok) and [second](https://youtu.be/NI68RGCOljw) YouTube URLs failed to open. The identifiers below refer to the uploaded filenames. The order of the URLs was not verified. Only original game art, motion and test recordings ship with the game.

The review sampled the uploaded video streams in chronological sequences, including overview passes across both timelines. The short file was examined from the opening to the podium, with closer passes on turns, lines and jumping. For the longer broadcast, the overview is spaced at ten-minute intervals with denser windows around selected efforts. This was a visual study. Audio, field order and every individual frame were not reviewed. Both files are 480 × 360 with a nominal rate of 30000/1001 frames per second. That is the delivered video cadence. The original camera and game frame rates are unknown. Panning and edges show blur or ghosting. Interlacing cannot be established reliably from these decoded samples. No slow motion was confirmed in the gameplay or selected running-clock broadcast sequences. Timing across edits, occlusions and replay inserts was excluded. There are no new inferred hoof support or swing timings.

| Source and file time | Observed movement or composition | Game comparison and decision |
| --- | --- | --- |
| V08 · horse1.mp4 · 1 h 58 min 53.13 s | Live equestrian broadcast with daylight and floodlights. | Primary reference for posture, recovery and relation of foreground to background. |
| 09:59–10:03 · 6 samples/s | Leftward pan. The chest rises, knees gather and the rider folds over the neck. A foreground sign masks the landing from about 10:01.83. | Schooling, Trackside ticks 602–723. Keep the tuck legible. Remove the palm fronds from that camera while retaining the low flowers. High confidence on the approach, low on contact here. |
| 29:58.9–30:01.2 · 5/s | Blue and lime wings dominate the foreground. The horse drops behind the nearer wing before coming back into view. | Check the silhouette against coloured rails and keep the flag visible. Original fence families retained. |
| 39:57–40:03 · 2/s | Under lights the rider stays out of the saddle for the landing and the next stride. A close pan cuts wide between 40:00.5 and 40:01. | Check the rider's forward inclination through first contact. The camera change is excluded from timing. |
| 1:19:58.8–1:20:01 · 5/s | Close pan. Knees tucked, front legs reach, torso starts to open. The tail rises markedly around 1:19:59.6 and settles as the pair moves away. Cut to a wider view between 1:20:00.4 and 1:20:00.6. | Trackside ticks 680–776. Delay the movement towards the ends of the locks, keep a bend at the hip through contact, lower the neck and let it recover. High confidence in the order, moderate in amplitude. |
| 1:49:58–1:50:04 · 2/s | Wide view across a pale jump and saturated orange and blue foreground. Cut closer by 1:50:01.5. The tail rises again on landing. | Secondary check on colour contrast and the recovery sequence. |
| V09 · horse2.mp4 · 1 min 34.76 s | Game footage. Opening changes from side through front three-quarter to chase by 00:02. | Primary reference for pursuit, relative scale, route and stadium palette. |
| 00:02–00:14 · 2–3/s | The camera holds a straight approach, then the pair move left in the frame as they turn right. The two rows of pale marks converge ahead. | Follow, Guided, ticks 420–896 and 1685–2096. Steer the view with a filtered angular velocity cue and use metre-spaced marks on the selected path. |
| 00:14–00:30 · 2–3/s | The horse moves right of centre entering a left bend. Strong change to shaded grass, blue and golden boards, flowers and palms framing the white wall. A short recovery leads into another jump. | Warmer grass, alternating boards, decorative islands and a diagonal band of shade. The band is an artistic approximation on the ground, not a dynamic canopy shadow. |
| 00:30–00:49 · 1–1.6/s | Sweeping left to water, then two right turns. The view opens towards the new heading without an abrupt sideways cut. | Critically damped heading and speed response, easing back to centre. No automatic camera cuts in live play. |
| 00:49–01:00.9 · 1.25–4/s | Repeated green rails then yellow and black. At 00:58.9–00:59.9 the pair rise relative to a steady board behind. A left route becomes visible beyond the landing. | Damp vertical movement separately from the saddle. No scale change based on jump progress. Schooling replay ticks 629–723. High confidence in relative movement. |
| 01:01–01:34.76 · 0.8–1.4/s | Left turn into shade, final line and finish, a fade near 01:18, replay insert, results, black interval and podium by 01:30.5. | Preserve visibility through the bend. The results, camera choices and championship presentation remain original. |

Reproduce the comparison with the instructions in README.md. Ticks are from tests/traces/school.json at 120 ticks/s. Schooling rails are smaller than the international broadcast efforts. The observed sequence informed the animation qualitatively. There is no frame alignment claim, measured optical calibration or reproduction of an individual athlete.

## Links
- [R01](https://hef.gr/index.php/en/the-federation/markopoulo-olympic-equestrian-center)
- [R02](https://www.aeter.gr/olympic-equestrian-center)
- [R03](https://www.fei.org/history/olympic-games/2004-athens-greece)
- [R04](https://www.fei.org/events/GRE002_04/Athens-Markopoulo-Olympic-Equestrian-Center)
- [R05](https://digital.la84.org/digital/collection/p17103coll8/id/57253/)
- [R06](https://voulazygouri.gr/wp-content/uploads/2023/04/Ολυμπιακοί-Αγώνες-Αθήνα-2004-Ιππασία-Αποτελέσματα.pdf)
- [R07](https://www.olympedia.org/editions/26/sports/EJP) · [R07b](https://www.olympedia.org/results/185544)
- [R08](https://www.olympedia.org/editions/26/sports/EDR) · [R08b](https://www.olympedia.org/results/185523)
- [R09](https://www.olympedia.org/editions/26/sports/EVE) · [R09b](https://www.olympedia.org/results/185510)
- [V01](https://www.youtube.com/watch?v=VemVYiw7kko)
- [V02](https://www.youtube.com/watch?v=zbiSTrbJeZM)
- [V03](https://www.youtube.com/watch?v=unXINaIPNd8)
- [V04](https://www.youtube.com/watch?v=sHBsZdBbdV4)
- [V05](https://www.youtube.com/watch?v=hphRHFSF4pk)
- [V06](https://eventingnation.com/monday-video-throwing-it-back-athens-style/)
- [V07](https://www.youtube.com/watch?v=orkbOIwSeVc) · [V07b](https://www.youtube.com/watch?v=4C1iCcT_gTc)
- [P01](https://www.gettyimages.co.uk/editorial-images/sport/event/olympics-day-9-equestrian/51086757)
- [P02](https://www.gettyimages.com.au/detail/news-photo/thomas-velin-of-denmark-riding-carutecompetes-in-the-news-photo/51226546)
- [P03](https://www.gettyimages.co.uk/detail/news-photo/french-eventing-rider-jean-teulere-and-his-horse-espoir-de-news-photo/490791332) · [P03b](https://www.gettyimages.co.uk/detail/news-photo/french-eventing-rider-jean-teulere-and-his-horse-espoir-de-news-photo/490791316)
- [P04](https://eurodressage.com/node/40574) · [P04b](https://www.eurodressage.com/node/27170) · [P04c](https://www.eurodressage.com/node/25074)
- [P05](https://www.horsetimesegypt.com/pdf/articles/Review_on_the_2004_Athens_Olympics.pdf)
- [P06](https://www.horseandhound.co.uk/showjumping/skelton-on-track-for-olympic-medal-57699)
- [P07](https://horsetimesegypt.com/pdf/articles/Show_Jumping_Fences_by_Olaf_Petersen.pdf)
- [M01](https://equipedia.ifce.fr/en/equipedia-the-universe-of-the-horse-ifce/equestrian-instruction-and-teaching/didactics-and-equestrian-techniques/interdisciplinary-principles/the-horses-gaits-definitions-and-figures)
- [M02](https://pmc.ncbi.nlm.nih.gov/articles/PMC7915507/)
- [M03](https://pmc.ncbi.nlm.nih.gov/articles/PMC10340005/)
- [M04](https://www.bhs.org.uk/media/xajnlb5w/ds9-the-construction-of-rings-v1-april-2021-final.pdf#page=2)

## Original work for 0.9.6

The bay layout, seat and canopy details, audience sizes, outfits and movements are original reconstructions. Compare review/tier-096-front.jpg and tier-096-roof.jpg with their 095 counterparts. No spectator count here represents an attendance record. The model fitting poses, glove proportions, rein handover and 1.6 s opening gesture were authored for this game. They are not motion capture or archival observations. See [Halt at X](salute.md) for methods and limitations.

## 0.9.23 · Ground stride at fence 20

The principal motion comparisons remain the moving passages in V08 at 601.04–601.60 seconds and V09 at 13.36–14.05 seconds, documented under 0.9.22. The side view informed the timing of the last ground contact relative to the rider folding. The rear view informed the overlap of the hind limbs during lift. They are stadium efforts. Using the same sequence on a rolling cross-country line is an interpretation. The measured millimetres, phases and stride lengths in [the new study](stride.md) come solely from the game.

Open review/compare.html#hindPush and choose **Takeoff** in the side and rear cameras. The source is an identical full-course control stream with simulation revisions 8 and 9. The new film begins at tick 39902 so that the suspension and the next hoof contacts remain visible. The older comparison under #push still uses revision 8.

### Additional moving footage check for 0.9.23

- V08, horse1.mp4, 600.87–601.43 seconds at 12 frames/s with audio. In the side pan the bay brings the hind legs forward underneath as the red rider stays tall. The chest rises and the rider folds towards the neck. At this resolution the exact instant each hind leaves the turf is uncertain.
- V09, horse2.mp4, 13.18–13.88 seconds at 10 frames/s with audio. The blue rider stays centred over the grey approaching the white rails. The hind legs remain visible below the quarters while the upper body rises and then folds. This is a rear camera and animation reference. It cannot validate real hoof forces.

I watched the resulting silent game film motion/stride923.mp4 from 0.83–2.10 seconds at 6 frames/s. In Trackside the right panel shows the hinds reaching under, then the front legs reaching ahead before folding. The front legs remain out in front for longer than the bay’s last reach in V08. The change into lift still looks stiff. In Follow the tail partly hides the inside hind while the rider remains centred. Neither the ground contact tests nor these brief views establish anatomical accuracy.

## 0.9.24 · Expert approach

I revisited the following moving sequences with audio for the timing of the final stride. The films stay private.

* horse1.mp4, 600.90–601.55 s at 12 samples/s. In the side view the bay reaches with a foreleg, gathers the hinds forward under the body and raises the neck and chest while a hind foot is still down. The rider in red comes forward as the knees fold. The hind legs trail after the forelegs are tucked.
* horse2.mp4, 13.23–13.98 s at 10 samples/s. The grey stays centred between the striped wings. From behind, the rider rises above the rail line before the hind feet lift away. The two hind legs extend and stay visible below the tail as the horse crosses the first rail.

I watched motion/expert924.mp4 from 0.80–2.26 s at 6 samples/s of the silent quarter-speed film. The left and right columns show the old and new Expert timing. The upper right pair plants a hind foot under the body before the chest rises. In the lower right view the pair keeps its line between the flags as the hind legs extend. In the earlier ride the hooves are still off the ground at commitment. See review/compare.html#expertRide at tick 873. The game forelegs hang quite straight before folding quickly, and the rider sits tall late into the lift. The live side view shows a more continuous fold. This compares sequence and silhouette across different obstacles. The footage cannot establish the load or exact contact time of a hoof.

## 0.9.25 · Foreleg fold and rider timing

I watched the moving clips with audio again for this pass.

* horse1.mp4, 601.03–601.65 s at 16 samples/s. The bay raises the withers as the red rider tips forward over the front of the saddle. The near forearm rises and the lower leg curls back while the hinds push. By 601.43 the rider is low over the mane and the front feet are under the chest. The view is lateral with a moving background.
* horse2.mp4, 13.44–14.13 s at 12 samples/s. In the rear view, the rider’s back shortens in projection and the patch of white pad appears under the seat while the hind legs trail. The whole pair stays framed between the striped wings as the fence passes beneath. This angle is useful for checking the rider outline and the camera. It hides the foreleg joints.

I watched the silent game comparison motion/fold925.mp4 from 1.37 to 2.69 s at 8 samples/s in two adjoining windows. The right column shows revision 11. In the upper view the knees start to lift sooner while the toes on the left still point down. The rider tips closer to the mane as the horse pushes, and the silhouettes converge as the forelegs fold past the flag. In the lower pair the saddle pad becomes visible earlier below the rider in the right view. The line and framing stay consistent. The real bay appears to carry the hind support farther into the lift. Its neck rounds more continuously than the model. The obstacles, pace, viewing angles and surfaces differ. I used the clips for sequence and silhouette only.

## 0.9.26 · Ground support after the ditch

I reviewed both moving MP4 sequences again for the order of the support and the rise. This pass used video only.

* horse1.mp4, 600.76–601.52 s at 12 samples/s. In profile the hind legs swing forward together underneath the rider. The rider in red starts coming forward as the front of the horse rises. The hind toes stay low and pass behind the quarters during the lift. The horse turns very little relative to the panning camera.
* horse2.mp4, 13.10–14.05 s at 10 samples/s. The rider rises between the wings. Looking from behind, the lower legs remain visible and separated as the quarters begin to rise, then tuck past the rail. The camera keeps the pair centred.

The game trial is a different effort over timber on a bend. These views guide the sequence of motion and camera framing. They give no calibrated ground clearance or cadence for Sienna.

I watched the Trackside row of the 0.9.26 comparison from 0.90–1.62 s at 11 samples/s in a silent 30 fps export of its first 49 frames. Sienna's left hind is on the ground as the knees lift on the right. In the older ride the toes still hang above the grass in the same part of the stride. The chest remains much more level and the green rider stays more upright through support than in the side view of the bay. The ground interval still looks short. The two fences differ, and this is a visual comparison of the movement order.

## 0.9.27 · Rolling over the front toe

I watched both uploaded MP4s in motion again, without audio, at 12 samples per second.

* horse1.mp4, 600.30–601.12 s. In the side pan the bay passes over the front foot, the other knee bends, and the last grounded foreleg sweeps back before the hind feet come under the body. The red rider stays fairly tall during that stride. The small dark foot against the turf does not resolve the angle of the shoe.
* horse2.mp4, 12.61–13.48 s. From behind the grey the wing standards spread apart while the rider stays near the centre of the screen. The alternating legs are visible below the body. The rider's upper body rises as they reach the fence. The quarters hide the front toe.

The film guides timing and framing. The 0.57 radian upper limit is an animation choice. The two recordings do not establish the angle or the clearance of Orion’s heels.

I watched the paired WebGL crops at 1.14–1.83 s, sampled at 11 fps. On the right, the heel comes up around the toe before the leg swings through. The previous shoe on the left stays flatter. Grass and then a white post briefly cross the view, so I also checked support against the actual shoe transforms and the unobstructed Footwork replay.

## 0.9.28 · Hind support on a fast line

I watched the moving footage without audio at 12 samples per second. Both sequences are stadium jumps. Their timing and camera angles inform this field study, but the fence, gait and ground differ.

* horse1.mp4, 600.84–601.58 s. In profile the forequarters rise while the hind limbs come forward underneath the trunk. The rider in red folds as the forefeet leave the grass. The hind limbs extend and the tail lifts. Motion blur and the rail obscure exact contact.
* horse2.mp4, 13.14–13.95 s. From behind the grey, the hind feet draw closer together and extend down. The rider rises through the middle of the two standards. The hooves clear the ground as the top rail drops lower in the picture.

I watched the paired WebGL side captures from 1.22 to 1.92 s at 10 samples per second. The right-hand view brings Thalia’s left hind under the body before the rise while the previous stride leaves the shoe up. Legs overlap from this angle. Switch to Footwork in the playable study for a view from the left. The rider still folds later than in the profile reference. These comparisons do not determine the contact duration or validate the anatomy.

## 0.9.29 · Following the neck at the first vertical

I watched these passages from the moving uploads without sound. The first reference gives a clear profile, the second shows the view along the line.

* horse1.mp4, 600.79–601.68 s, 12 samples per second. The rider in red sits tall as the forefeet step in, closes quickly over the neck while the shoulders come up, then keeps the torso low as the trailing legs extend and fold. The face stays in front of the collar. The rail, perspective and blur make exact limb timing uncertain.
* horse2.mp4, 13.05–14.13 s, 10 samples per second. From behind the grey, the blue jacket rises above the croup and narrows as the rider bends. The upper body stays near the middle of the two standards. The hind feet trail beneath and then rise. This angle gives little information about the absolute torso angle.

In the synchronized broadside game comparison I watched 0.98–2.26 s of the quarter-speed sequence at seven samples per second. The two profiles stay together on the approach. As the forelegs leave the ground the earlier rider stays high longer. The current helmet moves down towards the mane sooner, with the hands following forward, then the two silhouettes converge above the rails. The hind feet in this example have already lost support at launch. This remains a weakness in stadium takeoff. The comparison measures inclination in the game only. Neither video supplies target degrees.

## 0.9.30 · Support before the first vertical

I returned to the observations from the two moving uploads recorded in 0.9.29. The red rider’s profile in horse1.mp4 shows the forehand coming up as the hind limbs extend beneath the rider. From behind the grey in horse2.mp4, the feet trail under the rising croup. These are qualitative references. Neither sequence gives a reliable ground clearance measurement.

I watched the new quarter-speed game comparison at 1.55–2.55 s, eight samples per second. On the right the white sock advances under the body, the foot settles on the grass, then the line of the leg lengthens behind the horse as the forehand lifts. On the left there is a gap before the forehand rises. Both hind limbs can overlap visually as the horse leaves the ground. The ground contact timing and height in this study come from game data.

## 0.9.31 · Opening the stride at the first vertical

I reviewed moving sections of both uploaded MP4s again. In horse1.mp4 at 600.80–601.56 s, sampled at 10 fps, the forehand lifts and the rider closes forward as the hind legs gather beneath the body, then trail behind. The view of the grey horse from behind in horse2.mp4 at 13.17–13.87 s, sampled at 9 fps, shows the croup rising and the two hind feet extending behind before they clear the fence. The compression, other legs and viewing angles obscure the exact instant of contact.

I watched the paired game replay at 1.48–2.75 s at 9 fps. The left panel shows daylight beneath both hind feet as the forelegs begin to fold. On the right the white sock swings forward, settles and trails as the rider closes. The two hind legs still overlap in profile around push-off. The graph measures shoe height in the game. It cannot measure force or establish the reference horse’s footfall timing.

## 0.9.32 · Through the turn

I used the moving sequences logged in 0.9.31 as reference for this check. In the side view of horse1.mp4 at 600.80–601.56 s, the rider folds as the horse rises. In horse2.mp4 at 13.17–13.87 s, the hind feet extend behind the grey. The crowd must leave that silhouette easy to follow. Neither recording establishes attendance at Markopoulo.

I checked the two game views side by side at quarter-second intervals through the five-second comparison. In Follow, the scoreboard moves left as the horse turns right and the blocks of blue seats remain distinct. In Trackside, the rider’s outline passes across the shaded seats, the white rail and the canopy posts. Tiny changes in the shapes of shoulders and clothing are easier to spot in a crop. The hind legs still overlap on take-off. The two camera sequences are separate extracts. The cut at 2.5 s returns to the first vertical.

## 0.9.33 · First contact

I used the prior moving observations of horse1.mp4 at 1:19:58.920–1:20:00.110 and horse2.mp4 at 00:08.80–00:11.30. The side pan shows the rider opening at the hip as the forelegs extend and the hind feet remain high. The trailing view of the grey shows how the flowers and rails move behind a turn. Neither gives a measured hoof height or a calibrated shadow.

I checked the game landing side by side at three samples per second through the five-second clip. The knees unfold, the neck reaches down and the leading edge of the shadow approaches the receiving forefoot. As the hind legs swing forward, the forelegs briefly line up in profile. The white sock then comes under the quarters. The clip plays one second of simulation at one fifth speed. Contact ticks and clearances in the display come from the simulation. The separate stationary fence test isolates lighting, with the horse hidden and the lens fixed.

## 0.9.34 · Over the irons

I replayed both uploaded videos with audio and moving frames. In horse1.mp4 at 1:19:59.150–1:19:59.950 (9 samples/s), the camera pans with the bay. A blue standard crosses the frame. The rider’s shoulders come back above the hips as the forelegs extend, with the seat still clear. The back opens through support and the rider inclines again as the hindquarters descend. In horse2.mp4 at 00:13.920–00:14.640 (8 samples/s), the pair travel away between striped wings. The rider rises into a taller outline while staying centred above the hindquarters. The view along the track hides the exact instant of first contact. Both uploads report 480 × 360 at 29.97 frames/s. Neither of these short windows has a visible cut. The source field order and playback speed are uncertain. I used the sequence of poses, without deriving contact times or angles from the broadcast.

The game comparison follows the first schooling vertical on ticks 656–775 at 120 Hz. In the side view the new rider is taller before second support, gives through the elbows and folds over the neck again as the hind feet come down. I checked seven paired views from the descent through recovery against the moving footage. The forelegs overlap in profile and the rider’s elbows still look stiff near first support. The tilt readout is from the game rig. No source frames, audio or broadcast art are included.

## 0.9.35 · Following the neck

I watched the moving uploads with audio again. In horse1.mp4 at 1:19:59.080–1:19:59.780, sampled at 10 frames/s, the near elbow is bent beside the blue standard. The glove travels down the crest as the forelegs open. The elbow lengthens into support and bends again as the horse moves away. In horse2.mp4 at 00:12.800–00:13.650, sampled at 8 frames/s, the rear view follows the grey between striped wings. The blue rider remains centred and the elbows come slightly away from the jacket as the horse lifts. The hands are partly obscured. The camera follows the horse without a visible cut in either window. Both sources report 480 × 360 at 29.97 fps. Interlacing and speed changes are unconfirmed. These are observations of movement order. All angles below are from the game.

I checked six paired views from the Trackside replay at ticks 664, 675, 695, 716, 723 and 742. The new sleeve bends more over the rail, the arm opens as the shoulder rises away from the neck and it folds on the next beat. The 3D elbow angle increases from 129.9° at tick 675 to 146.4° at tick 716, then falls to 143.6° at tick 723. The game still has more uniform arm timing across horses than the varied sequences suggest. No broadcast images, names or audio have been incorporated.

## 0.9.36 · Ground in view

This rendering check uses the observations from the previous study of horse1.mp4 at 1:19:59.080–1:19:59.780 and horse2.mp4 at 00:12.800–00:13.650. I did not replay the uploads for this change. I checked the game’s side view over the first fence and the following view into the water for continuity. There are two deliberate cuts in the comparison, first to the sand court and then to the field. Each shot runs for 40 frames at 24 frames per second and covers 200 simulation ticks.

The hooves reach for the grass, the dressage tracks stay behind the horse and the bank remains visible under the takeoff. Each of the 120 original game frames matched its counterpart before video compression. This tests whether skipping ground outside the camera changed these views. It does not measure the accuracy of the movement against the broadcast.

## 0.9.37 · Light on the rail

The view uses the earlier moving-footage observations of horse1.mp4 at 1:19:59.080–1:19:59.780 for the stretch over the fence. The rear approach in horse2.mp4 at 00:12.800–00:13.650 has less visible ground at the feet. I used those observations to choose where to check contact in the new game footage. I did not replay the uploads in this rendering pass or infer a lighting measurement from them.

I checked the side view at simulation ticks 716 and 723. The first forefoot reaches the grass while the second remains up. The next foot lands seven ticks later, with daylight still visible between the front legs near the shoes. The hind legs overlap in this projection. The shadow stays beneath the horse and extends towards the rail. The 120 poses, hoof heights and small shadows at each shoe were verified against the previous game. The gallery’s left and right readouts refer to the horse’s forefeet. The continuous ride below the comparison retains capture delays and has the game mix aligned approximately by end time.

## 0.9.38 · The tail in flight

I revisited both uploaded MP4s directly, including the sound. In horse1.mp4 at 1:19:59.280–1:20:00.290, sampled at 7 frames per second, the blue standard briefly hides the tail. It emerges nearly level. The tip rises sharply after the forelegs reach down, stays up as the dock descends, then falls into a curved trailing shape. In horse2.mp4 at 00:58.550–01:00.150, sampled at 6 frames per second, the hindquarters partly obscure the tail through takeoff. A lateral flick is visible beside the rider as the pair leave the yellow rails. Commentary overlaps both, with a contact sound audible in the second window. The short windows support the order of the action. They do not resolve individual strands or provide exact timings for the different horse in the game.

The game comparison follows the first vertical from tick 656 to 775, with a side and a following view. The centre tip trails below the main arc at left fore support, reaches farther to the side after the second forefoot lands, then falls below the dock. The high flick is milder than the first recording. The narrow strips at the tips remain conspicuous against the sky and the rear view can hide part of the movement. The comparison uses one rendered image per simulation tick and plays at one fifth speed. The separate continuous ride preserves the actual recording delays.

## 0.9.39 · From the grandstand

The side sequence in horse1.mp4 at 1:19:59.280–1:20:00.290 and the rear approach in horse2.mp4 at 00:58.550–01:00.150 were viewed in the preceding study. I used the recorded observations of a passing standard and temporary occlusion of the hindquarters. No additional source windows were viewed here. The camera position is an original game choice. I have no surveyed broadcast lens or camera height for these shots.

I tried viewing the same flight from ahead of the shoulder, behind the quarters and above the rail. The forward position could line up the hind shoes just as the forefeet touched. From behind, a standard could obscure a foot. Raising the side view gave more room between the shoes on screen. The rail can still pass behind the shoes and the forelegs briefly overlap. Trackside remains available for a lower view. The comparison spans ticks 626–745 of the first vertical. Both views have the same recorded inputs and horse movement. The continuous recording below uses the new Grandstand camera and the game audio.

## 0.9.40 · Through the rider’s back

This revision uses two moving sequences previously viewed with sound in the supplied files. The side pan in horse1.mp4 at 1:19:59.150–1:19:59.950 shows the shoulders opening as the forelegs reach down, followed by renewed inclination on recovery. In horse2.mp4 at 00:13.920–00:14.640 the rider rises in the rear view, centred over the hindquarters. I used these observations to judge order and balance. The new footage is the original game. I did not view a new source window or derive joint angles, spine lengths or velocities from either broadcast.

I compared the first vertical from ticks 626 to 745. The rider closes as the horse lifts and the coat rounds above the waist. At tick 716 the rider’s shoulders come closer to vertical while the hands remain forward. By tick 736 the near shoulder goes forward again. The change is subtle at riding distance. I used a close crop to inspect the collar and the glove. Lead symmetry was checked separately on straight canter strides. The animation remains a two-pivot approximation.

## 0.9.41 · Hand to bit

The side view in horse1.mp4 at 1:19:59.080–1:19:59.780 showed the glove following the neck down, with the elbow opening as the horse came into support. The rear approach in horse2.mp4 at 00:12.800–00:13.650 showed the elbows widening, with the gloves partly hidden. These windows were previously watched as moving footage with sound. I used that sequence to choose the comparison and check the rider’s release. I did not view a new source window for this change. Neither clip resolves the leather length, tension or amount of slack.

The game comparison covers the first vertical from tick 656 to 775, with the same camera, grip and bit positions in both builds. The near rein hangs a little less deeply over the blue rail and keeps a gentler curve as the forefeet land. Through ticks 734–737 it gathers over several steps. The dark strap can still lose contrast against the horse. A moving close crop follows the midpoint between the glove and the bit. All measurements refer to the game geometry.

## 0.9.42 · Turning after landing

I used the previously viewed moving sequences in horse2.mp4 at 11.645–13.005 s and horse1.mp4 at 1:19:59.150–1:19:59.950. The rear view shows the grey turning under a comparatively upright rider. In profile, the shoulders open as the horse reaches for the ground, the rider stays clear of the saddle, then folds forward again. No new source interval was viewed for this build. The filter timing and knee travel are choices for the game. The footage does not give a measured rate of turn or joint displacement.

The game comparison looks from behind at fence 9 under floodlights. Through the landing the two versions are almost indistinguishable at full width. The difference is easiest to see in the close view with the tick readout on 5751. Advance once and compare the helmet and the white number against the hindquarters. A small turn now develops over several frames. The tail and bib can still overlap and the dark edges of the rider lose contrast against the arena.

## 0.9.43 · Fence four under lights

I viewed timed moving excerpts of both supplied video files with their original sound. In horse1.mp4 at 39:59.2–40:01.2 (3 fps review), the side tracking shot shows the dark bay cantering under a tall bank of lights. The crowd streaks behind the rider. The white pad and breeches separate two dark silhouettes, then the broadcast cuts to a much wider view over green turf. In horse2.mp4 at 14.80–16.25 s (4 fps review) a grey turns left, the camera swings behind it, and a broad change in grass brightness moves through the foreground. The rider’s blue jacket stays clear against the stands. The second clip shows daylight.

I compared the in-game approach and a moving pass at the fourth fence in the night round. The top rail now stands out on approach and the two metal colours separate under the lamps. The relief stays legible with the added glow disabled. The game still has more uniformly sharp spectators and a harder cast shadow than the broadcast. The pale fabric, navy coat and the horse’s eye separate in Portrait. The bit remains very small. The excerpts establish no lamp counts or photometry. The 21 m masts, aiming, light ratio and original olive sprig are design choices. P05 and P06 inform the use of metal ornament.

## 0.9.44 · Following the neck

I watched horse1.mp4 at 1:19:58.920–1:19:59.990, sampled at 7 fps with audio. A blue standard moves across the bay as the horse unfolds. The near elbow opens, the rider’s chest comes up and the hands travel down with the neck. The hips stay clear of the saddle, then the elbow bends as the body follows the first ground stride. In horse2.mp4 at 58.670–59.940 s, sampled at 5 fps with audio, the grey rises from a rear view. The elbows briefly move out from the blue jacket before the rider folds. They narrow again beyond the striped rails.

I compared that order with the first vertical from Portrait and Grandstand. The shoulder now rolls forward under the coat ahead of peak extension and the elbow opens on descent. The change is clearest at the sleeve cap in the cropped comparison. The game still shows a sharp recovery through the first fore beats. The different angles, obstacles and frame rates preclude measuring collarbone length or joint angles from the clips. All movement distances in this study refer to the game.

## 0.9.45 · Giving with the hands

I viewed two more moving sections of the supplied MP4s directly with their audio. The source is 29.97 fps. The player sampled the sequences below. Neither video is bundled.

* horse1.mp4 at 1:19:58.200–1:19:59.050, sampled at 6 fps. From the side the dark bay carries the nose high, then the rider comes out of the seat and closes the angle at the hips as the forelegs fold. The neck reaches forward and down by the end of this passage. The red foreground shapes and a blue standard hide the hands for part of the rise. This supports the timing of a release, but the precise rein length cannot be read.
* horse2.mp4 at 0:12.600–0:13.650, sampled at 5 fps. The grey approaches the striped wings from behind. The elbows briefly move out and the upper body comes forward as the horse leaves the ground. The alternating footfalls are audible. The head and the bit are largely hidden. I used this view for the width of the rider’s silhouette.

In the paired Portrait camera recording the hands now feed leather earlier in the rise. Look under the bay’s cheek at ticks 639 and 656, then compare the smaller difference over the rail at tick 688. The real side view shows a higher head in the final approach. The game still has a deep loop at the crest and the rider’s hands are hard to separate from the mane. The measured changes are relative to the previous game build. They do not establish a match to filmed anatomy.

## 0.9.46 · The rise and the return to canter

I watched these moving sections of the original uploads directly with their audio at a sampling rate of 5 fps. Both sources run at 29.97 fps. The following observations cover these passages only.

* horse1.mp4, 39:59.300–40:00.400. The floodlit side view follows a bay moving to the left. The rider is forward at first. As the forelegs reach out the rider sits taller, then inclines again with the next stride. The hands stay low near the front of the saddle as the head bobs. The white pad makes this relative motion easy to follow. Commentary is audible.
* horse2.mp4, 0:13.280–0:14.240. In the chase view, the blue rider’s elbows move out as the grey rises between the striped wings. The back comes forward, and over the rail the elbows come closer in. The hind feet leave the grass after the front of the horse rises. The forehand hides the leather in this view.

For a side comparison, follow the cuff and neck in the paired game replay from tick 639 through 705. The hands stay farther back during the early fold and both versions reach the same position before touchdown. The full round shows the return to canter. These clips guide the timing and silhouette. They cannot establish a physical length for a rein or a target wrist acceleration. The game still has a distinct upward change of speed at takeoff. The broadcast and game cameras also differ in tracking and perspective.

## 0.9.47 · The stride from two distances

I watched these moving sections of the two uploaded videos directly with their audio. Both are 29.97 fps sources sampled here at 5 fps. The measurements below concern the game alone.

* horse1.mp4 at 40:00.400–40:01.700. The dark jacket and white saddle pad fill the right of the picture. The camera cuts to a much wider, elevated view around 40:00.8. The bay continues to the left with its neck raised. The foreleg reaches out as the tail streams back. A tree briefly masks the legs as the pair pass the plantings. There is spoken commentary.
* horse2.mp4 at 0:14.240–0:15.550. The wings fall away below the rider. There is a distinct landing sound. The grey canters away with the rider upright and starts following a left bend marked on the grass. The tail lifts to the right and falls back. The horse stays near the centre as the camera follows the turn.

Check the wide view in the Grandstand recording at the first vertical, the foreleg and tail in the stills around landing, and the chase view of the field. The benchmark checks motion continuity against the previous game build at the same simulation ticks. It does not establish a match to broadcast motion. At the measured software rendering rate the gaps between live poses are still conspicuous, particularly at touchdown.

## The trailing edge · 0.9.48

I viewed two short moving passages directly from the uploads with their sound. These notes cover sampled sequences, not the entire recordings.

* **horse1.mp4, 40:01.72–40:03.38**. Twelve frames at 7 fps. The camera follows a bay going left. A foreground tree hides the hindquarters at first. Once the pair emerges, the tail hangs together through the downbeat, lifts behind the hind legs and trails down again. The tips separate briefly. Use the clear part after about 40:02.4 to judge the silhouette.
* **horse2.mp4, 00:15.55–00:16.84**. Eight frames at 6 fps. Following the grey from behind, the rider stays upright and the pair travels out of the strip of sunlight. The tail falls close to the line of the hind legs, swings right, lifts and starts to fall again. The root moves less than the ends.

The game comparison follows Thalia from the stands, replays the landing from behind and then switches to fence 10 in a night round. The uploaded passages show canter. The landing is a stronger stress test. The curve through the lower hair stays together longer in this version. Fine tips can still break into dots on grass, particularly from behind. Camera distance, gait phase, lighting and coat differ. No dimensions or exact timing were inferred from the clips. The new chestnut colour is an art decision for Sienna. No reference footage or sound was copied into the game.

## Following the withers · 0.9.50

I viewed two short moving passages from the uploaded MP4s with their audio. These are sampled sequences, not a claim to have watched either recording from end to end.

* horse1.mp4, 1:19:58.12–1:19:59.35, 8 frames per second. The bay carries its nose high on approach. As the forehand rises, the rider folds close to the mane. On the far side of the upright, the near arm extends as the neck reaches down and the folded forelegs begin to open. The red wing and blue upright interrupt the sightline to the hands.
* horse2.mp4, 0:12.97–0:14.23, 6 frames per second. From behind the grey, the blue jacket rises between striped wings. The elbows move out as the rider comes forward. The hind feet come up after the shoulders. This view is useful for the order of movement. The hands are hidden for much of it.

I compared the schooling vertical from the side, especially ticks 628–645. The glove begins to rise on the last grounded stride, then follows the crest as the rider folds. The white wing hides part of the far arm. The near glove is visible, though the difference is small even step by step. The comparison measures the game in its own coordinates. Neither reference resolves a 120 Hz displacement or tells us the tension in a rein. Private footage stays out of the game and review downloads.

## 0.9.52 · Taking the weight

I viewed these two moving excerpts with their sound directly from the private uploads. The sampled sequences establish motion order and framing. They cannot establish exact joint angles or the timing of an individual hoof to the nearest simulation step.

* **horse1.mp4, 4799.18–4800.54 seconds**, 10 successive frames at 7 fps. The side camera follows the bay moving left. The front legs reach while the hindquarters are still high. The rider opens at the hip, the forehand takes the weight and the chest comes forward again as the hind legs swing underneath. The tail flicks up sharply before dropping back. A cut to a wider view follows. Commentary is audible.
* **horse2.mp4, 13.84–15.32 seconds**, 9 successive frames at 6 fps. From behind, the hind feet pass the white rails and drop away. The rider returns upright, the tail moves to one side and the next stride carries the pair into a left curve. A short low impact is audible. The rails obscure part of the contact and the rider obscures the hands.

In the game’s side views at 875 and 878 the rider opens above extended front legs, with the hind feet still off the grass. The hips and hands now continue down through the last fraction of flight. The tail remains flatter than the upward flick in the first sequence. The second sequence is useful for the timing of the exit and rear framing. It gives no reliable measure of rein tension. The paired Grandstand images and numerical checks cover the instant before support. The recorded schooling ride covers the exit at normal speed.

## Cinematic surface · 0.9.54

Reviewed the moving MP4s with audio at six visual samples per second for these intervals. Times below are seconds from the start of the supplied files. These are short passages, with no assumption about intervening frames.

- horse1.mp4, 4798.34–4799.93, ten frames. The horse gathers behind a red foreground ornament. The rider folds low as the horse reaches over the rails. The forelegs straighten as the rider comes up, with the hindquarters and tail still high. The blue upright hides part of takeoff. In the browser side view at ticks 803, 833, 860 and 875 the hand accompanies the neck and the hind legs trail the extension of the forelegs. The rider already looks quite upright on descent and the lifted tail follows a smoother, simpler arc.
- horse2.mp4, 13.12–14.80, eleven frames. From the rear, both hind feet rise into view above the white and gold rails. The fence drops away as the rider sits up and begins a left turn. Compare the Follow view at tick 833. The horse stays centered with the rail still visible. The game camera is farther back and reveals more of the wings and horizon.

Used as timing and silhouette references. Skin weights, muscle excursions and camera distances are authored values. No source video frames, sounds or protected game assets are packaged.

## Over the first vertical · 0.9.56

This comparison returns to the moving sequences logged above for horse1.mp4 at 4798.34–4799.93 and horse2.mp4 at 13.12–14.80. The side view informed the order of lift, reach and foreleg extension. The rear view shows recovery and the beginning of the bend. The new close inspection camera at ticks 746, 803, 833, 860 and 875 reveals the neck and shoulder previously hidden by distance. Compare the full horse at tick 833 in Grandstand. The lower neck now has a shallower curve over the obstacle and the crest follows the shoulder. The lock shapes and precise skin weights are artistic choices. The footage does not establish them. No additional footage viewing is claimed for this pass.

## The landing stride · 0.9.57

The previously viewed sequence in horse1.mp4 at 4798.34–4799.93 informed the order of the rider folding, then sitting up as the front legs extend. The rear view in horse2.mp4 at 13.12–14.80 informed recovery into the next turn. Neither view resolves eyebrow motion or lip movement. The three original riders use authored facial expressions. Compare the browser close-up at ticks 833, 875 and 910 with the matched riding-distance view at 833. The film shows the rider at quarter speed. The hands and crest remain visible briefly below the face. The new neck changes angle as the collar comes up during the fold.

## Foreleg loading · 0.9.58

The previously viewed side sequence in horse1.mp4 at 4798.34–4799.93 and following view in horse2.mp4 at 13.12–14.80 give context for foreleg reach, the change in support and recovery. They do not resolve the underside of the breast in detail. The new close views and timing counts come from the game. Its first forefoot is down by tick 874 on both approaches. See the [comparison method](elbow.md).

## Takeoff and bit contact

Resume from the uploaded moving footage. Times below are seconds from the beginning of each MP4. Keep the private files out of the repository.

| File | Interval | What to compare |
| --- | --- | --- |
| horse1.mp4 | 4812.1–4814.1 and 5137.25–5137.75 | Tail lift and recovery relative to the dock on landing. The silhouettes vary with camera angle and cannot establish a universal height threshold. |
| horse1.mp4 | 5140.6–5147.2 | Shade across the face, bonnet, neck and plaits. Watch how the highlights change as the horse turns. |
| horse1.mp4 | 5169–5177.65 | Approach and rise at the blue gate. Recheck 5175.65–5177.65 at slower playback for the bit, lower lip and release. |
| horse1.mp4 | 5180.2–5188.1 | Combination into shade, displaced pole, landing and turn. Watch the head and tail on the first stride away and the scale of the stands beyond the course. |
| horse1.mp4 | 5188.2–5189.4 | The close view shows changing separation at the lips near the bit. Motion blur obscures the interior. Avoid inferring detailed dentition from this angle. |
| horse2.mp4 | 49.3–55.4 and 58.4–64.4 | Compare the following camera through a combination, landing, turn and approach toward the press box. Use the real competition clip to judge anatomy. |
| horse2.mp4 | 67.9–75.9 | Follow the rear silhouette into the green fence and double. Check that foreground obstacles, rider and jumps remain legible through the turns. |

The [resume notes](HANDOFF.md#resume-here) link the matching game captures and commands. The next stretch of the long recording to inspect from this sequence starts at 5192.2 seconds.
