# Hindquarters and landing · 0.10.11

[Watch the same two jumps in both builds](../evidence/circuit/dock.mp4)

The top half shows 0.10.10 and the bottom shows 0.10.11. The first ride follows Selene in Athens on grass. The second follows Thalia in Monaco on sand. The Performance camera, course and riding inputs match at every frame. Both runs finished clear. The five-second comparison plays at 24 fps with the contact and tack sounds from the game. The audio is unchanged and omits the crowd and music.

![Side view of the old and new landing in Monaco](../evidence/circuit/dock.jpg)

## Motion reference

I revisited the uploaded films at four samples per second for this pass. In horse1.mp4 at 1:28:01.45–1:28:03.65 the grey clears the blue wave fence and moves from sun to shade. Its forelegs extend as the hindquarters rise. The tail trails as the horse moves away. In horse2.mp4 around 0:13–0:15.5 the chase view follows a grey over striped wings. The tail falls between the hocks and sweeps sideways as the pair move off. The competition image is small and partly obscured by the wings. These clips guide timing and silhouette. All measurements below come from the game.

In the old Monaco sequence, the tail jumped above the rump on every landing. Now the base turns with the pelvis and the ends lag behind. Each group of hairs has a slightly different delay. The free ends respond less to rotation of the back, and the effect of speed builds again after the landing wave has passed. This keeps the hair clear of the recovering hind leg in the recorded side view. A wider spread keeps the compact model from looking like a ribbon.

## The stride

Forward reach of each hind toe turns the hip on that side. Lift rolls the pelvis, and the hind pair gathering under the horse rounds the loin. During takeoff this blends into a separate movement for push and flight. Both hind leg IK chains start from the moving hips. Three local shape changes carry the skin, its normals and the short hairs with them. The saddle, reins and four shoe targets keep their existing anchors. The 205-joint Cinematic skeleton and the two 21-joint lighter versions retain their counts.

The straight-line fixture isolates this new contribution. It measures the tail root relative to the trunk and samples the largest displacement in the upper rump skin. The values exclude the horse's forward travel and whole-body motion.

| Gait | Tail root lateral range | Peak skin movement |
| --- | ---: | ---: |
| Walk | 35.5 mm | 25.6 mm |
| Trot | 46.4 mm | 27.0 mm |
| Canter | 41.6 mm | 32.6 mm |
| Gallop | 38.9 mm | 33.3 mm |

## Landing checks

The same 100 landings in five recorded rides give the following measurements for the centre lock. A negative height puts the tip below its root. Each simulation tick lasts 1/120 second.

| Measure | 0.10.10 | 0.10.11 |
| --- | ---: | ---: |
| Range of peak heights | +54 to +70 cm | −51 to −17 cm |
| Median peak height | +62 cm | −34 cm |
| Median delay from contact to peak | 108 ms | 150 ms |
| Largest distance between successive samples | 9.3 cm | 5.3 cm |

The previous regression expected the hair to clear the root by at least 30 cm on the schooling jump. The revised check bounds the trailing arc, uses a tighter limit on sudden movement and still checks lateral swing, recovery, volume and reverse seeks. The minimum measured width across the two hair models was 90 mm.

A side view suggested that hair passed through a hock at the rail. The intersection test found the first crossing a stride later in an intermediate build, at Monaco tick 1149. The final run checked 500 consecutive ticks of each ride. No lengthwise edge of the Performance tail crossed a sampled lower hind-leg triangle. This check excludes the upper thigh, separate shoes, other lines and the higher detail hair. The hair has no general collision solver.

The 44-pose Cinematic test found no collapsed faces under its 0.01 mm² threshold. In the worst pose 1.61% of sampled edges still stretched beyond 150% or shrank below half their rest length. All six mounts passed the attachment and replay checks at each detail level. Review shoulder stretch, foreleg unfolding, hair shine and clearance on tight turns. Real horse audio, rider expression, environmental realism, manual course difficulty and hardware frame pacing still need work.

## Reproduction

Run `npm run build` and `npm test`. Serve Vite on port 5330 and set `BASE=http://127.0.0.1:5330/` for the browser checks.

- Run `node tests/hair.mjs --check`, `node tests/landings.mjs --check` and `node tests/reach.mjs --check` for timing, volume, clearance at the bit and replay.
- Run `node tests/dock.mjs` for the hair and leg intersections. Run `node tests/rig-motion.mjs` and `node tests/mount-motion.mjs` for skin and attachment checks.
- Use `MASTERS=1 OUT=../masters node tests/tour-film.mjs` to render the game frames. Use `PCM=../masters.f32 npx --no-install tsx tests/masters-mix.ts` to render the contact audio.
- With dist served on port 53918, run `BASE=http://127.0.0.1:53918/?graphics=gl node tests/rig-game.mjs` to check the packaged game and the three fixed presets.
