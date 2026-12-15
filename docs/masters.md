# Masters rounds and horse movement · 0.10.10

[Watch two jumps with hoof sound](../evidence/circuit/masters.mp4) · [Listen to the four gaits](../evidence/circuit/footsteps.mp3) · [Compare five views](../evidence/circuit/cover.jpg)

Choose **Grand Prix → Monaco → Masters → Review round**. Ride the first treble in a steady canter. The second and third efforts come 11 metres apart. Look across the ring for the next pair before taking the left bend. On Club, tap **W** three times and ask with **Space** near 5–6 m on a centred approach. On Guided the game handles the line and requests. The radar highlights the current leg in gold at crossings. Expert hides the radar and distance. A clear Masters or Classic round opens the venue's existing jump-off.

![Monaco course briefing with the route and jumping order](../evidence/circuit/monaco-masters.jpg)

## Ten longer courses

The earlier rounds remain under Classic with their original IDs for archived rides. Each venue opens on Masters. These are long game challenges within the existing 90 × 120 m ring. The footprint and physics have stayed the same. The routes link six or seven turns in both directions and use doubles, selected trebles, spreads and one water effort per round. Each straight joins the bends on a common tangent. The fence count includes each part of a combination.

| Venue | Masters | Metres | Efforts | Allowed, s | Guided range, s | Full pace penalties |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Athens | Olive Crown | 695 | 20 | 126 | 108.08–122.56 | 56 |
| Aachen | Soers Grand Medal | 702 | 18 | 127 | 109.04–123.69 | 48 |
| Calgary | Prairie Gold | 625 | 20 | 113 | 97.12–110.03 | 44 |
| Dublin | Shamrock Plate | 665 | 20 | 120 | 103.40–117.10 | 44 |
| Rome | Pincio Trophy | 696 | 20 | 126 | 108.21–122.64 | 52 |
| Paris | Crystal Cup | 696 | 18 | 126 | 108.37–122.69 | 20 |
| Monaco | Riviera Masters | 706 | 19 | 128 | 109.94–124.54 | 36 |
| Doha | Desert Pearl | 679 | 18 | 123 | 105.46–119.63 | 36 |
| Geneva | Alpine Medal | 677 | 18 | 122 | 105.33–119.27 | 40 |
| London | Serpentine Stakes | 699 | 20 | 126 | 108.65–123.14 | 60 |

All 120 Guided rides cleared at ordinary canter across six horses and both surfaces. The last column holds the lengthen aid throughout on Thalia. Tests compare gate order, time, distance to other fences, bounds, saved finishes and backward seeks. The previous 240 Guided rides also passed. Footing changes presentation and audio. Six mounts share three pace profiles.

The Club and Expert fixture supplies accurate steering and a single jump request per effort. At 5.45 m all 60 finished clear. At 6.5 m all 60 finished and 30 cleared. The agile profile dropped rails on every early-request course. Omitting the first request led to refusal on all 120 trials. A fixed request distance still works too reliably on a perfect line. Human playtests should assess early prompts, turn visibility and difficulty. The circuits reuse fence styles and the same broad combination spacing. Larger grounds, alternative lines and new obstacle designs remain open.

## Horse, rider and shade

The Cinematic rig has **205 weighted joints**. Its 21 primary transforms include the inverse kinematics chains. Another 184 joints shape the surface, including 17 stations over the spine, 13 along each rib cage side and six along each side of the neck. These animation controls do not model a veterinary skeleton bone for bone. Every joint affects at least 43 vertices. Performance and Balanced retain 21 primary joints. All settings now transfer weight laterally over the feet and allow a small counter-movement at the poll. The body and saddle move together while the solver keeps its foot targets.

| Cinematic geometry | Vertex records | Triangles |
| --- | ---: | ---: |
| Closed body | 175,002 | 350,000 |
| Short coat | 24,999 | 8,333 |
| Body and short coat | 200,001 | 358,333 |

The figures exclude mane, ears, tail, separate hoof meshes, tack and rider. The coat follows the groom direction, skin weights and breath. The six rest shapes passed orientation checks. Across 44 sampled replay poses, all 184 corrective joints moved, no sampled body triangle fell below 0.01 mm², and rein grip, primary bones and shoe transforms matched the lighter rig. At worst 1.61% of the sampled edges fell outside half to 1.5 times their rest length. Inspect the shoulder, stifle, trunk and hind-leg overlap in longer motion. The 18 mount and detail combinations also passed the attachment checks.

The [comparison](../evidence/circuit/cover.jpg) shows 0.10.9 on the left and 0.10.10 on the right. The first three rows use replay poses. Check the helmet and eye, quilted pad, shoulder, grass and grey horse in flight. The last two rows hold one pose and deliberately translate it to the lip of the roof shadow and then into shelter. WebGL projects the floor light field along the sun ray onto the pair and obstacles. This approximates occlusion with a filtered map. Night, dressage, cross-country and WebGPU do not use the new projection.

## Motion references and audio

In the uploaded **horse1.mp4**, the 1:28:01–1:28:03.5 sequence shows the grey coming over a blue fence into the stand shadow. At about 1:28:02.67 the forehand is in shade and the quarters still catch the sun. That separation drove the last two comparison rows. In **horse2.mp4**, 11.2–13.4 s, the grey bends toward the black and white fence. Its tail swings away from the line before the rider straightens. These observations use short sequences sampled at three frames per second alongside the [earlier competition review](grand-prix.md).

The five-second game video contains 120 consecutive rendered frames at 24 fps from two clear Performance runs. The first half follows Selene over 2A in Athens on grass. The second follows Thalia from the side over the third element in Monaco on sand. The chase view still shows a more rigid pelvis and a narrower tail than the second reference. The side view shows a high tail on landing and less muscle movement than the competition. Close skin, ears, jacket, crowd, trees and distant buildings remain visibly synthetic. The clip uses an offline stereo render of game contact events without crowd, reverb or music. It does not measure live frame rate.

The [audio comparison](../evidence/circuit/footsteps.mp3) plays the earlier sound then the new sound for each gait. Both have the same 10 dB playback boost. Walk starts at 0 s, trot at 7.8 s, canter at 15.6 s and gallop at 23.4 s. Dry footing now uses independent heel, toe, soil and fibre excitation, a softer onset, less buckle noise and load variation with lead and pace. Across the six-second uncompressed test mixes the proportion of energy above 900 Hz fell by 7.4, 5.5, 7.8 and 6.5 dB respectively. The result is still synthesized. Listen for residual repetition, dullness on small speakers and plastic-sounding landings. Naturalness remains open.

## Recheck

Run `npm run build` and `npm test`. With Vite on port 5330, run `node tests/rig-motion.mjs`, `node tests/mount-motion.mjs` and `node tests/cover.mjs`. The packaged browser check is `BASE=http://127.0.0.1:53918/?graphics=gl node tests/circuit-ui.mjs` with dist served on that port. It covers the ten selectors, desktop and phone, starting Monaco, cantering, retirement, reload and replay.

    BASE=http://127.0.0.1:5330/ MASTERS=1 OUT=../masters node tests/tour-film.mjs
    PCM=../masters.f32 npx --no-install tsx tests/masters-mix.ts
    ffmpeg -framerate 24 -i ../masters/%03d.jpg -f f32le -ar 24000 -ac 2 -i ../masters.f32 -c:v libx264 -crf 19 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 112k ../masters.mp4
    MIX=../steps npx --no-install tsx tests/gaits.ts
    MIX=../steps BASE=http://127.0.0.1:5330/ node tests/mix.mjs --gaits
