# Grand Prix fence wings · working branch

This branch contains source changes for the next visual review. The packaged game in dist remains 0.10.2. The workspace disconnected after rendering the baseline, before building the new geometry. The new fences still need TypeScript, Three.js, play and image checks.

## Film notes

I revisited these short sequences directly from the uploaded horse1.mp4. Sampling rates refer to the sequential views requested. The files and broadcast graphics stay out of the repository. See [Grand Prix](grand-prix.md) and [Athens timing end](timing-end.md) for the earlier review.

| Time | Samples per second | Observation |
| --- | ---: | --- |
| 1:28:00.1–1:28:02.8 | 2 | The camera pans with the grey horse towards two blue arches. A narrow light edge follows the outer curve. Seen obliquely, the sides have real thickness and the lower rail has a broad strip of blue. |
| 1:28:10.8–1:28:13.5 | 2 | The grey moves away along the rail. Light comes through small diamond openings near the tops of two cream towers and in a long band between them. The short crenellations sit above solid walls. |
| 1:44:05.7–1:44:08.1 | 2.5 | A bay passes behind large silver and gold discs, then lands beyond them. The smaller pieces overlap the bases and the number marker has a blue cap. The rider briefly disappears behind the nearest wing during the pan. |

The three Athens designs use the blue arch, lattice tower and enlarged olive relief with smaller rosettes. Heights and placement are estimates. The same courses remain in use. In the international rounds the other nine opening fences take architectural cues from the selected venue. These are original interpretations.

| Site | Wing design |
| --- | --- |
| Aachen | High masts, white guy lines and paired peaks |
| Calgary | Red pitched roof and crossed timber braces |
| Dublin | Green ironwork with three circular ornaments |
| Rome | Open stone arch and fluted piers |
| Paris | Metal vault with a fan of golden ribs |
| Monaco | Two sails and a red hull |
| Doha | Gilt diamond frame with a suspended central tile |
| Geneva | Lattice bridge with a white cross on red |
| London | Brick piers and a cream pediment |

## Checks and next steps

A preliminary JavaScript check exercised the wing construction with simplified solid bounds, the actual course definitions and a substitute box for the olive relief. Across 2,216 wing placements for seven courses, ten sites, both surfaces and both detail settings, the sampled outward offsets ranged from 0.032 to 1.177 m beyond the edge of the opening. The contour check found no crossing edges. This does not test Three.js tessellation, material lighting, flag occlusion or how the horse clears the pole.

1. Run `npm run build` and `npm test` with the project dependencies installed. The additional geometry check is `npx --no-install tsx tests/wings.ts`.
2. Run `npm run dev` and `OUT=../wing-shots node tests/wings.mjs` from the repository. Set BASE if the server uses a different port. Repeat with RICH=1 for Cinematic. For a quick Athens pass, set ATHENS=1. The browser test uses the same first jump at the ten sites, then compares simulation hashes. Dedicated Athens views cover a second obstacle and the night round.
3. Compare both sides, check for any plants through the metal, inspect the sky through lattice openings and verify number and flag visibility in Follow. Check front and back rail movement using `node tests/survey.mjs` and the recorded contact ride. The individual pole groups and fall timing remain in web/venue.ts.
4. Publish images, update the art review and rebuild dist only after the checks pass. Hardware performance and final art acceptance remain open.
