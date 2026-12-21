# Development release · 0.10.471

## Current build

[Development handoff](HANDOFF.md#resume-here) · [Play locally](HANDOFF.md#run-it) · [Visual review](art-review.json)

[Follow camera at the first fence](../evidence/circuit/riding-light-471/arenas.jpg) shows Athens on WebGL 2 above Geneva on WebGPU. Both use the same recorded approach at tick 748. The venues have different lighting and scenery settings, so use these as visual references only.

The ten jumping venues and the dressage court now transfer diffuse light to the moving horse, rider and tack in Cinematic. The game traces 1,492,344 rays once per arena load through the existing one-metre grid. Each point stores light arriving from six directions. Surfaces blend three directional samples according to the world-space normal. A shaded patch of ground returns less light to the underside of the horse. Cross-country keeps its terrain lighting.

The 213,192-byte texture is released on course changes. The transfer affects indirect diffuse light only. The off-camera wall test uses red and blue panels that are never drawn into the camera. Standard and Lambert materials on both WebGL 2 and WebGPU returned matching colour, cleared the tint in the open and left the direct-only frame unchanged. Moving rails and people are omitted from this static light field.

## Previous build · 0.10.470

The [slow-motion comparison](../evidence/circuit/collection-470/impulse.mp4) shows the first cross-country takeoff and landing at one tenth speed. The panels share a camera, pose clock and input. The last short interval of flight now shares its change in velocity between the surrounding poses. The change spans about 83 ms around contact. It affects trunk and rider motion only. The fixed simulation continues to determine collision, landing time, score and shoe placement.

In the [two-route comparison](../evidence/circuit/collection-470/travel.json), the maximum change in vertical travel between consecutive 120 Hz steps fell from 42.1 to 8.0 mm at the withers on takeoff and from 47.5 to 5.0 mm at the croup on landing. These are pose measurements. The front shoulder stretches about 10 mm further relative to the trunk on departure. Peak glove travel is unchanged. All four shoe transforms matched across 2,940 samples. The interpolation check in `tests/field-load.ts` covers 70 takeoffs and 70 landings at eighth-tick intervals.

## Previous build · 0.10.469

The [side](../evidence/circuit/dapples-469/side.jpg) and [rear three-quarter](../evidence/circuit/dapples-469/rump.jpg) views show the old coat above the new one. Pale centres overlap in three dimensions. Darker hair breaks up the edges, with the strongest variation around the quarters. The marks stay attached as the skin stretches and fade as the horse gets smaller on screen.

Selecting Selene generates one 96 × 96 × 96 single-channel texture (864 KiB). The other horses use their previous shader without the two additional samples. The volume test checks gradients across all three wrap directions. The rendering test sees each side of the horse, goes through a fence effort and returns to the same frame.

## Previous build · 0.10.468

In the [blink](../evidence/circuit/lashes-468/blink.png) and [turn](../evidence/circuit/lashes-468/corners.png), the old lashes are above the new ones. The [renderer comparison](../evidence/circuit/lashes-468/engines.png) puts WebGL above WebGPU. A few isolated tips still break into dots on the closed lid. Compact uses the painted lid margin alone.

Five sections follow each shaft. Coverage falls from a dark core to transparent edges to keep fine hairs from blinking in and out between pixels. The root test follows both eyes on all three riders over 37 poses each. All 26,418 samples stay within a micrometre of the moving lid margin and the closed pose returns exactly on rewind.

## Previous build · 0.10.467

The [front view](../evidence/circuit/bridge-467/front.jpg) and [turned view](../evidence/circuit/bridge-467/turn.jpg) show the old contours above the new ones. Elena keeps her shallow dip, Marcus has the broader bridge and Marta has the most projection. Each nose retains a slight difference between left and right.

The test measures how far the surface normal turns in the horizontal plane from the centre to a point 2 mm to either side. Maximum turn on the full meshes drops from 46, 35 and 49 degrees to 24, 21 and 24 degrees. The compact meshes stay below 25 degrees. The existing expression, visor and tear line checks also pass.

## Previous build · 0.10.466

The [portrait study](../evidence/circuit/diffusion-466/light.jpg) shows build 465 on top and this build below. A 3.35 mm Gaussian samples the surface when the head is built. For each light, the renderer uses the average and directional variation of nearby normals to estimate how much light would return through the skin. More red light takes this path than blue. The glossy reflection, local shadow and pigment keep their original resolution.

Tests compare that broad component with surface integration at 15,015 combinations of position and light direction. Across the three heads and two mesh sizes, root mean square error falls from 0.074–0.100 for the point sample to 0.0062–0.0087 with the approximation. This is a test of the lighting calculation. The simulation still assumes a fixed scattering distance and carries the local profile with expressions.

## Previous build · 0.10.465

The [three riders](../evidence/circuit/complexion-465/cheeks.jpg) are shown from the front and at a turn under the same light. Elena has small clusters on each cheek, Marcus has fewer sun marks and Marta has a denser band over the bridge of her nose. The colour stays attached to the skin as the rider concentrates or breathes out.

Tests compare the two texture sizes in 2.5 mm squares across the nose and cheeks. The blue channel, where the marks are strongest, differs by 0.53 to 0.84 levels out of 255 in root mean square. The expression check now has a separate range of spot counts for each rider and detail level. The same checks for edge seams, eyebrow coverage and beard roots still apply.

The WebGPU Athens night ride also reproduced the original Cinematic Follow frame exactly after a camera cut with the new highlight filter.

## Previous build · 0.10.464

The [lamp bank](../evidence/circuit/glare-464/bank.jpg) and [infield view](../evidence/circuit/glare-464/infield.jpg) show the older floodlights above the new version. Warm or cool highlights retain their colour as they spread. The lens removes the scattered fraction from the source before redistributing it so a flat image stays flat.

Cinematic uses two quarter-width, quarter-height floating point buffers. Three filter passes process the existing scene colour, with no extra render of the arena. WebGL requires half-float render targets. Both renderers scored 71, 53, 34 and 25 in the red channel at increasing distances from the bright test patch on a background of 25. A dimmer patch left the background unchanged. Both recovered the identical image after resizing and tracked the patch when moved.

## Previous build · 0.10.463

The [red-orange planter](../evidence/circuit/geranium-463/flowers.jpg) shows the preceding build above this one. [Three other colours](../evidence/circuit/geranium-463/varieties.jpg) share the same cutout sheet, with variation in size, angle, vein pattern and leaf colour. Each blossom grows on a short stem from its cluster, and the outer leaves curl over the terracotta rim.

A white corner of the texture keeps the clay, jump wings and support hardware opaque. Pot and post share one draw after batching. Each planter uses 3,018 triangles at full detail or 726 in Performance. The plant tests check the sheet boundaries, normals and paint after merging. The separate fence tests check contact shadows at both detail settings.

The longer foreleg check for build 459 also finished across 216 Challenge efforts. All ten rounds scored zero. The rigid shoe positions matched simulation and the minimum elbow-to-fetlock separation in the measured part of flight was 241 mm.

## Previous build · 0.10.462

The [Athens green wing](../evidence/circuit/laurel-462/carving.jpg) shows build 461 on top and build 462 below. At 152 fence positions the branches are now tapered leaves, with broad curved faces meeting a darker cut edge. A capped frame supports the stem. Full detail adds a contrasting midrib and domed fasteners. The compact shape keeps the roll of the surface without the small hardware.

The shape check covers 552 leaves across the course heights, both sides and both detail settings. Every tip stays at least 22 mm below the crosspiece. The leaf edges remain outside the scored opening.

## Previous build · 0.10.461

The [red](../evidence/circuit/pickets-461/brick.jpg) and [teal](../evidence/circuit/pickets-461/teal.jpg) wings show the previous design on top and the new design below. Five upright planks follow a common curve across 11 mm seams. The outer post sits on its foot. Crosspieces touch the front and back faces of the planks and reach both uprights. The full version adds two narrow brass lines around each row of fasteners.

These wing styles occur at 324 fence positions. The shape test checks both sides of the jump and both detail levels at each width and height, with 148 panels in all. Even at the shortest fences the slats stay below the cap. Each wing still batches with the fixed obstacle and the moving rails have their own transforms.

## Previous build · 0.10.460

The first Athens combination [on approach](../evidence/circuit/ground-line-460/approach.jpg) and [at hoof height](../evidence/circuit/ground-line-460/planks.jpg), plus the [green combination](../evidence/circuit/ground-line-460/green.jpg), show build 459 above this build. Both eight-plank panels sit squarely on their own sills. The 12 mm gaps run through the full thickness. The ground line stays at least 20 mm in front of the lowest fixed pole and the top poles still drop independently.

These panels occur at 302 positions across 3.85, 4 and 4.3 metre openings. The compact version keeps the same profile, stripe and spacing and omits the bolt heads. The pieces share each fence’s existing draw and receive the contact shadows on the course surface.

## Previous build · 0.10.459

[Standing and takeoff](../evidence/circuit/carpus-459/radius.jpg) and [a view behind the elbow](../evidence/circuit/carpus-459/clearance.jpg) show build 458 above this build. At rest Thalia’s front cannon is 11 mm shallower through the midpoint and the forearm is 26–31 mm slimmer through the flexors. During flight the shoulder moves forward by up to 23 mm and the back of the forearm compresses against the folded leg. The closest elbow to fetlock spacing between 18% and 72% of flight on the recorded build 412 Challenge joint inputs across all ten venues was 241 mm.

A smooth transfer of skinning weights between the knee and the two adjoining shafts limits local stretching. In 1,670 replay poses across five rides, 4,448 of 2,798,085 measured knee triangles fell outside 50–150% of rest area, down from 13,411 in the build 412 reference. All 6,680 shoe transforms matched. The separate contact test counts edges through distant triangles of the lower foreleg at eight poses above the first Athens Challenge spread. Crossings fell from 657 to 67 on Performance, 1,334 to zero on Balanced and 2,626 to zero on Cinematic. The elbow still touches and sometimes penetrates the breast higher up.

## Previous build · 0.10.458

[Close view of two jump phases](../evidence/circuit/elbow-458/fold.jpg) compares 457 above this build. The fitted correction transfers the surface and normals on each side of the chest as its own elbow closes. On eight poses of the first Athens spread, counts of non-adjacent edges crossing the skin in the forearm and chest region fell from 2,143 to 605 in Performance, 4,446 to 673 in Balanced and 9,235 to 1,445 in Cinematic. The comparison holds the ride, lead and all other corrections fixed. Each count represents intersecting edges on one mesh across those poses. A tight crease is still visible in full flexion. The test also checks the rear fold separately.

## Previous build · 0.10.457

[Standing views](../evidence/circuit/sternum-457/standing.jpg) and [the first spread](../evidence/circuit/sternum-457/flight.jpg) compare build 456 above build 457. The depth difference between horizontal sections at 1.00 and 1.21 metres increased from 36–57 to 107–124 mm across six mounts and three detail levels. The rest shape uses the original skeleton, skin weights and girth placement. The unchanged shoulder test exercises both directions of blade and elbow movement. The elbow region can still pinch and the forearm can intersect the chest in a very tight fold.

## Previous build · 0.10.456

At full detail each front and rear helmet strap carries a 40 mm repeating woven pattern with sixteen stitches per edge. The four pieces share a draw and a second draw covers both stepped fasteners. Compact keeps the smooth straps and lighter hardware. [Three riders in profile](../evidence/circuit/retention-456/harness.jpg) shows 0.10.455 above this build. The fit tests cover all three head shapes, non-degenerate texture coordinates, normal length, disposal, hardware bounds and ear clearance. Stitching is surface relief and the fasteners remain rigid.

## Previous build · 0.10.455

Each rider has a different ear width, tilt, lobe and cartilage profile. The helix now turns over a recessed channel. The antihelix branches, and a small ridge above the canal separates the upper and lower depressions. Several rings replace the flat rear of the ear. The warm transmission continues through the shared complexion material.

Both straps meet at a lower, more forward junction. All 20,712 strap triangles across six head and detail combinations clear the ears in profile. The narrowest separation is above 1.2 mm in front and 2.6 mm behind. Tests also check closed ear surfaces, opposing face orientation and 3,942 points under the jaw at rest, in focus and on exhale. The straps retain the existing simple finish and smooth fastener.

## Previous build · 0.10.454

Both hands share a pair of generated maps, with separate charts for the back and for the half-circumference between each finger seam. The knuckle chart stays fixed to the same skin during the dressage release. Full gloves use 20 sides around each digit and extra sections through the bent joints. The lighter setting keeps its original eight-sided profiles.

Tests cover 9,000 mapped faces per full glove across brown and ivory leather, both hands and both grip states. The existing articulation checks found no inverted faces in 1,005,920 triangle samples across both detail settings. The glove does not simulate cloth friction against the reins. The fingers still follow their three articulated segments.

## Previous build · 0.10.453

Full scenery adds a fine surface layer to both lines of the cross-country route. The repeating sheet uses 5,600 irregular aggregates in a bed of finer dust. Normals come from the local slopes, with a separate estimate of sky visibility over two distances. Both maps wrap at their edges and filter away in the distance. They share the existing worn-trail draw. Reduced scenery retains the lighter surface.

The material test checks deterministic output, all 262,144 normals, edge gradients against the interior, and release of both textures. The riding camera test explicitly selects the requested scenery level, inspects a recent and a five-second-old mark and revisits the first view. Texture shading leaves the footing and replay states unchanged.

## Previous build · 0.10.452

The two pairs of shoes leave distinct prints on Attica soil. The worn strip and nearby slopes use the same terrain derivatives for contact, and normals from the arena shoe profile move the highlight around the lip as the horse turns. Speed and landing change the mark. Two 400-instance pools retain the most recent fore and hind impressions. Water contacts bypass both pools. These are shaded surfaces on the trail and leave the physical terrain unchanged.

Run now records cross-country contacts in memory for reconstruction, alongside the existing arena contacts. No ride format or physics revision change. The archived full-course ride made 4,121 contacts with 16 in water. All 14 checks after reverse seeking recovered the precise matrices and tints including after both pools wrapped. At the sampled corners the old level plane deviated from the intended offset by up to 16.53 mm, the slope-aligned plane by less than 0.048 mm.

## Previous build · 0.10.451

A rounded shoulder and flattened top replace pointed stones on both wings. The slip of limestone in the cypress texture includes a veined layer and pits. It shares a material with the timber, with a coarser generated pattern on Performance. The number plate and its lettering rise together where the numbered wing is uphill. This recovers the space for flowers on the higher alternative to 5.

The full course uses 1,444 edging stones or 760 on Performance. Tests verify that all 17,556 lower rim samples are buried across the two settings and that each top rises above ground. They also verify at least 17 cm vertical space below the plates for stones, 28 mm for the flower geometry and 69 mm between petal vertices and the analytical ground. The separate chips below open ditches still use their old sparse geometry.

## Previous build · 0.10.450

All 38 fixed fences, including alternative lines, use paired drifts of annuals. They share the existing cut flower and normal maps. Below a number plate the heads sit lower, and stems bend with the wind sampled by the adjacent flags. The smaller setting uses 19 plants per side, the full setting 36.

The planted mesh stays at least 80 mm outside the obstacle width under full sway and more than 13 mm below the numbers across 76 beds at both settings. Tests cover UV boundaries, triangle area, root anchoring and time reversal. The old pointed stones are still visible around the base of the beds. The WebGPU bank camera test also confirms the rider and horse throw a forward shadow on approach to fence 10. After visiting the brush, the replay returns to the same side view exactly.

## Previous build · 0.10.449

Every brush obstacle uses a timber core, tapered brown twigs and overlapping cuttings. Upper layers fan forward and back to close the rows when looking down from the saddle. The tips stay within the original 11 cm rise across the spread. The bake includes leaf transmission and sky exposure for four new sprays, sharing one 67,934-byte texture. Both detail settings use the same atlas. A coarser procedural outline covers a failed image load.

The mesh checks in tests/brush.ts cover 12,896 triangles and 6,832 vertical ray probes. The deepest first geometry hit is 14.6 cm below the judged surface. These rays test the supporting geometry without considering transparent pixels. The original timber and ditch tests retain 486 profile comparisons per detail level and 300 terrain probes. The leaves are fixed to the timber and do not yet deflect under a grazing shoe.

## Previous build · 0.10.448

The same moisture field now colours the streamed landscape and individual grass tufts on the course. The water entries at 11 and 26 carry extra green into the pasture. The field uses the surveyed ground height with variations at four scales in world space. The trail and its wet approach strips retain their existing wear.

On the shared boundaries between terrain tiles, heights and RGB values interpolate together. Across the two detail levels, tests/pasture.ts visits 17 positions and checks 327,888 channel samples, including 412 edges between different resolutions. The largest discrepancy is below 0.00000006. Returning to the start restores its original field colours. The moisture pattern is fixed through the ride and does not model changing weather.

## Previous build · 0.10.447

[The approaches to fences 10 and 21](../evidence/circuit/woodland-447/approach.jpg) show the earlier field above the new view. Sixteen orthographic renders of the Attica trees fill the open stretch beyond the nearby groves. The same world positions appear in individual schools, linked practice and the full course. Two shared draws carry the distant silhouettes and their shadows. Each shadow follows nine samples of the underlying slope. Near foliage retains its moving branches.

Run `node tools/bake-canopy.mjs` with the dev server running to render the sheet. `npx --no-install tsx tests/tree-line.ts` checks the same 35 viewpoints at both detail levels, including exact return to the start. The nearest added crown clears the 12,054 route samples by 51.8 m. The detail range reaches 348 m at full quality and 302 m in Performance. Distant crowns use flat views and have no independent branch motion.

## Previous build · 0.10.446

[Close views of the timber fence](../evidence/circuit/cypress-446/sawn.jpg) show the old faces above the revised logs. The longer cuts have continuous fibres around knots, occasional splits and a darker contact line between timbers. The end sections have separate growth rings and radial cracks. The log surface follows the ellipse at each shared edge. The top and sawn ends retain hard normals. Hardware, flags and planting use a neutral swatch. Compact devices and missing downloads use the smaller procedural fallback.

Run `tools/bake-cypress.sh` with g++ and libwebp to rebuild the sheet. `npx --no-install tsx tests/cypress.ts` checks every triangle for cut boundaries and 4,048 shared edges for normal continuity. `npx --no-install tsx tests/woodwork.ts` checks all 38 direct and alternative assemblies in both tiers. That includes 486 judged edge measurements per tier, 300 terrain rays and flag motion on rewind. The brush bundles and low stone shapes remain stylised.

## Previous build · 0.10.445

The WebGPU pass used to upload the new grove transforms before it refreshed the colour stream. At the second water entry that left 11,091 pixels on the distant trees with the previous grove’s tint for one frame at 864 × 486. Tree and spectator colour buffers now use dynamic uploads from their first draw.

Run `GPU=1 node tests/ford-image.mjs` with the dev server running for the full crossing sequence. The first shot at 11 now matches exactly after two views at 26. The test saves the return image even when the comparison fails. Run `npx --no-install tsx tests/banks.ts` for 245 positions at each detail level with head counts, body motion, tints and spectator contact checked.

## Previous build · 0.10.444

[The two crossings with the reflection pass disabled and enabled](../evidence/circuit/crossings-444/shallows.jpg) use the same ride, light and camera. Each ford fits a reflection plane to its own rolling terrain. The live pass projects the mount, tack, flags, brush or timber and shoreline through the surface. Ripples perturb the image while the fixed tree panorama supplies the distant horizon. The image fades from 32 to 52 m. It approximates one bounce off a locally planar surface, with a separate 512-pixel square target per ford.

Run `npx --no-install tsx tests/ford-plane.ts` and `npx --no-install tsx tests/water-projection.ts` for 12,100 sloping and 9,600 level reflection rays across both clip conventions. Fitting the two surfaces reduced RMS height residuals from 343 to 12 mm and 155 to 10 mm respectively. With the dev server running, `node tests/ford-image.mjs` compares both sides of the pass and checks the return frame after a seek between fences 11 and 26. Use `GPU=1` to exercise WebGPU.

## Previous build · 0.10.443

[The old and new palm silhouettes](../evidence/circuit/fronds-443/crowns.jpg) use the same sun, lens and wind tick for the open bed and the timber tub. Each moving spray follows one section of the centre rib. Three blades separate along its length, with individual veins, edges and reach. A fixed bed now uses 8,111 triangles at full detail or 3,814 in Performance. The tubs use fewer.

Run `npx --no-install tsx tests/planting.ts` for wind travel, the 1.22 m reserved radius, spray attachment and trackside visibility. The full palm has 272 sprays and the compact one has 120. The annuals tests cover the three cuts across each spray, texture decode and fallback. At long range the thin blades soften together, and individual stems share a wind phase within each bed.

## Previous build · 0.10.442

[The Athens border at two distances](../evidence/circuit/annuals-442/beds.jpg) shows the old geometric stars above the new blooms. Twelve heads share one colour sheet and a matching relief map. Petal length, veins, pollen and folds come from a fixed seed, with separate drifts of colour across the bed. Performance mode keeps the cutout and skips the normal map. At long range the renderer uses the same head centres and shade with fewer triangles.

Rebuild the two WebPs with ImageMagick and `npx --no-install tsx tools/annuals.ts`. Run `npx --no-install tsx tests/annuals.ts` for unit normals, cutout edges and material lifetime. With the dev server running, `node tests/annuals.mjs` verifies the delivered colour and normal pixels against the generator, then supplies a corrupt file to check exact regeneration. The planting, bed-detail and fence-contact tests cover the placement of 364 beds per detail setting, camera changes, wind and shadows. The flower heads remain fixed while the palms move.

## Previous build · 0.10.441

[The Athens wave before and after](../evidence/circuit/aegean-441/wing.jpg) shows the new continuous frame and layered foam. The inlay is visible on approach and from the landing side. Each wing is merged with the fixed parts of the jump. The original scoring widths, cups and rail release remain in place.

Run `npx --no-install tsx tests/aegean.ts` to check the frame, open curl and foam depth on both faces in both detail settings. Across 23 rail configurations the painted frame and feet stay at least 16 mm beyond the end of the moving pole. With Vite running, `node tests/wing-rails.mjs` also checks 102 independent drops and reverse seeks across 70 assemblies.

## Previous build · 0.10.440

[The reins on approach and over a fence](../evidence/circuit/bight-440/crest.jpg) show the old hand contact above the new loop. A moving surface follows the withers, saddle and mane, including the height of the button plaits. The loop starts as a hanging curve. Where the neck rises into it, a tension correction lifts the leather clear. The entire calculation uses the current pose, including during a reverse seek. The free length can vary as the rider feeds the reins. There is no force feedback into the bit. Dressage still has its separate double bridle and salute transfer.

Run `npx --no-install tsx tests/bight.ts` to check motion, surface clearance and exact repeat frames. Use `FIELD=1` for cross-country and `FULL=1` for the detailed mesh. With Vite running, `BIGHT=1 node tests/saddlery.mjs` records seven views under fixed lighting and returns to the first.

## Previous build · 0.10.439

[Close views of the buckles and the boot in flight](../evidence/circuit/billets-439/buckles.jpg) show the previous plate above the new fittings. Two pairs of buckles share one draw for the brass and one for the leather. The straps pass through leather keepers above a padded guard. Each full-detail strap has five punched holes. Performance uses solid strips. The straps follow breathing without simulating changes of buckle tension.

Run `npx --no-install tsx tests/billets.ts` for closed edges, open holes, mirrored roller and backing positions, and displacement at the two extremes of breathing. The existing girth test checks the fit over three horse meshes. The saddle studio adds a close view of the fastenings and a second view with the rider's boot in flight.

## Previous build · 0.10.438

The new seat follows eighteen cross sections from cantle to pommel. One closed mesh replaces the three overlapping cushions. The forward flaps rise smoothly over the knee pads. A periodic calfskin normal map covers the seat and both flaps, with 264 stitches around the upper edge. Performance retains the shape and binding with fewer sections and no grain texture.

[Seat and knee rolls](../evidence/circuit/saddler-438/seat.jpg) and [mounted on approach and in flight](../evidence/circuit/saddler-438/support.jpg) show the previous build above the new one. The saddle stays rigid and the girth buckle still has a square backing.

Run `npx --no-install tsx tests/saddler.ts` to check the closed shell, left and right bearing heights, grain and disposal. With Vite running, `node tests/saddlery.mjs` records six views and checks that the approach frame survives a seek. Repeat with `GPU=1` or `LOW=1`.

## Previous build · 0.10.437

The new left and right corrective shapes follow the angle of the thigh, lower leg and stifle relative to the trunk. They taper away as the leg reaches and folds. The shape eases off at speed and progressively hands over to the jump fold on takeoff. Across five Athens efforts its influence changed by at most 14.9 percentage points per simulation tick, and seeking to three earlier poses reproduced both weights exactly. The body, short hairs and normals share the field, with a softer highlight on the outside of the thigh. The dock, hocks, hoof targets and physics remain fixed. The crease is still visible when the joint closes.

In the neutral stance the largest horizontal step in the posterior profile at 25 mm vertical intervals fell from 50–66 mm to 13–19 mm across six mounts, both hind legs and three levels of detail. The regression test intersects the actual mesh edges and checks the surface directions through the correction. The [Thalia](../evidence/circuit/stride-437/thalia.jpg) and [Selene](../evidence/circuit/stride-437/selene.jpg) studies show the earlier shape on the left and the new one on the right under the same studio lights.

## Previous build · 0.10.436

The highest-resolution inner corner on one eye opened to 3.939 mm after the globe was rounded. A small change to the falloff around the tear duct restores the intended taper while keeping the globe, iris and central aperture intact. The existing waterline test checks both eyes for all three riders at both detail levels and follows the closure over 30 ticks. It passes without a threshold change.

## Previous build · 0.10.435

The Geneva Cinematic pass builds a 2.11 MiB field of illuminated and total density from the same panels as the visible ceiling. Each source contributes in proportion to its area and luminance, with a fourth-power cosine beam and a soft edge. A finite source area limits brightness directly beneath a panel. The overhead direction is an approximation shared across the ceiling and the field omits moving shadows.

The regression fixture compares 12,707 cells against the full grid of 525 lights, including the three closest layers beneath each source and the narrower gap at the end walls. The largest difference was under half a step on an eight-bit scale. See [the ceiling](../evidence/circuit/bridges-435/overhead.jpg) and [the approach](../evidence/circuit/bridges-435/approach.jpg), before above and after below.

## Previous build · 0.10.434

Each of the four outdoor banks has its own channel in a 4.22 MiB volume. Their positions and aiming directions follow the 21 m masts and tilted frames. The beam softens at its edge and falls away below the visor. Square-root encoding keeps the faint light at the opposite rail. The camera integrates the energy and mean distance along each beam before evaluating forward scattering at that distance. Opaque surfaces stop the view ray. Each bank is treated as one source and the light field omits shadows from obstacles.

See the warmer [west bank](../evidence/circuit/floodlight-434/warm.jpg) and cooler views in [Doha](../evidence/circuit/floodlight-434/doha.jpg) and [Athens](../evidence/circuit/floodlight-434/athens.jpg), with the previous appearance above the new one. The camera chart checks the two tints, unobstructed central view, close neutral panel and restoration after turning. Tests also compare all four channels to the fixture angles and distance falloff at two sets of mast positions.

## Previous build · 0.10.433

Cinematic on WebGL 2 and WebGPU integrates single scattering in the eight daytime jumping arenas and the dressage court. A 160 × 36 × 192 m field stores lit and total density separately. Four shadow queries per cell soften narrow structures. Rays through porous tree crowns attenuate light according to the length of the path inside the foliage. The field takes 2.11 MiB before driver padding. It is generated at load and released with the arena.

Twenty-four jittered samples per pixel stop at the first opaque surface or 144 m. The sun scatters most strongly when looking towards it. The pattern is fixed across seeks. The field uses static casters and a smooth vertical density profile. Riders and moving poles occlude the view but do not cast individual shafts. Night lighting still uses its existing fog.

Compare the same views with scattering off above and on below in [Rome](../evidence/circuit/airlight-433/rome.jpg), [Paris](../evidence/circuit/airlight-433/paris.jpg) and [Monaco](../evidence/circuit/airlight-433/monaco.jpg). The CPU fixture checks projected cover and crown transmission. The browser chart compares lit, shaded, near, far, forward and reverse views on both renderers.

## Previous build · 0.10.432

### A blink in profile

In a side view the iris used to sit behind the lower lid, with the white of the eye ending in a sharp corner. A convex section now supports the central cornea. Both lids roll across it, with a small pink fold near the tear duct and a separate crease above each rider’s lashes. Short lashes fill the roots between the longer ones.

* [Before and after](../evidence/circuit/orbit-432/eyes.jpg) shows three angles under fixed light. [Elena’s blink](../evidence/circuit/orbit-432/blink.mp4) plays at one sixth speed. The studio renders every simulation tick and revisits the first and closed poses.
* `tests/visor.ts` checks 240 vertical sections across three riders, two resolutions, two eyes and four poses. The surface projects ahead of the chord between the lids in each one. Gaze still moves the iris and refracted pupil separately from the mesh.
* `BLINK=1 RIDERS=0 node tests/portrait-studio.mjs` captures all 42 frames. Individual lashes can still disappear at distance. Compact portraits keep the dark lash line without individual strands.

## Previous build · 0.10.431

### Bridge, nostrils and the landing breath

The nose tip now rolls under into a narrower septum. Two rounded cartilages keep the silhouette smooth as the key light travels across the face. The nostrils lift with the cheek on approach and open farther to the side as the rider breathes out.

* [Front](../evidence/circuit/bridge-431/bridge.jpg) and [side](../evidence/circuit/bridge-431/profile.jpg) views of all three riders. The upper row shows the previous build.
* `tests/expression.ts` checks the variation in surface normals across the midline. It follows both wings of each nose through contact and exhalation and checks all 43,104 detailed or 12,024 compact triangles for inversion at four points in the motion.
* Both expressions still follow the recorded ride clock. These shapes approximate a breath through the upper lip and nose. They do not simulate airflow.

## Previous build · 0.10.430

### Monaco’s waterfront

The stands look out on 24 houses set back from the moorings. Ten shuttered villas have hipped tile roofs, rolled ridges and projecting iron balconies. Six apartment houses have open verandas and eight taller ones have rounded terraces. Planters and striped shades vary from floor to floor. The roof gardens sit behind louvred pergolas.

* [Across the harbour](../evidence/circuit/riviera-430/waterfront.jpg) and [above the scoreboard](../evidence/circuit/riviera-430/scoreboard.jpg) compare the same points on the riding surface before and after.
* The outer houses reach beyond the old 103 m limit for indirect light. Monaco now uses a 304 m grid with room for the same 22 m rays at every roof. Moving the covered and exposed samples in `tests/gallery-bounce.ts` to four corners preserves the first bounce at both detail settings.
* `tests/riviera.ts` checks 754 window sightlines and clearance from the harbour and 252 trees. All 1,194 window openings use the gallery glass. The 6,138 test rays produced 2,491 hits, with no truncation or disagreement in 55 exhaustive checks. The reflection tree occupies 3,760 KiB.
* The windows show an interior texture behind the reflections. The buildings are scenery and have no accessible rooms.

## Previous build · 0.10.429

### Hind reach over the second rail

A strong takeoff over a spread opens the hind legs behind the pelvis as the withers crest the fence. The toes rise later and stay high as the forelegs reach down. On verticals the action is smaller. Low fences, water and a weak push receive little or none of it. The simulation tests the actual shoe positions against the rails.

* [Athens Challenge in half speed](../evidence/circuit/spread-429/spread.mp4) compares the second jump with identical input on 0.10.426 and this build. The rider and horse are isolated under fixed studio lighting. [Two in-game views](../evidence/circuit/spread-429/oxer.jpg) show the same effort on WebGPU.
* Over 648 guided efforts the largest additional reach was 15.2 cm on a vertical and 26.9 cm on a spread. Light contacts fell from 18 to 13. Each remaining contact matched the previous foot, rail and tick. The results apply to these inputs and mounts.
* Two mirrored pose shapes ease the stretch along the flank. Each follows its own femur, including the short hairs. Normals use the derivative of the displacement. A hard crease remains behind the stifle on a deep fold. The geometry checks count both compressed edges and crossings between non-adjacent triangles.
* New rides use physics revision 21. Six archived inputs still match all 96 state digests from revisions 5 through 20. Existing recordings retain the original hoof paths.

## Previous build · 0.10.428

### Planting at Al Shaqab

Sixteen date palms stand between the banks of seats. Their roots follow the highest actual ground triangle, including the intersection of the two north banks. Each crown has two ranks of narrow blades per frond. The stems taper under the new spears and the lowest fronds hang below the crown. The leaves move on the same replay clock as the course planting.

* [At the finish](../evidence/circuit/dates-428/finish.jpg) and [beside the south tents](../evidence/circuit/dates-428/south.jpg), before and after.
* `tests/dates.ts` checks the trunks above and below the soil with 128 rays per detail setting and compares the wind state after a seek. Compact planting uses 20,048 triangles across all four corners, full planting 75,616.
* A soft footprint on the soil projects each crown away from the nearest tower. It follows the layout at load time. Individual leaves do not cast moving shadows.

## Previous build · 0.10.427

### The viewing gallery at blue hour

The long galleries meet through six curved bays at each corner. Eight-pointed stars interlock across the open screens, with a warm wash from the sill. The screen texture uses filtered coverage to retain the slender metal strips in wide views. The glass behind each pointed arch retains the stadium reflections. The surrounding trees now grow beyond the wall.

* [Long stand](../evidence/circuit/majlis-427/arches.jpg), [illuminated turn](../evidence/circuit/majlis-427/lamps.jpg) and [entrance](../evidence/circuit/majlis-427/entrance.jpg) compared with 426.
* `tests/majlis.ts` checks 94 arches, 2,820 rays and 228 planting positions. The 11 entrance layouts remain clear on both detail settings. Returning to the same camera reproduced the first view on WebGL and compact WebGPU.
* The metalwork uses a flat cutout with a separate backing. Its fine strips are too narrow for the ray-traced reflection mesh. The larger faces and cove lights remain visible to reflection rays.

## Previous build · 0.10.426

### A continuous canopy for Doha

The old luminous strips floated across the sky on the short sides. The new diffusers follow both edges of the fabric through each of 70 straight and 24 fan-shaped bays. The pearl fabric lifts toward the four lighting towers. The underside has a baked falloff from the two warm coves, and the large faces are present in the reflection tree.

* [Short stand](../evidence/circuit/pearl-426/eaves.jpg) and [turn above the lamps](../evidence/circuit/pearl-426/return.jpg), previous build above.
* `tests/pearl.ts` probes the upper and lower surfaces in 3,384 places per detail setting, checks the corner seams and intersects the final triangles with the four lamp housings enlarged by 25 cm.
* `tests/mirror-paths.mjs` tested 905 rays in Doha. The longest path used 261 of 512 steps. The tree occupies 2,192 KiB. The fabric is static and the cove illumination does not cast moving shadows.

## Previous build · 0.10.425

### Room for the hock

At a deep tuck the cannon turns outward around the line from stifle to fetlock. The turn depends on how close the hock is to the hip, with a separate fade near takeoff and landing. It leaves the hoof path, rail tests and simulation unchanged.

* Across 216 Challenge jumps we measured 32,274 hind-leg positions from 26% to 94% of flight. Positions with less than 33 cm between hock and hip fell from 195 to 61. The closest approach rose from 28.5 to 30.9 cm. Peak frame-to-frame motion remained 56.1 mm at 120 Hz.
* `tests/hock-room.ts` checks 23,232 paired poses with the endpoints held still. Both legs turn by the same amount on opposite sides, the stifle stays fixed and neither bone stretches. The existing skin checks cover 132 schooling and 198 Challenge frames per detail level.
* The [rear view](../evidence/circuit/hock-425/clearance.jpg) compares the same two moments in schooling, previous build above. A crease remains in the hamstring at maximum compression.

## Previous build · 0.10.424

The angle of the femur and tibia drives a separate skin correction for each leg. A smooth field of 105 samples per side carries the coat, skin and guard hairs together. The shape fades in after push-off and out before landing, leaving all joint matrices, shoes and collision trajectories intact.

Across eight poses of the first Athens Challenge jump, the new edge test counted 1,405 crossings before and 0 after on Performance, 3,021 and 29 on Balanced, and 6,166 and 56 on Cinematic. The test excludes immediately adjacent patches and counts only the back of the thigh. Existing limits for compression, stretching and extremely short edges passed across 132 schooling poses and 198 Challenge poses at each resolution.

The [side comparison](../evidence/circuit/tuck-424/hamstrings.jpg) shows takeoff and the crest. A ridge remains beside the tendon. Tighter tucks on the descent can still press the hock into the thigh.

## Previous build · 0.10.423

Each back wall carries a results monitor or a route board. A single dynamic texture serves both the arena scoreboard and the smaller timing screens, including changes to penalties and rider names. The diagram comes from the actual course points, obstacle orientations, length and numbered combinations. The installation adds two draws and no extra camera.

The [Geneva comparison](../evidence/circuit/feeds-423/monitors.jpg) shows the two screen types. Across the Paris and Geneva layouts at both detail settings, `node tests/ringside-screens.mjs` checks all 588 display positions, verifies that the feed shares the timing texture and samples 672 gate marks.

## Previous build · 0.10.422

The two ground-floor wings follow the position of the south opening on each course. Behind the brass transoms in Paris and the timber screens in Geneva, spectators face the arena at writing ledges. Pendant lamps and recessed strips replace the old upper canopy over the gate. The glass admits the view into the rooms. In Cinematic, its reflectivity rises at a grazing angle using the same static reflection tree as the upper windows.

Across 22 layouts and two detail settings the closest solid lies 3.87 m from the centre of the gate. A total of 2,868 rays passed through unobstructed windows at eye height. The pane test in `tests/mirrors.mjs` verifies both the reflection of three targets behind the camera and the transmission of a neutral panel behind the glass on WebGL and WebGPU. Reflection brightness differs slightly between the two colour pipelines.

See [Paris](../evidence/circuit/salons-422/paris.jpg) and [Geneva](../evidence/circuit/salons-422/geneva.jpg) from the arena.

## Previous build · 0.10.421

Each observer has a conservative box that covers raised binoculars, changes of stance and head turns. Each Swiss standard has its own bounds for the full motion of the cloth. The renderer narrows the two index buffers only when a guest or banner enters or leaves the camera view. It restores the originals between cameras.

In a standalone Geneva test at full detail, these two batches fell from 157,676 triangles to 17,838–27,812. At compact detail, the same cuts took 49,664 triangles down to 5,496–8,708. WebGL and WebGPU each reproduced the uncropped images at all tested angles, including a return to the original view. These figures measure the two batches alone. The gain for a complete ride depends on the camera, venue and graphics hardware.

Run `node tests/box-frame.mjs` with `GPU=1` for WebGPU or without it for WebGL.

## Previous build · 0.10.420

Two enclosed floors of broad windows look out over an open viewing gallery. The suite partitions end in angled wood fins. Warm recessed strips under the three ceilings contrast with the cooler arena lights. Four splayed corners carry curved speaker arrays, with the lower cabinets aimed down at the nearby seats. The speakers are visual only.

Across the 62 bays, 124 visitors can lean or turn toward the rider. Geometry checks cover their footing, clearance and spacing, all 186 recessed lights and both detail settings. The specular tree occupies 2,496 KiB. All 1,945 sampled rays through the glass completed within 209 steps at most. Individual rooms behind the glazing still use flat interior textures.

Compare the [long side](../evidence/circuit/loges-420/terrace.jpg) and [corner](../evidence/circuit/loges-420/corner.jpg).

## Previous build · 0.10.419

Forty-four Swiss banners hang on twin cantilevers attached to the gallery. Each strip of cloth keeps its cut length as the folds deepen and narrow the silhouette. The reinforced red hem, stitched white cross and darker top seam follow the weave. Air movement follows the replay clock in 24 steps per second.

The two detail levels use a shared draw per hall and update their normals from neighbouring threads. In 72 poses at each resolution the largest spacing error was 0.44 mm and the top edge stayed within three micrometres of the pole attachments. The moving folds are absent from the static gallery reflection tree.

See the [comparison](../evidence/circuit/standards-419/cloth.jpg) above the scoreboard.

## Previous build · 0.10.418

The [number two wing](../evidence/circuit/bridges-418/wing.jpg) shows the previous lighting above and the new lighting below. Look below the red planks and next to the sign. Each bank has one coverage mask. A pixel can lose that bank’s contribution once, even if several objects line up along the same ray. The result is filtered and stored in the sand colour when the course loads. Movable poles keep using the live directional shadow so a rail cannot leave its silhouette behind.

The test compares the projected coverage with 53,264 ray intersections. The worst error was less than half a step on the 8-bit mask. Duplicating all the fixed objects and hiding the movable poles left the mask unchanged.

The projection pass reuses transformed obstacle vertices and skips triangles that fit between sampled rows. Six alternating trials on the 24-gate Challenge course in the cloud browser reduced median preparation time from 337 to 254 ms at full detail and from 132 to 98 ms on compact. The original and optimised masks matched at both detail settings. These measurements cover this preparation step only.

## Previous build · 0.10.417

Compare the [jump](../evidence/circuit/ceiling-417/across.jpg) and [landing](../evidence/circuit/ceiling-417/landing.jpg) with 416 above and 417 below. The main light and the two side lights point towards three actual modules from the middle of the ring. The reflection probe samples the radiance of all 525 panels, integrating each direction over a four by four footprint. The probe remains fixed at the centre.

Up to eight nearby ceiling banks now contribute to the moving shadow. The simulation pose drives simplified volumes for the rider, body, neck, limbs, face, ears and tail. Their projected silhouettes are weighted by distance to each bank before filtering. The live directional shadow still resolves the detailed outline of the pair and falling poles.

The transition test checked 28,867 positions and 1,137,970 projections, including the collecting gate. In a separate test isolating the new shadow, between 7,486 and 23,323 pixels darkened in the three 720 by 406 frames. The first shadow mask repeated exactly after a reverse seek.

## Previous build · 0.10.416

Compare the [bridges](../evidence/circuit/palexpo-416/bridges.jpg), [LED optics](../evidence/circuit/palexpo-416/reflectors.jpg) and [long view](../evidence/circuit/palexpo-416/hall.jpg) with the earlier build above each new view. There are 105 suspended banks of five modules. Each uses a shared 12 by 6 reflector texture, with a separate halo and slight variation in the white point. The 525 panel faces also supply the luminous triangles in the window reflections. Individual LED optics are a surface treatment. The main light direction is still shared with the outdoor floodlights.

The outer rows are one metre closer to the centre to clear the end walls. The closest ventilation duct is 4.71 m away from the nearest frame. The test casts 1,800 rays through the centre bank per detail level. The full window study traced 1,555 rays, with the longest using 237 traversal steps.

## Previous build · 0.10.415

The [members’ terrace](../evidence/circuit/kurhaus-415/suites.jpg), [clock above the scoreboard](../evidence/circuit/kurhaus-415/timing.jpg) and [officials’ side](../evidence/circuit/kurhaus-415/return.jpg) show build 414 above and 415 below. The four elevations now have 52 suites with timber screens, planted railings and 115 guests. Two timing rooms rise above the short sides, with hipped roofs, dormers and folded metal seams. The clock indicates a fixed time of day. The digital scoreboard still carries the round time.

At both detail settings, the geometry check cast rays above and beneath each standing guest. The closest pair stand 869 mm apart and the lowest overhead beam is 3.41 m above the deck. Another 850 rays checked the slate roof, and all 11 approaches stayed clear on both settings. The full-detail window study tested 1,845 reflection rays with a maximum traversal of 253 steps out of 512.

## Previous build · 0.10.414

The [trusses](../evidence/circuit/shade-414/trusses.jpg), [lamp bank](../evidence/circuit/shade-414/lamps.jpg) and [corner](../evidence/circuit/shade-414/corner.jpg) show build 413 above and 414 below. A shared sunlight projection follows world positions on the grass, horse, rider and fences. It continues past the boundary onto the paving and advertising panels. The steel is opaque and each fabric panel blocks 72% of direct coverage before filtering. The lamp bank retains a separate analytic shadow. The photographers sample the shade at their stations, and spectators use a simpler lookup based on the curved edge of the roof.

The test traces 55,296 rays including the margins beyond the playing surface. Of these, 8,257 meet steel, 18,541 pass through fabric only and 28,498 see open sky. The projected light agrees with the filtered geometric intersections to within one millionth. The Paris glass-roof study still passes all 75,264 checks with the shared filtering code.

Four unpaved triangles beneath the mitred corners now use the adjacent paving texture at every jumping venue. Their geometry stays outside the south gate.

## Previous build · 0.10.413

The [long side](../evidence/circuit/soers-413/stand.jpg), [view from beneath the roof](../evidence/circuit/soers-413/truss.jpg) and [corner mast](../evidence/circuit/soers-413/mast.jpg) show the previous build above and the new roof below. Each stand now carries 30 curved panels. The corner panels step back around the lamp platforms, and the main cables run over a steel saddle to ground anchors. Daytime transmission uses the sun direction, surface slope and distance from the seams, with softer shadows near the main cables. The shading is baked into the fabric when the arena loads. The ground still uses a simplified footprint.

At both detail settings, 2,640 ray pairs checked the two surfaces of the panels. The nearest sampled lighting platform vertex was 369 mm from the roof structure. The reflection study traced 905 window rays through the Aachen scene. None reached the traversal limit.

## Previous build · 0.10.412

In the [side view](../evidence/circuit/fold-412/flexion.jpg) and [front three-quarter view](../evidence/circuit/fold-412/front.jpg), compare the earlier pose above with the revised pose below. The shoulder moves relative to the rib cage through the jump. The folded knee turns out by up to 3.7° around the elbow–fetlock line. The knee helper follows the forearm a little more closely during flexion. The jump remains an authored motion fitted to the simulated shoe path.

The carpus study checked 1,670 poses at two levels of detail, including cross-country and dressage. All 6,680 shoe matrices matched. The number of triangle samples outside 50–150% of rest area went from 16,787 to 13,411. No sampled knee triangle fell below 20%. On the Athens test jump, mean absolute height difference between knee and elbow was 22.7 mm across the middle 28% of flight. The flight study checks that height, the elbow flexion, bone lengths and the distance between the rein centreline and knee joint.

## Previous build · 0.10.411

The tail now lifts earlier on the way up. Flight duration, speed and the individual horse set the strength. The lift travels from the dock to the longer ends. A second movement carries the heavier centre through touchdown on longer efforts, with the loose ends gathering during the rise. The hair still uses a set of curves reconstructed from the replay clock. It does not simulate individual fibres or make contact with a falling rail.

[In flight](../evidence/circuit/suspension-411/crest.jpg) shows Thalia in build 410 above and 411 below. The [half-speed comparison](../evidence/circuit/suspension-411/suspension.mp4) plays the same 90 poses from both builds side by side under studio light, sampled every two simulation ticks. The camera follows the torso.

The side-view study projects the centre of the moving hoof against the central lock. The number of samples closer than 144 mm dropped from 70 of 92 to zero on both detail settings. This is a measure of the outline, separate from the three-dimensional hock clearance check. At Athens Challenge 12 the centre tip now rises 588 mm above its root 125 ms after contact on the detailed model and 587 mm on compact. The reverse seek restores the same measurements. Shoe positions and scoring are unchanged.

## Previous build · 0.10.410

Marcus now has a tapered crop at the nape. His rear webbing turns in under the helmet and clears the ear. Elena keeps a full coil and Marta wears a narrower one. Locks above and behind the ears follow each skull section, with a lighter root tone and tapered tips.

[Side and rear views of Marcus](../evidence/circuit/hair-410/marcus.jpg) compare the old cut above with the new cut below. [The three napes](../evidence/circuit/hair-410/nape.jpg) show the silhouette at helmet height. The mounted study now includes the temple locks and works with or without a coil. The visor study tracks the corners of the mouth using each rider’s resting coordinates. Hair remains fixed under the helmet.

## Previous build · 0.10.409

Elena now has a soft rise at the corners, Marcus has a wider mouth and denser, lower brows, and Marta has a more pronounced arch. Skin relief, pigment, the expression shapes and the shadow between the lips use the same width and resting curve on both renderers.

[Landing portraits](../evidence/circuit/expressions-409/landing.jpg) pair the last 20 ms before contact with the breath 200 ms after. The studio checks the lower face independently from blinks and restores the original frame after both expressions. The geometry study measures opening at the centre, along the two rolls and at both corners, in both detail levels. The mouth still represents the dark gap with a shaded fold.

## Previous build · 0.10.408

The cheeks, angle of the jaw and chin have separate profiles for each rider. The neck uses the same cross sections when the head turns. The strap bends around the lower jaw before passing under the chin. The [three riders](../evidence/circuit/jaw-408/faces.jpg) and [Marcus’s profile](../evidence/circuit/jaw-408/marcus.jpg) compare the same lighting and camera positions before and after.

The strap test checks 3,942 points on the visible face of the lower webbing at rest, in concentration and on exhalation. The minimum clearance across all three riders and both detail levels was 1.08 mm. The helmet check now covers each of the three strap curves.

## Previous build · 0.10.407

The moving shadow camera covers a short stretch of track. In Paris a distant fence now casts a filtered imprint that blends with the live shadow as the pair approaches. The map updates once a fallen rail comes to rest, and again when the replay returns to the raised pole. Perimeter rail shadows leave the approach open. [Fence one in Paris](../evidence/circuit/poles-407/paris.jpg) shows the difference from the same elevated position.

The tests check 3,840 shadow camera positions, raised and fallen rails, the light distribution across a thin pole, and the course entrance. Venue inspections now synchronise the shadow camera and instance buffers after a change of state, just as they do during a ride.

## Previous build · 0.10.406

All 2,521 steel sections over the Paris floor now contribute to one daylight map. Projection along the key light gives the trusses their curved shadows on the sand. Each texel combines sixteen samples before filtering to account for the soft edge of daylight through glass. The same lookup follows elevated points back to the floor along the light ray. The [overhead comparison](../evidence/circuit/vault-406/overhead.jpg) shows how the pattern changed. The [riding view](../evidence/circuit/vault-406/ring.jpg) looks along the ring.

An independent test intersects 75,264 rays against the local solids of the rendered roof. The largest absolute error across 96 filtered samples was below 0.000001. The illumination map is cached for this venue and the current sky direction. The coloured end glass is visible, but the light map does not simulate its coloured transmission.

## Previous build · 0.10.405

The two end walls of the Grand Palais now have fan windows set into the 24 chords of the barrel vault. Sixteen petals surround the centre, with pale amber, opal and blue glazing behind the iron. Below, 64 arches close around the room. Each shares its piers with its neighbours, even at the four corners. Tall windows sit in deep stone reveals behind a railed walk.

Compare the [whole nave](../evidence/circuit/palais-405/nave.jpg), [fan detail](../evidence/circuit/palais-405/fan.jpg) and [corner supports](../evidence/circuit/palais-405/corner.jpg) from the same positions. The roof test checks the area and winding of both fans, probes 480 points along the edge of the glass and verifies the support under both ends of each girder. The eleven entrance layouts passed in both detail modes.

## Previous build · 0.10.404

Aachen, Calgary, Dublin, Rome, Monaco, Doha and London now have an open hospitality terrace on the start side. Tensioned fabric meets at a head plate over each bay. A striped skirt follows the sag in the eaves. The glass behind the visitors shares the stand reflections. The frames, roofs and flower boxes contribute to the stand lighting. The [Rome rail](../evidence/circuit/marquee-404/terrace.jpg) shows the change at the same camera angle. The [roof views](../evidence/circuit/marquee-404/roofs.jpg) show the entrance and the officials’ sightlines in daylight and under lights.

Five positions at the officials’ desk keep a clear view of the top of the boards across the near side. The test also checks each guest against the deck, changes camera distance and seeks back to the same pose. Distant visitors use a simpler mesh on the same skeleton. In the Rome wide view this saves about 100,000 triangles. The result depends on camera position, focal length and resolution.

## Previous build · 0.10.403

The start can move along the south rail between courses. In Rome a stone pier blocked the approach behind the start. Wall sections, columns and balcony supports in the way are now cut back at course load. A lintel carries the upper structure over the opening. Kickboards line the sides and double doors stand beyond the last rail posts. Nine light directions estimate the shadow over the apron. Athens retains its existing entrance. The start flags, timing and playable bounds are unchanged.

The [Rome gate](../evidence/circuit/approach-403/gate.jpg) shows the same view before and after. The triangle check in `tests/entry-aisle.mjs` checks a 5.94 m opening through the first 21.1 m of the approach in all 110 layouts at both detail settings. `tests/passage.ts` checks the surface area of clipped walls and the direction of the cast shadow.

## Previous build · 0.10.402

Each of the 56 arches has a pier at either end. Twenty-three wedge-shaped stones form the opening, with a raised keystone, stepped mouldings and a continuous soffit. A vein-cut travertine material gives the piers and arches fine pores and horizontal bedding. Behind the loggia are shuttered windows, corner pavilions, fanlights and clay tile roofs. This is an interpretation of the setting for the game's existing course.

The [corner](../evidence/circuit/rome-402/returns.jpg), [long side](../evidence/circuit/rome-402/arches.jpg) and [villa](../evidence/circuit/rome-402/villa.jpg) comparisons use matching cameras. The geometry study tests both ends of each bay and uses 4,131 rays through the stone and 1,377 through the opening on each wall type and detail level. Rome's reflection hierarchy falls from 2,912 to 1,264 KiB. All 875 sampled paths terminated within budget.

## Previous build · 0.10.401

The plain rooms in the terrace gaps are now broadcast cabins. An open desk between two glazed rooms seats two commentators with monitors and microphones. Light from the two central ceiling strips is baked into the work area. The sides pick up reflections from the arena in Cinematic. Each camera swivels on a fixed base using the current horse position and elevation, including on replay seeks. The monitor graphics are static.

The [London](../evidence/circuit/booth-401/london.jpg) and [Doha](../evidence/circuit/booth-401/doha.jpg) studies compare matching views. The camera test covers 840 aim and bounds samples across both detail modes, including the smaller dressage arena. It measures grass height behind the desks after the rear partition was moved forward. The reflection study checked 14,510 paths across all ten stadiums. None reached the traversal limit and all 133 exhaustive spot checks agreed.

## Previous build · 0.10.400

Chelsea's pediment now has a stone face, a gilded relief and stepped cornices. The lantern above it has a louvred drum, copper ribs and an open belfry under a weather vane. Three storeys of recessed sash windows sit in red brick with stone trim. The roofline alternates dormers with capped chimney stacks. The new windows share the circuit's reflection pass.

[Course view](../evidence/circuit/chelsea-400/portico.jpg), [lantern](../evidence/circuit/chelsea-400/lantern.jpg) and [brickwork](../evidence/circuit/chelsea-400/brick.jpg) show the old and new buildings from the same positions. A geometric study checks 101 openings on one short wing and casts 393 rays into the pediment at each detail level. The glass study traced 2,455 rays across the venue without hitting the traversal limit. The main course view adds two draws and 44,428 submitted triangles at full detail.

## Previous build · 0.10.399

The upper fold curves into the nasal pocket while the lower edge opens with the stride. Radiating creases, fine pores and a band of moisture break up the smooth ring around the passage. The standard and cinematic horses have staggered rows of tapered whiskers with shallower roots. The [profile comparison](../evidence/circuit/muzzle-399/breath.jpg) shows the bay and grey before and after.

The entrance area increases by 36% over a full breath. The study checks nine positions on each side for both mesh resolutions and all six colours. It also checks the fixed seam, surface normals, roughness and inner highlight mask. The mouth study measures attachment, length and taper as well as bit contact. WebGL portrait cuts and the WebGPU Athens replay covered the bay and grey. Compact horses retain the breathing folds and omit individual whiskers.

## Previous build · 0.10.398

The arch above the eye now rises more gradually. The short hair beneath it blends into the temple, with separate weights for the compact mesh. The browband follows the curve across the skull and the forelock rests against the leather. Its loose ends still lift on landing.

[Head profiles](../evidence/circuit/poll-398/fit.jpg) and [orbital detail](../evidence/circuit/poll-398/brow.jpg) compare the previous and current fits. On the cinematic head, median distance to the skull across sampled sections drops from 23.4 to 7.5 mm at the band, 19.6 to 4.8 mm at the forelock and 26.9 to 9.0 mm at the ends. The fit study uses ray intersections on all three meshes, checks tip motion and restores the original pose after a seek. Coverage checks on all eighteen mount and mesh combinations supplement the existing shape and triangle limits.

## Previous build · 0.10.397

The horizontal pupil moves beneath the reflection as the camera turns. The iris has an irregular fringe, overlapping fibres and a darker upper margin under the lashes. The pupil widens under lights. A small rotation offsets the pitch of the head. Each eye follows the same attention and landing signals as the ears. The lower lid carries a wet margin that closes against the upper lid. [Compare Thalia on approach](../evidence/circuit/gaze-397/thalia.jpg) with the previous eyes above the new pair.

The optical chart in `tests/equine-optics.mjs` measured a shift of 8.5 pixels for an expected 8.52 on WebGL and WebGPU. `tests/eye-contact.mjs` checked 72,720 lid positions. The six attention rides covered 109,916 ticks and reverse replay seeks. The new texture for the tear film and the Dublin brick normal map are released with their materials.

## Previous build · 0.10.396

The tree generator cuts each section of wood perpendicular to its branch. This keeps the wood visible on nearly horizontal shoots. Central leaders support the highest foliage and long outer branches carry smaller side shoots. The [Dublin corner](../evidence/circuit/trees-396/corner.jpg) shows how this changes the skyline.

`tests/branching.ts` checks 104 models, including 3,873 stems and 5,416 leaf clusters. The wind, visibility and course clearance tests pass. The nursery study ran on all outdoor locations in WebGL and four in compact WebGPU, plus Dublin and cross-country with the fallback atlas.

## Previous build · 0.10.395

In Dublin the clubhouse now has real window openings between the brick courses. The masonry picks up light from the arena and shadow from the eaves. Recessed sashes and separate stone sills give the reflections depth. Behind the scoreboard, a pediment rises above the slate roof. Both long stands have open iron trusses, turned columns, a scalloped front and rear bearings.

Compare the [scoreboard end](../evidence/circuit/dublin-395/end.jpg) and the [canopy](../evidence/circuit/dublin-395/canopy.jpg) before and after the change. `tests/brickwork.ts` checks the relief map, all 80 sash openings on a long side and the returns on either side of each opening. The full gallery visibility test covered 200 views on the circuit.

## Previous build · 0.10.394

The ride through each touring stop now passes a block of home supporters. Nine new prints share the same design on the waving flags and the rotating international line above the open stands. The Swiss hand flags are square, and the Qatar flags have a longer fly. Athens retains its original standards and supporter parties. Indoor arenas use the handheld cloths only.

`tests/home-colours.ts` checks the printed pixels, grip bounds, fabric width and replay on both detail settings. The press and perimeter tests also passed.

## Previous build · 0.10.393

The nine touring venues now draw independent reservations by section. Crowds favour central views, with looser groups at the ends. Wardrobes range from darker winter coats at Palexpo to more light colours on the harbour. Neighbours in the upper rows can lean toward one another in coordinated colours. The first rows and deck use the same venue palette through changes in detail. The original Athens groups and dressage reservations are unchanged.

`tests/bookings.ts` checks the 216 blocks for distinct, reproducible seating and bounded capacity. The reservation, audience, group, tier, spectator and press studies pass. In the [Dublin comparison](../evidence/circuit/stands-393/dublin.jpg), the previous east stand is above the new one.

## Previous build · 0.10.392

The full rider model gets a woven coat with a soft grazing sheen. Stitch ridges, pressed seams and broad folds follow the cloth through the jump. The compact rider keeps the lighter material. Compare the previous coats above the new ones in [the fitting study](../evidence/circuit/jacket-392/fitting.jpg).

`tests/weave.ts` checks the directions and lengths of the texture normals, repeatability and disposal. `node tests/jacket-studio.mjs` takes three views per uniform and revisits the first pose. Both WebGL and `GPU=1` WebGPU returned identical frames on the revisit.

## Previous build · 0.10.391

[The three riders before and after](../evidence/circuit/cornea-391/eyes.jpg) use the same camera and illumination. Both renderers refract the view ray at the corneal surface and intersect the iris 2.91 mm behind the apex. This single boundary approximates the front of the eye. The viewing ray changes the apparent pupil position without shifting the outer iris or moving the catchlight with the pupil.

`node tests/cornea.mjs` on the development server and the same command with `GPU=1` measured the pupil centre moving 18 pixels in each direction on a 320-pixel test chart. The iris centre moved half a pixel. The blink sequence in `tests/portrait-studio.mjs` returned to the original pixels on WebGL 2, compact WebGL 2 and WebGPU. Waterline, visor, peak and expression studies also passed.

## Previous build · 0.10.390

[The same palm under side light](../evidence/circuit/palms-390/fans.jpg) shows how the leaf fans open and bend beyond the stem. Crown positions and trunk heights stay consistent across detail levels. The wind animates each growing tip and the water picks up the updated geometry.

`tests/planting.ts` checked 54 pools per detail level including maximum wind deflection. `tests/water-lens.ts` found all 7,056 sightlines clear with the live Portrait camera lift applied. Run `node tests/palm-silhouette.mjs` on the development server, then repeat with `GPU=1` for the second renderer. Both detail levels returned to the original pixels on rewind.

## Previous build · 0.10.389

The [Monaco sightline](../evidence/circuit/harbour-389/marina.jpg) now closes the visible gap between the grandstand roof and the old boat. The hulls extend through the waterline behind the quay. Ensigns, radar domes, pilothouses, spars and stays distinguish the two silhouettes. The fleet stays moored and the flags are static.

`npx --no-install tsx tests/fleet.ts` checks directed edge pairs and hull volume, then measures ten berths in both geometry settings. `SITES=6 node tests/mirror-paths.mjs` checked 3,495 reflected rays against the updated harbour, with 31 full searches and a maximum of 299 tree visits. Returning to the opening WebGL view after two cuts produced the same pixels.

## Previous build · 0.10.388

[Athens water without and with the reflected pair](../evidence/circuit/pool-388/athens.jpg) compares the same instant in the replay. The waterline forms the near plane of an off-axis camera below the jump. A 384 × 256 target contains the posed pair and bank mesh, leaving the liner and its moving caustics visible. When the pool leaves the frame, this pass stops. The full horse draw is also skipped outside the reflected frustum. This is a planar reflection with wave distortion. It covers the open water jump, excluding the cross-country ford and distant scenery.

Run `npx --no-install tsx tests/water-projection.ts` to compare 9,600 positions on reflected rays against the off-axis projection in all ten Challenge courses and both clip systems. With the development server running, `node tests/water-image.mjs` and `GPU=1 node tests/water-image.mjs` compare the Athens jump with and without reflections and revisit a prior frame after a cut.

## Previous build · 0.10.387

Gallery glass uses the actual view ray on WebGL 2 and WebGPU. A single reflection sees the large fixed faces of the stands, roofs, terraces and illuminated panels. Daylight and the diffuse bounce are baked into those faces. The moving crowd, horse and rider are outside the reflection model. Other graphics levels retain the original window material.

[Geneva ceiling lights before and after](../evidence/circuit/glass-387/geneva.jpg) show the change from the same camera. With the development server running, run `node tests/mirrors.mjs` and repeat with `GPU=1` to move between three overlapping targets behind the camera and return to the original view. `node tests/mirror-paths.mjs` samples five views at each of ten venues. [12,870 samples](../evidence/circuit/glass-387/paths.json) used at most 273 of 512 tree visits, and 118 nearest-hit checks agreed with a complete triangle search. These samples do not establish a worst-case limit for every camera angle.

## Previous build · 0.10.386

Continuous boards close the gaps in the twenty-four gables. King posts and timber braces stand in front of recessed attic windows. Ridges, metal seams, gutters, chimneys, balconies and flower boxes break up the roofline. Both clock towers have louvred fronts, deep dials, a lantern and a weather vane. The hands are architectural details and the electronic board remains the competition timer.

Seventy-one guests watch from the balconies, turning their heads and shoulders with the horse. They share a single draw. `npx tsx tests/lodge.ts` probes the gables with 10,014 rays and checks both levels of detail, clearances and guest spacing. Both WebGL and WebGPU returned to the original image after a camera cut. See [the long side](../evidence/circuit/lodge-386/timber.jpg) and [timing end](../evidence/circuit/lodge-386/clock.jpg) before and after, with [a closer view of the tower](../evidence/circuit/lodge-386/lantern.jpg).

## Previous build · 0.10.385

On revision 20 rides, the forelegs absorb landing in sequence. The approach speed controls the length of each compression and release. Velocity normal to the ground sets peak deflection. On cross-country the estimate includes the change of elevation and the local grade. The rigid shoe stays on its existing contact transform. Earlier rides retain the old flexion, and scores and rail decisions are unchanged.

`npx tsx tests/landing-load.ts` checks 216 stadium and 70 cross-country landings. At 120 Hz the largest vertical step from this flexion was 2.96 mm. The measured drop in the shoe frame on stadium landings was 12.9–14.4 mm on the first fore and 19.8–22.4 mm on the leading fore. This is a constrained animation response to simulated impact, with a straight-line estimate of the approach during the first fraction of a second after touchdown.

## Previous build · 0.10.384

Outdoor arenas and the dressage court use 72 recessed reflectors per venue. Each dish has a central socket, a dark seal and a turned aluminium surface that catches the environment as the camera moves. The visor and braced head tilt towards the course while the maintenance platform stays level. Night lamps keep their powered optics.

The jumping surface, horse and obstacles share the added platform shadow. The dressage court projects the frame directly. `npx tsx tests/reflector.ts` tests alignment against the seven daylight jumping directions at both detail levels. Frame and optics together use two draws, with 15,376 triangles in full detail and 6,576 in compact. The [comparison](../evidence/circuit/masts-384/gantry.jpg) shows 383 on the left, 384 on the right and a longer lens below.

## Previous build · 0.10.383

Cross-country now projects the receiving slope from launch speed, direction and airtime. The change in ground height sets the vertical impulse. A bump underneath the horse affects hoof clearance and no longer lifts the whole horse in midair. Both heights survive a save or rewind above a fence. Older replays use their original flight and checkpoint formats.

`npx tsx tests/field-flight.ts` checks both directions of the 35-fence ride at 120 Hz. Over 7,102 airborne samples, the largest difference from a separate double-precision solution fell from 17.11 mm to 0.006 mm. These figures measure agreement with the trajectory model. They do not establish biomechanical accuracy. Flight times, landing ticks and penalties matched the archived rides. `npx tsx tests/roundtrip.ts` checks six recordings for each of simulation revisions 5–19 and rejects incompatible checkpoints.

## Previous build · 0.10.382

[The track beside the boards and the approach to C](../evidence/circuit/footing-382/raking.jpg) show the new court on the right. The same scan, rotated detail and rake model used in the jumping rings now cover the 40 by 80 metre surface. Seven previous tests leave 7,360 worn marks along the movements. These affect the material only. The live hoofprints and pressed-sand geometry still come from the current ride.

A second projection beneath the posts, planters and boards adds ground contact. The static sun projection covers the whole sand bed, so a booth or light tower can shade the track even when the rider is far away. It excludes the moving flags, people in the stands and the riding pair. It cannot shade the horse itself. Both detail levels give identical shadow masks for split and merged geometry at their respective resolutions. The recorded salute repeats its Follow view after a camera cut on WebGL and WebGPU.

## Previous build · 0.10.381

[Views of the judges and spectators](../evidence/circuit/jury-381/court.jpg) put the previous build on the left. The judges sit in three pitched-roof booths with a scribe, two monitors and a side entrance at each. The dressage gallery now uses the stadium shadow projection and traces diffuse light from the sand and stands. Its flags are shorter versions of the cloth used in the main stadium. A partial integration step at low detail now keeps the direction of its parent segment.

The booth test checks that the structures clear the rail, that the centre desk is in shade and that all three contribute to the light volume. Both flag meshes keep their hoist fixed and recover their shape on a replay seek. The figures are static and the long-range shadow on the sand still needs work.

## Previous build · 0.10.380

[Two corners of the court](../evidence/circuit/groves-380/dressage.jpg) show the old view on the left and the new orchard on the right. The court now uses 300 wind-animated plants. The eight outdoor parks and the court trace five rays per tree through nearby crowns to estimate shade at course load. A set of 16 leaf patterns carries sunlight and diffuse skylight through clusters of leaves, including on the cross-country trail. Run `tools/bake-foliage.sh` to rebuild it. A missing texture uses the canvas fallback.

[Branch studies](../evidence/circuit/groves-380/forks.jpg) isolate the trees against clear blue in Athens and Rome, with the revised forks on the right. The WebGL and WebGPU turn tests compare each view with all the trees left in the draw. The new nursery check also samples the bark against the loaded atlas. The trees still use flat groups of leaves on 3D branches. They can look thin edge-on, particularly near a cypress.

## Previous build · 0.10.379

[Four frames from the contact replay](../evidence/circuit/rail-379/contact.jpg) show Thalia clipping the back pole at the sunflower oxer. The game now measures the position and velocity of the shoe across the rail. A cylinder model estimates the release impulse, integrates the fall in 1/480 second steps and applies contact impulses at both ends. Rolling resistance and rebound depend on the surface. Sound follows the times and positions of the impacts. The score, fixed rails and replay format are unchanged.

In the archived run the shoe catches the rail 16.7 cm off centre at tick 1271. The two ends land four ticks apart. The test rewinds across the contact and checks the same motion and sound times against a fresh replay. Across 1,296 releases with 76 fence dimensions the model settled within 1.57 seconds. It approximates cup friction and assumes a flat landing area. It does not resolve subsequent collisions with another loose rail or the horse.

## Previous build · 0.10.378

[Thalia at rest](../evidence/circuit/gaskin-378/stance.jpg) and [three phases of a jump](../evidence/circuit/gaskin-378/jump.jpg) place the 0.10.376 outline on the left. The new taper runs from below the point of the buttock to the outside of the upper tibia. The hamstring travels forward with the thigh, with separate fold adjustments for the compact and detailed horses. The skeleton and hoof positions have not changed.

The standing, hamstring and rear camera checks pass. At tick 665 of the lead-change study, the rear outline of the Cinematic leg narrows by 9.14 pixels over a 40-pixel vertical section. The three moving tests below pass their existing strain limits. There is a tradeoff at full flexion. The 132 Cinematic Schooling samples had six edges shorter than a tenth of their original length, up from five. In the 198 Challenge samples there were 18, up from ten. The remaining seven venues had 32, 12 and 2 across 616 poses per detail level.

## Previous build · 0.10.377

The skin on the upper tibia now slides as the leg folds. The displacement uses the angle of the same hip and stifle joints already driving the thigh. The [measurements](../evidence/circuit/gaskin-377/measurements.json) compare the same 132 Schooling and 198 Challenge poses before and after. Earlier animation builds used for the comparison have identical leg motion to 0.10.376.

Across the Schooling poses the number of Cinematic lower-leg edges stretched beyond 150% of their resting length fell from 5,530 to 4,787. RMS strain fell at all three resolutions. Some individual folds still pinch. Five Cinematic rear edges fell below 10% of their resting length in Schooling, up from four. The other seven Challenge courses had 29, 16 and 2 such cases across 616 poses each, within the existing limits of 90, 16 and 3.

With the Vite server on port 5173, run the following from the project root.

```sh
export BASE=http://localhost:5173/
HAUNCH=1 node tests/strain.mjs > /tmp/lesson.json
node tests/haunch.mjs > /tmp/challenge.json
node tests/haunch-check.mjs /tmp/lesson.json /tmp/challenge.json
OTHER_VENUES=1 DETAILED=1 node tests/haunch.mjs > /tmp/remaining.json
```

The comparison against the older 0.10.241 reference passes again. The hoof anchors, hock articulation and physics are unchanged.

## Previous build · 0.10.376

[Above the seating](../evidence/circuit/woodland-376/corners.jpg) shows Athens, Aachen and Calgary. [The unobstructed hills](../evidence/circuit/woodland-376/treeline.jpg) show Calgary, Aachen and Athens, with the new views on the right.

The near ridge carries mixed broadleaf woods around Aachen, Dublin and London, spruce at Calgary, and stone pine, cypress and oak at Athens, Monaco and Rome. The planting follows individual ground triangles. The sun direction affects the colour of the crowns and the shading of the soil around them. The trees on these distant slopes are stationary cutouts. The closer trees around the stands still move in the wind.

Each wooded venue adds one draw call. Compact scenery draws every second tree within a group. Run `npx tsx tests/ridge-view.ts` to check the camera selection and restoration of the full woodland mesh. With Vite on port 5173 use `node tests/volume-sky.mjs` for WebGL and `GPU=1 LOW=1 YAW=37 node tests/volume-sky.mjs` for a reverse view on WebGPU.

## Previous build · 0.10.375

[Compare the ridges in Athens, Calgary and Monaco](../evidence/circuit/slopes-375/relief.jpg). The new views are on the right, from the same angle with the stands hidden.

The terrain baker samples each of the three existing skyline meshes, builds a height field with ledges and gullies, and traces towards the sun to shade the slopes. Exposure, vegetation and snow cover depend on the surface angle. These maps supply detail at a distance. They are static and keep the original silhouettes. Floodlit Athens retains its own night colours.

Rebuild with `bash tools/bake-relief.sh` using GCC, OpenMP, libwebp.so.7 and the project dependencies. The three maps add about 2.1 MiB to the offline pack. The active venue uses a single 6144 × 960 texture, reduced to 3072 × 480 in compact scenery. The checks in `tests/volume-sky.mjs` also cover terrain texture resolution and sampling within each band.

## Previous build · 0.10.374

[Compare Aachen, Calgary, Doha and London](../evidence/circuit/skies-374/clouds.jpg). The previous sky is on the left in each pair. Each right-hand image uses the same camera, terrain and exposure. The stands are hidden for this comparison.

The [cloud baker](../tools/clouds.cpp) traces a path through a three-dimensional density field for each direction on the dome. It samples back towards the sun to calculate the shadow within a cloud. The wind profile, cloud base, layer thickness and colours vary across the circuit. These are static skies. Their shadows do not move over the course.

There are nine venue skies, including the view through the glass in Paris. Geneva has a solid ceiling. Two more skies cover floodlit Athens and the lower sun in dressage. Compact scenery uses a 1536-pixel dome and full scenery uses 3584 pixels. The generated sky is still available if an image fails to load. The eleven WebP files add about 1.5 MiB to the offline pack.

Rebuild on Linux with GCC, OpenMP and libwebp.so.7 using `bash tools/bake-skies.sh`. With the development server on port 5173, run `node tests/volume-sky.mjs` and `GPU=1 LOW=1 node tests/volume-sky.mjs`. Each checks the orientation, range and longitude seam after decoding the textures in Chromium. Use `FALLBACK=1` to see the generated skies.

## Previous build · 0.10.373

[Elena before and after](../evidence/circuit/portraits-373/elena.jpg) shows the previous sculpt in the top row. [All three riders](../evidence/circuit/portraits-373/riders.jpg) use the same studio light and camera. Each has a different nose bridge and tip, brow ridge, cheek contour, mouth and eye tilt. The eye now curves forward between the corners. In full detail, tapered upper and lower lashes grow from the moving lid edges.

The ear rims, nose and lips transmit a little warm light when lit from behind. WebGL and WebGPU use the same painted thickness approximation and lobe. The eyeball and the dry lid now reflect light differently. The small reflection in the pupil still represents a fixed light source.

With the development server on port 5173, run `node tests/portrait-studio.mjs`. Set `GPU=1` for WebGPU or `LOW=1` for Performance geometry. The front view of each rider must return to the same pixels after a blink. `tests/expression.ts` checks eye curvature and the thin skin mask at both resolutions in addition to the expression and jaw checks.

## Previous build · 0.10.372

Each venue traces rays through a one-metre grid of the stands when a course loads. A ray can escape to the sky, hit the ground or return diffuse light from a wall, roof or other opaque surface within 22 metres. The result colours the architecture, including surfaces outside the current view. The compact scenery path uses 12 rays per probe direction and full detail uses 28. Transparent panels, fine trim, spectators and the moving pair do not block these rays.

Cinematic adds screen-space ambient occlusion and a short-range diffuse bounce on WebGL 2 and WebGPU. It follows eight directions across the depth buffer, accumulating light only as each new surface rises above the previous horizon. It fades beyond 16 metres and cannot see hidden surfaces. This is approximate one-bounce global illumination. It runs without hardware ray tracing, a frame history or downloaded lighting data.

[The Athens pavilion](../evidence/circuit/bounce-372/pavilion.jpg) shows the prior lighting above and the new static pass below. [The floodlit course](../evidence/circuit/bounce-372/night.jpg) uses WebGPU with compact scenery. WebGPU now calculates the model-view transforms at higher precision. Returning from a side view to the same tick in Follow used to leave hair and a patch of shade in the wrong place.

The coat comb now follows the original hair pattern when the quarters change shape. The painted muscle landmarks follow the new width.

Run `npx tsx tests/gallery-bounce.ts` for the static colour and occlusion checks. With the local server on port 5173, `node tests/indirect.mjs` swaps a red and a blue panel above a neutral floor on both backends. `node tests/lighting-ride.mjs` and `GPU=1 node tests/lighting-ride.mjs` check a replay before and after a camera cut. Software rendering uses compact scenery.

## Previous build · 0.10.371

The default Follow camera aims 36 mm lower at full approach speed. The change fades with the existing camera advance. The [ten-course check](../tests/pursuit.ts) puts the lowest shoe within the first 94.84% of the frame on every Challenge course at 16:9, leaving over 5% below it. The upright rider proxy keeps over 7.6% above the helmet.

## Previous build · 0.10.370

[Thalia at halt](../evidence/circuit/quarters-370/thalia.jpg) compares 0.10.368 on the left with 0.10.370 on the right. [All six mounts](../evidence/circuit/quarters-370/herd.jpg) appear in stable order. The profile change sits above the fold of the hind leg. The tail attachment, saddle, leg lengths and shoe anchors stay in place. The new stance comes from revision 19 in build 369.

| Cinematic horse | Width across the quarters |
| --- | ---: |
| Thalia | 636 mm |
| Orion | 652 mm |
| Sienna | 622 mm |
| Selene | 656 mm |
| Mistral | 631 mm |
| Vesper | 646 mm |

With the local development server running, use `BASE=http://127.0.0.1:5173/ VIEWS=profile,quarters OUT=../stance node tools/stable.mjs`. The cameras use the opening pose of a new ride. The stable headshots still use the archived lesson.

The [fold test](../tests/strain.mjs) with `HAUNCH=1` measured 4, 0 and 0 samples below a tenth of the original edge length on Cinematic, Balanced and Performance. The nine Challenge efforts in [haunch.mjs](../tests/haunch.mjs) measured 10, 3 and 0. The [older comparison](../tests/haunch-check.mjs) fails its lower leg check on both 0.10.368 and 0.10.370. The two builds have identical Schooling lower leg measurements, including 836 compressed edges on Cinematic against a reference limit of 827. The underside of the thigh still shows a sharp crease in profile.

## Previous build · 0.10.369

The hind feet stand an average of 805 mm behind the body origin, 45 mm farther back than in 0.10.368. Revision 19 uses the new reach in the actual simulation, including turns, footfalls and terrain contact. The release timing uses the displacement from the standing position. This lets the horse keep pushing from a planted shoe as the forehand rises. Once the hind legs leave the ground, they blend into the existing jump arc.

Run `tests/hind-support.ts`, `tests/studies/extension.ts`, `tests/hock.ts` and `tests/roundtrip.ts` with `npx tsx`. The revision 18 trace hashes come from the original 0.10.368 module. With the Vite server listening on port 5173, run `BASE=http://127.0.0.1:5173/ node tests/extension-shoes.mjs` to measure the animated shoes.

## Previous build · 0.10.368

The [0.10.368 handoff](checkpoint-368.md) records the offline check, test results, camera comparisons and open art review.

[Looking through the turn](focus.md) shows the rider’s eyes, the horse’s forelegs and the first combination. Both renderers matched the full park when turning the camera and seeking back. Manifest e401e22865aca8e9 lists 49 payloads totalling 15,822,141 bytes. Estimated gzip size is 12,151,366 bytes.

## Previous build · 0.10.367

[The stride between fences](bearing.md) shows how the raised foot, hock and rider read in motion, with contact shadows and fuller planting around the first combination. Manifest 9ffb459d3864bec1 lists 49 payloads totalling 15,816,561 bytes. Estimated gzip size is 12,149,017 bytes.

## Previous build · 0.10.366

[Athens in daylight](press-shadow.md) uses the east pavilion geometry and the sun to place the shadow on both the ground and the rail. The revised gallop transfers weight between the feet. The lower cheek follows the exhale and the tail settles in layers. Manifest 2fb8f193eebe0a7f lists 49 payloads totalling 15,812,959 bytes. Estimated gzip size is 12,147,218 bytes.

## Previous build · 0.10.365

[Horse and rider](gather.md) gather in the short interval before the second jump. The hock tapers into the lower leg, the jacket and breeches meet a suede seat panel, and planting sits closer to the Athens hillside. Manifest 9225ba6316e98b38 lists 49 payloads totalling 15,811,229 bytes. Estimated gzip size is 12,146,384 bytes.

## Previous build · 0.10.364

[Grass and sand](diagonal-light.md) carry the diagonal layer of the scanned surface into the lighting calculation in Balanced and Cinematic. The Performance path keeps its original samples. Manifest 016773fd0de6148a lists 49 payloads totalling 15,807,245 bytes. Estimated gzip size is 12,144,381 bytes.

## Previous build · 0.10.363

[The flying change](flying-change.md) keeps the locks of the tail moving through the first hind beat. Grass contacts vary over a longer interval. The jacket, chestnut coat and planted banks have more definition. Manifest e14a22e5e081dd10 lists 49 payloads totalling 15,806,611 bytes. Estimated gzip size is 12,144,039 bytes.

## Previous build · 0.10.362

[The rider and horse on landing](landing-light.md) show changes at the eye, mouth and tail. The Athens spectators lift a Swedish flag against a new ridge silhouette. The sound of contact is softer on both surfaces. Manifest 2345a0c2ba4c66ca lists 49 payloads totalling 15,800,954 bytes. Estimated gzip size is 12,141,271 bytes.

## Previous build · 0.10.361

[Loose grass and sand](grain-relief.md) catch the light as the camera crosses individual cuttings and grains. Performance keeps its smaller grass texture. Manifest b4d0c1c1ae9d604a lists 49 payloads totalling 15,795,647 bytes. Estimated gzip size is 12,138,541 bytes.

## Previous build · 0.10.360

[The edge of the coat](coat-edge.md) stays lit as the horse turns under the lamps. The WebGPU shader guards against an invalid reflection at grazing angles. Manifest 71aaad9ca76f8468 lists 49 payloads totalling 15,794,779 bytes. Estimated gzip size is 12,138,284 bytes.

## Previous build · 0.10.359

[Hindquarters in motion](thigh-roll.md) shows the effect of two new shape targets as each leg swings forward. Settings now reads the build number from the package. Manifest 92a9bf80ba1b3144 lists 49 payloads totalling 15,794,377 bytes. Estimated gzip size is 12,138,113 bytes.

## Previous build · 0.10.358

[The outer thigh](thigh-line.md) has a softer transition into the gaskin. Both detailed meshes use revised skin corrections around the fold. Manifest 71963935730301b8 lists 49 payloads totalling 15,793,075 bytes. Estimated gzip size is 12,137,885 bytes.

## Previous build · 0.10.357

[Hind support](hind-support.md) sits five centimetres farther back on the ground. Revisions 5 through 17 reproduced their archived states. Manifest 27d8e6f4f7c3bd8b lists 49 payloads totalling 15,792,064 bytes. Estimated gzip size is 12,137,553 bytes.

## Previous build · 0.10.356

[The lower hamstrings](sweep.md) follow the swing of each hind leg, reducing heavy compression on both detailed meshes. Manifest f32d894acd556134 lists 49 payloads totalling 15,791,556 bytes. Estimated gzip size is 12,137,413 bytes.

## Previous build · 0.10.355

[The night bay](umber.md) retains warm pigment through takeoff. Both live software rides finished clear. Manifest c732676abad9d01d lists 49 payloads totalling 15,790,813 bytes. Estimated gzip size is 12,137,111 bytes.

## Previous build · 0.10.354

[The Athens floodlights](beam.md) project volumes through the moving body, head, shoulders and helmet. Manifest fc837617b6f96c98 lists 49 payloads totalling 15,790,537 bytes. Estimated gzip size is 12,137,002 bytes.

## Previous build · 0.10.353

[The full-detail chase camera](sockets.md) saves 18,540–19,980 triangles on the tested approach. Manifest d986a706c4b79cde lists 49 payloads totalling 15,789,739 bytes. Estimated gzip size is 12,136,671 bytes.

## Previous build · 0.10.352

[The contact shadows](bearing.md) follow the front and hind shoes through planted turns and lift. Manifest 6bb89d3ac9e9c0db lists 49 payloads totalling 15,789,038 bytes. Estimated gzip size is 12,136,378 bytes.

## Previous build · 0.10.351

[The jump standards](standards.md) have chamfered edges, adjustment channels and extended brackets. Manifest 93fa2e31aa132a19 lists 49 payloads totalling 15,787,754 bytes. Estimated gzip size is 12,135,822 bytes.

## Previous build · 0.10.350

[The fixed fence panels](contact-shade.md) pick up local shade from adjacent rails and trim. Manifest 76c865af8f12bfa7 lists 49 payloads totalling 15,786,283 bytes. Estimated gzip size is 12,135,183 bytes.

## Previous build · 0.10.349

[The painted top rail](enamel.md) carries its grain and scratches from the cups to the turf. Manifest 0e4113b62ec194d7 lists 49 payloads totalling 15,784,410 bytes. Estimated gzip size is 12,134,268 bytes.

## Previous build · 0.10.348

[A change to the upper hind leg](tuck.md) spreads the fold across more of the thigh in Balanced and Cinematic. Manifest 1dbb15122deacecf lists 49 payloads totalling 15,782,971 bytes. Estimated gzip size is 12,133,643 bytes.

## Previous build · 0.10.347

[The Performance turf](short-cuttings.md) uses a filtered layer of loose cuttings. The colour difference fades as the camera pulls back. Manifest 588fd1025190c93f lists 49 payloads totalling 15,782,327 bytes. Estimated gzip size is 12,133,316 bytes.

## Previous build · 0.10.346

[The coronary band](hoof-fringe.md) has a longer, tapered fringe on both hoof models. The hair follows the shoe during a turn. Manifest b22166414bddf59e lists 49 payloads totalling 15,782,133 bytes. Estimated gzip size is 12,133,262 bytes.

## Previous build · 0.10.345

[Planted shoes](turn-support.md) counter the turn under load, then realign as they lift. Very tight pivots can reach the joint limit. Manifest 2527d570247cb2b1 lists 49 payloads totalling 15,781,927 bytes. Estimated gzip size is 12,133,172 bytes.

## Previous build · 0.10.344

[Grass tufts](grass-shoots.md) now carry two younger shoots and a curved leading leaf. Patch density still varies visibly. Manifest 63ea9d1198971ce5 lists 49 payloads totalling 15,781,167 bytes. Estimated gzip size is 12,132,786 bytes.

## Previous build · 0.10.343

[Hoof walls](horn-growth.md) show horn fibres across the broader rings. The turn test now checks the shoe anchor and the bending pastern separately. Manifest 98f60d1c542e4a85 lists 49 payloads totalling 15,780,936 bytes. Estimated gzip size is 12,132,675 bytes.

## Previous build · 0.10.342

[Earlier rounds](turf-roots.md) leave shorter blades or exposed earth in the centre of the deeper hoofprints. Manifest 32dc4ab130fb5b71 lists 49 payloads totalling 15,780,023 bytes. Estimated gzip size is 12,132,289 bytes.

## Previous build · 0.10.341

[The night sky](mast-haze.md) picks up a soft halo around the banks even as the lamps move out of frame. Manifest 6431864e5c8f3e2f lists 49 payloads totalling 15,779,367 bytes. Estimated gzip size is 12,131,998 bytes.

## Previous build · 0.10.340

[Worked turf](torn-grass.md) shows pale torn roots and fewer dark spots where hoofprints overlap. Manifest f8325f0ecd553ddf lists 49 payloads totalling 15,779,328 bytes. Estimated gzip size is 12,131,944 bytes.

## Previous build · 0.10.339

[Sienna’s green bonnet](fly-bonnet.md) covers the forelock and flexes with each ear in Grand Prix jumping. Manifest 056e8b260db4b416 lists 49 payloads totalling 15,778,954 bytes. Estimated gzip size is 12,131,718 bytes.

## Previous build · 0.10.338

[The riding coat](jacket-gathers.md) gathers across the lower back and flattens on each side as the rider reaches. Manifest 445b31c284b5b6dd lists 49 payloads totalling 15,776,956 bytes. Estimated gzip size is 12,130,730 bytes.

## Previous build · 0.10.337

[Older tracks in sand](canter-marks.md) follow earlier riders through turns and deepen under their outside feet. Manifest ac77add766e9bad8 lists 49 payloads totalling 15,775,587 bytes. Estimated gzip size is 12,130,100 bytes.

## Previous build · 0.10.336

[The night stands](tier-fill.md) pick up the second diagonal of lamps and the colour of the riding surface. Manifest 2a7a96e000fc6681 lists 49 payloads totalling 15,774,495 bytes. Estimated gzip size is 12,129,533 bytes.

## Previous build · 0.10.335

[The Athens crowd](brazil-stand.md) now includes a green and gold section with a printed cloth that swings from both hands. Manifest 74729d83321ff299 lists 49 payloads totalling 15,773,230 bytes. Estimated gzip size is 12,129,134 bytes.

## Previous build · 0.10.334

[The compact visor](compact-peak.md) rolls down at both temples and uses the same shadow model as the detailed helmet. Manifest f3c245c7c2db0f02 lists 49 payloads totalling 15,771,691 bytes. Estimated gzip size is 12,128,495 bytes.

## Previous build · 0.10.333

[Riding colours](helmet-silks.md) follow the crown above the peak on both helmet models. Manifest e0b7ce8d2c32f95e lists 49 payloads totalling 15,770,950 bytes. Estimated gzip size is 12,128,226 bytes.

## Previous build · 0.10.332

[Tracking cameras](trackside-pan.md) integrate the movement of distant scenery on all three detail settings. Manifest 7eb0295d227aec96 lists 49 payloads totalling 15,770,438 bytes. Estimated gzip size is 12,128,056 bytes.

## Previous build · 0.10.331

[Hind leg motion](hind-fold.md) keeps the compact thigh above the collapse threshold on the two standard tracks. Manifest e306dd9c4a9d23e2 lists 49 payloads totalling 15,770,270 bytes. Estimated gzip size is 12,127,908 bytes.

## Previous build · 0.10.330

[Horse lighting](shelter-coat.md) accounts for the saddle pad and tail root on all six horses. Manifest 0c91d8ab8c628bf0 lists 49 payloads totalling 15,769,730 bytes. Estimated gzip size is 12,127,674 bytes.

## Previous build · 0.10.329

[Floodlit Athens jumps](bank-footing.md) cast overlapping shadows from three secondary banks onto both surfaces. Manifest d6d25c16faa0ff2d lists 49 payloads totalling 15,769,001 bytes. Estimated gzip size is 12,127,360 bytes.

## Previous build · 0.10.328

[Athens course markers](number-blocks.md) show the number and combination letter on all four sides. Manifest 896a4a928955f8c7 lists 49 payloads totalling 15,768,346 bytes. Estimated gzip size is 12,127,130 bytes.

## Previous build · 0.10.327

[Athens Schooling fence 2](anthemion.md) has four carved ochre wings and a clear lower rail. Manifest 50a01e5f0d2a9f05 lists 49 payloads totalling 15,766,609 bytes. Estimated gzip size is 12,126,364 bytes.

## Previous build · 0.10.326

[Compact horses](compact-shape.md) have more definition around the flank, shoulder and quarters. Manifest 991cac85fcc0d08e lists 49 payloads totalling 15,764,891 bytes. Estimated gzip size is 12,125,653 bytes.

## Previous build · 0.10.325

[Performance coat lighting](sleek.md) varies the sheen with the shape of each horse. Manifest 3b1dbbe684a5fb72 lists 49 payloads totalling 15,764,839 bytes. Estimated gzip size is 12,125,592 bytes.

## Previous build · 0.10.324

[WebGPU gallery selection](shell.md) keeps the camera and shadow views while skipping unseen parts of the stands. Manifest 610ac64c8fe6b7c0 lists 49 payloads totalling 15,764,866 bytes. Estimated gzip size is 12,125,600 bytes.

## Previous build · 0.10.323

[The Athens west stand](eaves.md) has recessed panels, a ventilation gap and braced columns behind the crowd. Manifest 86396c8a4c4272bf lists 49 payloads totalling 15,764,814 bytes. Estimated gzip size is 12,125,610 bytes.

## Previous build · 0.10.322

[The second fence](timber.md) has a quieter retaining cup and a distinct ground impact on a fault. Manifest 6b3d411cc2015341 lists 49 payloads totalling 15,763,949 bytes. Estimated gzip size is 12,125,246 bytes.

## Previous build · 0.10.321

[The rider](eyelids.md) narrows the eyes at speed and releases the tension over the first stride away. Manifest e6f46f374dfcb4b3 lists 49 payloads totalling 15,762,882 bytes. Estimated gzip size is 12,124,749 bytes.

## Previous build · 0.10.320

[Grass under floodlights](floodlit-grass.md) shows less contrast between tufts under the four lamp banks. Manifest 1c07c3f847e44be4 lists 49 payloads totalling 15,762,731 bytes. Estimated gzip size is 12,124,684 bytes.

## Previous build · 0.10.319

[WebGPU](azimuth.md) submits fewer triangles at full detail. All 14 Cinematic landing frames matched the previous release. Manifest 0fd84f53dafb5e22 lists 49 payloads totalling 15,762,517 bytes. Estimated gzip size is 12,124,552 bytes.

## Previous build · 0.10.318

[The rider](exhale.md) parts the lips on the first stride away. Manifest ebe33e9a8597317b lists 49 payloads totalling 15,762,537 bytes. Estimated gzip size is 12,124,546 bytes.

## Previous build · 0.10.317

[Athens at night](dusk.md) has cooler haze above the flags and less pink in the clouds. Manifest ac6ae71841b3f279 lists 49 payloads totalling 15,761,412 bytes. Estimated gzip size is 12,124,161 bytes.

## Previous build · 0.10.316

[The cantering horse](corner.md) carries its head higher through tight turns. Manifest 0caaadc69f53b57f lists 49 payloads totalling 15,761,276 bytes. Estimated gzip size is 12,124,112 bytes.

## Previous build · 0.10.315

[The sand around each fence](ochre.md) keeps some of its original colour when several sets of hoofprints overlap. Manifest da4af67203030990 lists 49 payloads totalling 15,761,058 bytes. Estimated gzip size is 12,124,027 bytes.

## Previous build · 0.10.314

[The secondary floodlights](beam.md) follow the curve of the tail during takeoff and landing. Manifest 50607667601ece52 lists 49 payloads totalling 15,760,823 bytes. Estimated gzip size is 12,123,891 bytes.

## Previous build · 0.10.313

[Selene’s coat](pearl.md) has a warmer grey base and softer light across the shoulder. Manifest 6e066dc4dfabc6f4 lists 49 payloads totalling 15,760,414 bytes. Estimated gzip size is 12,123,778 bytes.

## Previous build · 0.10.312

[Grass jump-offs](grass-steps.md) now use the same grass release as the regular rounds. Manifest 8f08dcc63395642b lists 49 payloads totalling 15,760,070 bytes. Estimated gzip size is 12,123,600 bytes.

## Previous build · 0.10.311

[Selene’s tail](light-locks.md) shares more light across a pale lock. Manifest b0d034f64d249c00 lists 49 payloads totalling 15,759,600 bytes. Estimated gzip size is 12,123,412 bytes.

## Previous build · 0.10.310

[Marcus Bell](stubble.md) has subtle beard shadow and individual follicles in the existing face texture. Manifest 18d8d622e07d7db9 lists 49 payloads totalling 15,758,423 bytes. Estimated gzip size is 12,123,000 bytes.

## Previous build · 0.10.309

[The cream towers](pot-contact.md) now register the base of each pot on the ground map. Manifest 7bf8d3e2d065a7e4 lists 49 payloads totalling 15,757,965 bytes. Estimated gzip size is 12,122,771 bytes.

## Previous build · 0.10.308

[The moving flags and banners](cloth.md) share the calculation along each diagonal. Manifest 7be788f23033f1b7 lists 49 payloads totalling 15,757,756 bytes. Estimated gzip size is 12,122,693 bytes.

## Previous build · 0.10.307

[The Athens lattice fences](myrtle.md) gain fluted pots and individually branching foliage at the foot of each tower. Manifest 06fe32fdede77258 lists 49 payloads totalling 15,757,121 bytes. Estimated gzip size is 12,122,447 bytes.

## Previous build · 0.10.306

[The Ionic wings](volute.md) now have a smaller return and a deeper orange finish. Manifest d5fcf64e22013bc0 lists 49 payloads totalling 15,755,148 bytes. Estimated gzip size is 12,121,541 bytes.

## Previous build · 0.10.305

[WebGPU Performance](horizon.md) skips off-camera sections of the ridges, clouds and flags. Manifest 64db3b4bfe0533eb lists 49 payloads totalling 15,754,950 bytes. Estimated gzip size is 12,121,388 bytes.

## Previous build · 0.10.304

[Marcus Bell’s helmet](ribbon.md) carries a narrow gold ribbon over the front panel. Manifest cb22ab0629caf8f6 lists 49 payloads totalling 15,754,879 bytes. Estimated gzip size is 12,121,375 bytes.

## Previous build · 0.10.303

[The tail](lock-work.md) retains the lock profile and shares the normal buffer across its two passes. Manifest 3eb67aeeb7da6a45 lists 49 payloads totalling 15,753,905 bytes. Estimated gzip size is 12,120,872 bytes.

## Previous build · 0.10.302

[The front rows](lean.md) reuse the seat direction when reacting to a fallen pole. Manifest 753e0e3fa7155497 lists 49 payloads totalling 15,753,734 bytes. Estimated gzip size is 12,120,748 bytes.

## Previous build · 0.10.301

[The full turf](leaves.md) reflects less of the white banks under the night sky. Manifest d9eab61cf2a56088 lists 49 payloads totalling 15,753,645 bytes. Estimated gzip size is 12,120,723 bytes.

## Previous build · 0.10.300

[The night grass](olive.md) has a warmer olive colour on both scenery settings. Manifest dd9e9a8fac584062 lists 49 payloads totalling 15,753,422 bytes. Estimated gzip size is 12,120,613 bytes.

## Previous build · 0.10.299

[The outdoor night banks](rays.md) carry a six-ray highlight across each camera pan. Manifest 3ed42ad1af243cb9 lists 49 payloads totalling 15,753,317 bytes. Estimated gzip size is 12,120,576 bytes.

## Previous build · 0.10.298

[At night the camera](shutter.md) holds the horse in focus as the distant seats streak past. Manifest 07a21fe4f7233ae8 lists 49 payloads totalling 15,753,132 bytes. Estimated gzip size is 12,120,511 bytes.

## Previous build · 0.10.297

[The grey mare](flax.md) carries a fuller fan of warm hair through the canter. Manifest 3ca5fc0cf0d998ee lists 49 payloads totalling 15,753,112 bytes. Estimated gzip size is 12,120,502 bytes.

## Previous build · 0.10.296

[Selene](canter-tail.md) lifts her tail in the bend after the water. Manifest 8c35da5bf5d5f04d lists 49 payloads totalling 15,752,971 bytes. Estimated gzip size is 12,120,396 bytes.

## Previous build · 0.10.295

[The seats](faces.md) show a range of expressions through the last landing. Manifest 8c357484dd79e995 lists 49 payloads totalling 15,752,679 bytes. Estimated gzip size is 12,120,276 bytes.

## Previous build · 0.10.294

[The last fence](applause.md) starts a ripple of applause in the upper seats. Manifest d8ab66be784e7b1d lists 49 payloads totalling 15,751,994 bytes. Estimated gzip size is 12,120,005 bytes.

## Previous build · 0.10.293

[The close view](hat.md) tracks the highlights on the crown through takeoff and recovery. Manifest 3601385412174ae1 lists 49 payloads totalling 15,750,051 bytes. Estimated gzip size is 12,119,182 bytes.

## Previous build · 0.10.292

[The oxer comparison](pergola.md) covers a floodlit takeoff on grass and a side view on sand. Manifest b3d2aff2dd562c62 lists 49 payloads totalling 15,749,566 bytes. Estimated gzip size is 12,118,961 bytes.

## Previous build · 0.10.291

[The bank view](spire.md) compares cypresses from across the water at Attica 11. Manifest 4e678ccfc6b206ee lists 49 payloads totalling 15,746,938 bytes. Estimated gzip size is 12,117,741 bytes.

## Previous build · 0.10.290

[The comparison](ford.md) covers both crossings and a low view beside the first bank. Manifest f39ac6072fe540c1 lists 49 payloads totalling 15,746,802 bytes. Estimated gzip size is 12,117,658 bytes.

## Previous build · 0.10.289

[The comparison](crest.md) follows the tail curling up behind the quarters at Athens Challenge 12. Manifest ffe5486bc3a73900 lists 49 payloads totalling 15,744,864 bytes. Estimated gzip size is 12,116,629 bytes.

## Previous build · 0.10.288

[The night approach](gables.md) shows the blue poles and stepped village from the saddle line and the trackside camera. Manifest d150dfa8f7b27e15 lists 49 payloads totalling 15,744,718 bytes. Estimated gzip size is 12,116,594 bytes.

## Previous build · 0.10.287

[The mounted view](pinna.md) shows the two ears flex independently as the horse approaches a rail. Manifest ac504b6732c8d723 lists 49 payloads totalling 15,743,188 bytes. Estimated gzip size is 12,116,050 bytes.

## Previous build · 0.10.286

[Bay under floodlights](sable.md) tracks the shoulder and flank as the horse takes off and lands under the lights. Manifest ad5f0765c0fd2b0a lists 49 payloads totalling 15,742,568 bytes. Estimated gzip size is 12,115,840 bytes.

## Previous build · 0.10.285

[Shadows across the triple](banks.md) shows how three banks project the pair over turf and sand during takeoff, flight and landing. Manifest d7f67565cb494f98 lists 49 payloads totalling 15,741,815 bytes. Estimated gzip size is 12,115,599 bytes.

## Previous build · 0.10.284

[Ringside under floodlights](enamel.md) compares a moving inspection lens in the lane with the daylight roof shade in WebGPU. Manifest aa963a8c995d201c lists 49 payloads totalling 15,741,561 bytes. Estimated gzip size is 12,115,450 bytes.

## Previous build · 0.10.283

[Light across the mane](comb.md) follows the loose locks through an Athens jump under floodlights and checks the approach in daylight. Manifest 4271727e820b663a lists 49 payloads totalling 15,740,094 bytes. Estimated gzip size is 12,114,956 bytes.

## Previous build · 0.10.282

[Competition colours](colours.md) checks the moving jacket under floodlights and all three outfits in WebGPU. Manifest 52858e7e00a8fbb6 lists 49 payloads totalling 15,739,322 bytes. Estimated gzip size is 12,114,672 bytes.

## Previous build · 0.10.281

[Athens lighting](crosshead.md) compares two banks and follows the first fence from the saddle. Manifest c2fd394f6b29a414 lists 49 payloads totalling 15,738,232 bytes. Estimated gzip size is 12,114,241 bytes.

## Previous build · 0.10.280

[Night final](final-sky.md) checks the saddle approach and two diagnostic lenses under floodlights. Manifest 0052a5e436f18bb0 lists 49 payloads totalling 15,736,938 bytes. Estimated gzip size is 12,113,710 bytes.

## Previous build · 0.10.279

[Rider jacket](sleeve-head.md) compares the revised shoulder through a jump and checks both renderers. Manifest 95923aa33b551074 lists 49 payloads totalling 15,736,006 bytes. Estimated gzip size is 12,113,286 bytes.

## Previous build · 0.10.278

[Athens grandstand shade](roof-grass.md) checks the light transition against four broadcast samples and replays the first triple on both renderers. Manifest 6f612d70ae33f9f5 lists 49 payloads totalling 15,735,230 bytes. Estimated gzip size is 12,112,997 bytes.

## Previous build · 0.10.277

[Spectator optics](crowd-optics.md) compares the close banks at both detail levels and across renderers. Manifest 120e043e37862ead lists 49 payloads totalling 15,735,099 bytes. Estimated gzip size is 12,112,932 bytes.

## Previous build · 0.10.276

[Athens combinations](combination-palms.md) compares the first triple on grass and checks the approach on sand. Manifest b862618f3c7c9af1 lists 49 payloads totalling 15,733,887 bytes. Estimated gzip size is 12,112,385 bytes.

## Previous build · 0.10.275

[Rider stock](stock-fold.md) compares the knot and pin at replay zoom and the collar in motion. Manifest ee8bf555d4b92929 lists 49 payloads totalling 15,731,863 bytes. Estimated gzip size is 12,111,521 bytes.

## Previous build · 0.10.274

[Jaw lighting](jaw-light.md) compares the join on both paths and measures the edge across three head poses. Manifest 4c7d1bf10c491417 lists 49 payloads totalling 15,731,137 bytes. Estimated gzip size is 12,111,184 bytes.

## Previous build · 0.10.273

[Earlier rounds](prior-strides.md) shows the ground after landing in WebGL 2 and WebGPU and records preparation cost. Manifest c68e4ab3242ab880 lists 49 payloads totalling 15,729,977 bytes. Estimated gzip size is 12,110,769 bytes.

## Previous build · 0.10.272

[Sand at breakover](heel-release.md) shows the release in both rendering paths and checks live versus restored patches. Manifest 7464ca0cd9d5a9b3 lists 49 payloads totalling 15,728,860 bytes. Estimated gzip size is 12,110,205 bytes.

## Previous build · 0.10.271

[Hind leg clearance in flight](flight-hocks.md) includes a matched Trackside comparison and measurements from all ten Challenge routes. Manifest 1468654e29bf32c2 lists 49 payloads totalling 15,728,298 bytes. Estimated gzip size is 12,109,915 bytes.

## Previous build · 0.10.270

[Head carriage in flight](flight-jaw.md) compares the previous and current release, with the grey on sand and the bay on grass. Manifest 3a5a497dc76323f1 lists 49 payloads totalling 15,728,192 bytes. Estimated gzip size is 12,109,886 bytes.

## Previous build · 0.10.269

[The fishing boat vertical](caique.md) shows both camera angles and the checks for the falling pole. Manifest e17af78a876672e1 lists 49 payloads totalling 15,727,937 bytes. Estimated gzip size is 12,109,745 bytes.

## Previous build · 0.10.268

[Tail ends after landing](tail-tips.md) shows the bay and grey through the first Athens combination. It includes the compact scenery comparison and clearance checks. Manifest 94aa842d9add7024 lists 49 payloads totalling 15,725,925 bytes. Estimated gzip size is 12,108,882 bytes.

## Previous build · 0.10.267

[Ground beneath the relay horse](relay-floor.md) shows the same canter and jump on both surfaces, with a comparison against the static oval. Manifest 90844eb2c88ac398 lists 49 payloads totalling 15,725,839 bytes. Estimated gzip size is 12,108,822 bytes.

## Previous build · 0.10.266

[Tracking the stands](relay-stand.md) shows the audience moving through a jump, the earlier static view and a replay distance check. Manifest 9b25a0e8e828f800 lists 49 payloads totalling 15,723,755 bytes. Estimated gzip size is 12,107,849 bytes.

## Previous build · 0.10.265

[The approach to water](pool-camera.md) includes the comparison in WebGPU, a WebGL2 sequence and geometric visibility checks for six courses. Manifest 9c6d6e7a71de9d71 lists 49 payloads totalling 15,721,962 bytes. Estimated gzip size is 12,107,058 bytes.

## Previous build · 0.10.264

[Video board geometry](video-board.md) includes matched small and large feeds and a count of the triangles submitted through the first combination. Manifest 6cf623dbff01b3a2 lists 49 payloads totalling 15,721,712 bytes. Estimated gzip size is 12,106,959 bytes.

## Previous build · 0.10.263

[Palms at open water](palms.md) includes a matched WebGL2 chase and a WebGPU Portrait sequence. Manifest 56cd498f4bfb05fc lists 49 payloads totalling 15,721,346 bytes. Estimated gzip size is 12,106,823 bytes.

## Previous build · 0.10.262

[The first stride away](light-seat.md) includes a side comparison, a Trackside pass and a WebGPU sand sequence. Manifest 920d21eef09d4d52 lists 49 payloads totalling 15,720,344 bytes. Estimated gzip size is 12,106,292 bytes.

## Previous build · 0.10.261

[Daylight in the stands](terrace-light.md) includes matched roof shadows and a Trackside ride past the stands. Manifest c49b2314eb82a84d lists 49 payloads totalling 15,720,038 bytes. Estimated gzip size is 12,106,160 bytes.

## Previous build · 0.10.260

[The rider over the fence](flying-coat.md) includes a half-speed cloth comparison and a Trackside replay at normal speed. Manifest cf908c0b3289900a lists 49 payloads totalling 15,719,380 bytes. Estimated gzip size is 12,105,770 bytes.

## Previous build · 0.10.259

[Hindquarter motion](thigh-motion.md) checks the outer thigh on nine jumps in Athens, Rome and London. Manifest 242989b5940ea58d lists 49 payloads totalling 15,718,876 bytes. Estimated gzip size is 12,105,583 bytes.

## Previous build · 0.10.258

[Hoof spray](water-spray.md) tracks eight contacts across the first cross-country pond. Manifest 2bd95abfab08c043 lists 49 payloads totalling 15,718,868 bytes. Estimated gzip size is 12,105,566 bytes.

## Previous build · 0.10.257

[Light in the water jump](pool-light.md) compares clean flight and controlled strikes. Manifest 36de19da140ba27b lists 49 payloads totalling 15,717,179 bytes. Estimated gzip size is 12,104,884 bytes.

## Previous build · 0.10.256

[Grandstand shadow at the finish](running-rail.md) checks the light across the turf, three boards, apron and paving. Manifest 15d5eabecd7fd3a1 lists 49 payloads totalling 15,715,988 bytes. Estimated gzip size is 12,104,375 bytes.

## Previous build · 0.10.255

[Contact at the bit](snaffle.md) checks the mouthpiece and cheek straps in motion after landing. Manifest 42c90ebd20115659 lists 49 payloads totalling 15,714,979 bytes. Estimated gzip size is 12,103,908 bytes.

## Previous build · 0.10.254

[Helmet to collar](swept-hair.md) follows the hair from profile to rear view and checks the collar throughout 216 jumps. Manifest aa81365909badba1 lists 49 payloads totalling 15,713,274 bytes. Estimated gzip size is 12,103,268 bytes.

## Previous build · 0.10.253

[Helmet harness in profile](helmet-strap.md) checks the strap normals through the turn beneath the jaw. Manifest ab7dd40067ca626d lists 49 payloads totalling 15,712,602 bytes. Estimated gzip size is 12,103,094 bytes.

## Previous build · 0.10.252

[Cheek pigment and surface grain](skin-detail.md) includes an Athens Close-up replay and checks both face resolutions. Manifest fa09140c77ed2398 lists 49 payloads totalling 15,712,098 bytes. Estimated gzip size is 12,102,881 bytes.

## Previous build · 0.10.251

[Pupil and lid contact](rider-iris.md) covers eyelid motion on both renderers and all three riders in the mesh tests. Manifest 9a7624d69ae80bab lists 49 payloads totalling 15,711,593 bytes. Estimated gzip size is 12,102,588 bytes.

## Previous build · 0.10.250

[Grass at hoof height](grass-roots.md) measures root spacing, shadow stability and CPU update cost. Manifest 32dd2ada9eab0478 lists 49 payloads totalling 15,709,786 bytes. Estimated gzip size is 12,101,887 bytes.

## Previous build · 0.10.249

[Sunlight through individual blades](sunlit-leaves.md) tracks the effect of the new lighting on standing and flattened grass. Manifest cfb067f1f136b6fa lists 49 payloads totalling 15,709,619 bytes. Estimated gzip size is 12,101,791 bytes.

## Previous build · 0.10.248

[Riding into the sun](sunlit-grass.md) compares the same strip of grass looking toward and away from the light in both renderers. Manifest 9c4d6444f9750b02 lists 49 payloads totalling 15,709,363 bytes. Estimated gzip size is 12,101,678 bytes.

## Previous build · 0.10.247

[A closer view of the supporters](crowd-faces.md) checks head tracking, scene reloads and the cost in gameplay. Manifest 2e9e825624b3e6a6 lists 49 payloads totalling 15,708,467 bytes. Estimated gzip size is 12,101,356 bytes.

## Previous build · 0.10.246

[The Athens supporters](danish-flags.md) shows the stand from the infield and checks moving cloth. Manifest 671e141947ca758e lists 49 payloads totalling 15,707,152 bytes. Estimated gzip size is 12,100,871 bytes.

## Previous build · 0.10.245

[The free ends of the tail](free-locks.md) compares isolated and Trackside movement through the landing. Manifest d13667ae3a501e90 lists 49 payloads totalling 15,705,261 bytes. Estimated gzip size is 12,099,970 bytes.

## Previous build · 0.10.244

[Above the stands in Attica](attica-sky.md) compares moving Trackside views of the same grass oxer. Manifest d9b43d350827dec7 lists 49 payloads totalling 15,704,883 bytes. Estimated gzip size is 12,099,804 bytes.

## Previous build · 0.10.243

[The coat through landing](jacket-motion.md) includes a half speed comparison and an Athens Trackside clip. Manifest 234fe95d3949ab33 lists 49 payloads totalling 15,704,542 bytes. Estimated gzip size is 12,099,580 bytes.

## Previous build · 0.10.242

[The outer thigh over the folded leg](outer-thigh.md) compares two leads at three levels of detail and includes a moving Athens comparison. Manifest 8f1e8418ae7b7a49 lists 49 payloads totalling 15,704,329 bytes. Estimated gzip size is 12,099,448 bytes.

## Previous build · 0.10.241

[Sunlight on brushed hair](hair-light.md) shows the moving bay from two sides at Athens Challenge 7. Manifest 2350671a2d78c167 lists 49 payloads totalling 15,703,429 bytes. Estimated gzip size is 12,098,783 bytes.

## Previous build · 0.10.240

[A continuous pool edge](liner.md) checks the liner and foliage on both rendering paths. Manifest aa94371ab5e7bfa9 lists 49 payloads totalling 15,702,117 bytes. Estimated gzip size is 12,098,281 bytes.

## Previous build · 0.10.239

[Limestone at the water jump](limestone.md) compares the same flight with the old and new banks and checks the marked riding width. Manifest 1da9aaa45ee16d91 lists 49 payloads totalling 15,701,557 bytes. Estimated gzip size is 12,098,015 bytes.

## Previous build · 0.10.238

[Wind at the water jump](palm-wind.md) checks clearance through the wind cycle and compares the approach on both renderers. Manifest aa8698f494a37df4 lists 49 payloads totalling 15,699,960 bytes. Estimated gzip size is 12,097,223 bytes.

## Previous build · 0.10.237

[Reading the Athens double](ionic-waves.md) compares the two elements in the follow camera and documents pole clearance. Manifest b8641633941cdc31 lists 49 payloads totalling 15,698,493 bytes. Estimated gzip size is 12,096,538 bytes.

## Previous build · 0.10.236

[Keeping the sky and crowd in view](sky-flag-view.md) compares fourteen lossless frame pairs and records triangle counts. Manifest 33f896c8708faee7 lists 49 payloads totalling 15,697,173 bytes. Estimated gzip size is 12,095,965 bytes.

## Previous build · 0.10.235

[Beneath the horse](body-light.md) compares the turn on both surfaces and checks the first draw on both renderers. Manifest 46e397ea1848ecf2 lists 49 payloads totalling 15,696,659 bytes. Estimated gzip size is 12,095,719 bytes.

## Previous build · 0.10.234

[Following the bit through the turn](canter-contact.md) compares the visible length of both reins across all six mounts. Manifest 5beebb34ba89bff7 lists 49 payloads totalling 15,695,812 bytes. Estimated gzip size is 12,095,245 bytes.

## Previous build · 0.10.233

[Following the neck on landing](landing-hands.md) compares both elbows across forty landings in ten venues. Manifest a947618cd1ff788d lists 49 payloads totalling 15,695,286 bytes. Estimated gzip size is 12,094,965 bytes.

## Previous build · 0.10.232

[Selene in motion](silver-tail.md) compares the chase view and follows the tail through a landing in shade. Manifest 04c827ae0e5f39a1 lists 49 payloads totalling 15,694,659 bytes. Estimated gzip size is 12,094,693 bytes.

## Previous build · 0.10.231

[Selene in afternoon light](selene.md) compares the coat on the same turn in shade and sunlight. Manifest 0e366f592f26ec02 lists 49 payloads totalling 15,694,539 bytes. Estimated gzip size is 12,094,629 bytes.

## Previous build · 0.10.230

[Grass under the moving horse](blade-light.md) checks the shadow on the grass and at the hoof as the grey turns. Manifest 39c2f4f06be45647 lists 49 payloads totalling 15,694,274 bytes. Estimated gzip size is 12,094,518 bytes.

## Previous build · 0.10.229

[Crossing the shadow of the stand](roof-light.md) compares the two surfaces on the approach and shows a grey rounding the turn. Manifest 0645ea08af14f342 lists 49 payloads totalling 15,693,685 bytes. Estimated gzip size is 12,094,344 bytes.

## Previous build · 0.10.228

[Flags along the front row](rail-flags.md) shows a close comparison and the opening line. Manifest 8fa8494345970e1f lists 49 payloads totalling 15,693,094 bytes. Estimated gzip size is 12,094,187 bytes.

## Previous build · 0.10.227

[Rake lines after a few rounds](sand-lines.md) compares the changing sand on the Monaco approach. Manifest 5e33dbc509c14e0a lists 49 payloads totalling 15,691,510 bytes. Estimated gzip size is 12,093,626 bytes.

## Previous build · 0.10.226

[Light across the ridges](ridge-sun.md) compares the sky and terrain in Athens, Monaco and Calgary. Manifest 26c31622a43238d8 lists 49 payloads totalling 15,690,193 bytes. Estimated gzip size is 12,093,151 bytes.

## Previous build · 0.10.225

[Wear on the competition line](managed-turf.md) compares the grass around the first combination in Athens. Manifest c78c37fb1a5506ee lists 49 payloads totalling 15,689,429 bytes. Estimated gzip size is 12,092,638 bytes.

## Previous build · 0.10.224

[Taking contact after landing](bit-response.md) shows the change in the mouth over one second of replay. Manifest 9bdb0ce1a72466f7 lists 49 payloads totalling 15,689,059 bytes. Estimated gzip size is 12,092,462 bytes.

## Previous build · 0.10.223

[Lifting into the blue gate](hind-push.md) tracks the upward movement of horse and rider across 21 efforts. Manifest c1588353a4312182 lists 49 payloads totalling 15,686,094 bytes. Estimated gzip size is 12,091,369 bytes.

## Previous build · 0.10.222

[Rebalancing after a vertical](rebalance.md) checks the return to canter and the rider’s contact on both reins. Manifest c95664e926fd9f20 lists 49 payloads totalling 15,685,863 bytes. Estimated gzip size is 12,091,238 bytes.

## Previous build · 0.10.221

[The courtyard gate](courtyard.md) follows one effort through three cameras and two renderers. Manifest 9d6cb4ef2d63b153 lists 49 payloads totalling 15,685,457 bytes. Estimated gzip size is 12,091,062 bytes.

## Previous build · 0.10.220

[Hooves on turf](turf-brush.md) isolates the walking impacts and compares walk, canter and acceleration at matched levels. Manifest 1959c3a9edc85961 lists 49 payloads totalling 15,682,367 bytes. Estimated gzip size is 12,089,841 bytes.

## Previous build · 0.10.219

[Paired steps on loose footing](dry-grit.md) compares the same event lists and separates the sound of tack from the hooves. Manifest d7ed40448cf6c569 lists 49 payloads totalling 15,682,211 bytes. Estimated gzip size is 12,089,796 bytes.

## Previous build · 0.10.218

[A blink below the visor](waterline.md) checks the resting gaze, closure and reopening under two renderers. Manifest ae4c378ba7bdfde6 lists 49 payloads totalling 15,681,858 bytes. Estimated gzip size is 12,089,608 bytes.

## Previous build · 0.10.217

[Mouth and chin in profile](resting.md) compares the first rider in four views and covers all riders in the mesh tests. Manifest 18b3ebadf9fa7b6e lists 49 payloads totalling 15,681,816 bytes. Estimated gzip size is 12,089,597 bytes.

## Previous build · 0.10.216

[Hair over the browband](browband.md) compares two mounts under both renderers and follows a third through takeoff. Manifest 313ed8fe177b168b lists 49 payloads totalling 15,681,683 bytes. Estimated gzip size is 12,089,531 bytes.

## Previous build · 0.10.215

[Wind at the timing end](gust.md) compares the row over the press box through a passing gust. Manifest 15d27e6e8d953fae lists 49 payloads totalling 15,681,082 bytes. Estimated gzip size is 12,089,284 bytes.

## Previous build · 0.10.214

[Grass update cost](grass-cost.md) records time spent preparing the visible grass at two densities and checks the same hind contact. Manifest 4b72cd666e776d4c lists 49 payloads totalling 15,680,219 bytes. Estimated gzip size is 12,088,886 bytes.

## Previous build · 0.10.213

[The first stride back on grass](yield.md) follows one hind shoe into the turf and tests the same sequence in reverse. Manifest 5da6e0fb9c6121d4 lists 49 payloads totalling 15,679,998 bytes. Estimated gzip size is 12,088,834 bytes.

## Previous build · 0.10.212

[Reading the end board](amber-clock.md) compares the original and revised clock at three distances with a fixed score. Manifest cc99be5380e3b957 lists 49 payloads totalling 15,679,902 bytes. Estimated gzip size is 12,088,804 bytes.

## Previous build · 0.10.211

[Spectators along the rope](onlookers.md) compares the bank from Trackside on both rendering paths. Manifest 0150f5912204fbad lists 49 payloads totalling 15,678,802 bytes. Estimated gzip size is 12,088,306 bytes.

## Previous build · 0.10.210

[A highlight ahead of the saddle](withers.md) follows the same patch of skin on both rendering paths. Manifest 54a1ad775549146f lists 49 payloads totalling 15,677,639 bytes. Estimated gzip size is 12,087,803 bytes.

## Previous build · 0.10.209

[Shadow steps on the coat](shadow-steps.md) isolates a stepped shadow and checks the ground at contact. Manifest 891362eeae30e9c4 lists 49 payloads totalling 15,676,766 bytes. Estimated gzip size is 12,087,501 bytes.

## Previous build · 0.10.208

[Loose hair over the neck](locks.md) compares the ends of the mane during a jumping effort and from Trackside. Manifest d8159089eb7c8b01 lists 49 payloads totalling 15,676,766 bytes. Estimated gzip size is 12,087,523 bytes.

## Previous build · 0.10.207

[Fitting the clinches](clinch.md) compares the wall at contact and during the sand spray. Manifest 06bbcac95ad243d8 lists 49 payloads totalling 15,676,025 bytes. Estimated gzip size is 12,087,196 bytes.

## Previous build · 0.10.206

[Compression under the shoe](sand-load.md) compares the first contact, loaded print and displaced sand after release. Manifest 0b8cd901c20d39b1 lists 49 payloads totalling 15,675,286 bytes. Estimated gzip size is 12,086,973 bytes.

## Previous build · 0.10.205

[Ground outside the WebGPU camera](ground-frame.md) checks 13 lossless views of three types of ground, including the turn back to ditch four. Manifest 267e22c34d53aa57 lists 49 payloads totalling 15,674,622 bytes. Estimated gzip size is 12,086,594 bytes.

## Previous build · 0.10.204

[Ditch geometry after a turn](field-cut.md) compares the three ditch approaches on both backends and reproduces a stale terrain buffer. Manifest 4e515bae37a0b0af lists 49 payloads totalling 15,674,534 bytes. Estimated gzip size is 12,086,542 bytes.

## Previous build · 0.10.203

[A split hem over the saddle](drape.md) compares the moving jacket in a rear view and checks clearance against both thighs. Manifest 91ef2ed7b4788220 lists 49 payloads totalling 15,674,518 bytes. Estimated gzip size is 12,086,531 bytes.

## Previous build · 0.10.202

[The folded elbow](sleeve.md) shows the rider over the seventh fence and checks the surface through a sweep of elbow angles. Manifest e281acb67e25b548 lists 49 payloads totalling 15,673,099 bytes. Estimated gzip size is 12,085,840 bytes.

## Previous build · 0.10.201

[The standing audience](guests.md) compares the Athens decks and tests the support and gaze of the standing guests. Manifest c7418b9a060a86d0 lists 49 payloads totalling 15,671,532 bytes. Estimated gzip size is 12,085,157 bytes.

## Previous build · 0.10.200

[The Athens collecting ring](entrance.md) checks the open horse passage, both viewing decks and the approach to the aqueduct. Manifest 38e7ae835ca41ef1 lists 49 payloads totalling 15,669,517 bytes. Estimated gzip size is 12,084,266 bytes.

## Previous build · 0.10.199

[Dry patches on the approach](summer.md) compares two renderers at the start, approach and recovery. Manifest 2a23540dddb4d04b lists 49 payloads totalling 15,666,207 bytes. Estimated gzip size is 12,082,525 bytes.

## Previous build · 0.10.198

[How the ears settle after landing](pinna.md) compares the forward bend and rebound of the ears and checks the roots during a flick. Manifest 8ab7b4f1efdd1688 lists 49 payloads totalling 15,665,796 bytes. Estimated gzip size is 12,082,300 bytes.

## Previous build · 0.10.197

[Horse brow in three views](forehead.md) compares a three-quarter view, front and profile across both drawing paths. Manifest 33fec6461db06444 lists 49 payloads totalling 15,664,963 bytes. Estimated gzip size is 12,081,942 bytes.

## Previous build · 0.10.196

[Opening the gloved hand](fingers.md) looks at the rein transfer, joint lengths and the staggered release during the salute. Manifest c18485aa4254a7bd lists 49 payloads totalling 15,664,327 bytes. Estimated gzip size is 12,081,720 bytes.

## Previous build · 0.10.195

[Grandstand visibility](gallery-view.md) checks the venue shells and compares complete Athens renders before and after clipping. Manifest 650406e6981e587f lists 49 payloads totalling 15,664,055 bytes. Estimated gzip size is 12,081,563 bytes.

## Previous build · 0.10.194

[Brush of grass under each hoof](grass-roll.md) compares impact levels and decay at identical timestamps. Manifest 7a3db6b0b98211f6 lists 49 payloads totalling 15,663,463 bytes. Estimated gzip size is 12,081,378 bytes.

## Previous build · 0.10.193

[Leather at the ankle](ankle.md) compares the fit of the boot above the stirrup through the jump. Manifest 2c22d55e0a30bab4 lists 49 payloads totalling 15,663,277 bytes. Estimated gzip size is 12,081,293 bytes.

## Previous build · 0.10.192

[Quilting and the free corner](pad.md) compares saddlecloth drape on approach, takeoff and landing. Manifest 014aea6aa2712caf lists 49 payloads totalling 15,663,035 bytes. Estimated gzip size is 12,081,182 bytes.

## Previous build · 0.10.191

[Rider profile in motion](profile.md) follows the mouth and chin through a turn with paired WebGL 2 and WebGPU views. Manifest 07bb232dfded53d8 lists 49 payloads totalling 15,661,915 bytes. Estimated gzip size is 12,080,709 bytes.

## Previous build · 0.10.190

[Tail silhouette over a fence](fringe.md) follows the ends of the tail at Athens fence seven and checks ten Challenge courses. Manifest 42e64e15262a4c6c lists 49 payloads totalling 15,661,773 bytes. Estimated gzip size is 12,080,668 bytes.

## Previous build · 0.10.189

[Fine grass under a moving camera](grass-edge.md) compares a patch of the field during the descent and landing at fence seven. Manifest fe3f9a36cbd91269 lists 49 payloads totalling 15,661,560 bytes. Estimated gzip size is 12,080,537 bytes.

## Previous build · 0.10.188

[Copper in a dark bay coat](copper.md) tracks Thalia through the same effort with three views of the pigment change. Manifest f9ef7d9ce7d98c03 lists 49 payloads totalling 15,661,092 bytes. Estimated gzip size is 12,080,293 bytes.

## Previous build · 0.10.187

[Athens from the blue gate](balconies.md) checks the two-storey pavilion, crowd continuity and moving views around fence seven. Manifest 778d1f30f575e5e6 lists 49 payloads totalling 15,660,230 bytes. Estimated gzip size is 12,079,968 bytes.

## Previous build · 0.10.186

[The sole and coronary band](coronet.md) compares the heel in profile and from underneath at the same landing tick. Manifest d26f53c49b130f8e lists 49 payloads totalling 15,658,059 bytes. Estimated gzip size is 12,079,060 bytes.

## Previous build · 0.10.185

[The pastern under load](pastern.md) measures four gaits and the handover between forefeet on landing. Manifest a761b2f0fc7f6aab lists 49 payloads totalling 15,656,257 bytes. Estimated gzip size is 12,078,374 bytes.

## Previous build · 0.10.184

[The trot on sand](sand-roll.md) measures the decay under a loaded diagonal and compares six matched audio renders. Manifest 23c1003e34e168c6 lists 49 payloads totalling 15,655,665 bytes. Estimated gzip size is 12,078,035 bytes.

## Previous build · 0.10.183

[Movement below the dock](stream.md) checks hind leg clearance, 216 landings and the older height and timing limits. Manifest c071a99e91038479 lists 49 payloads totalling 15,655,356 bytes. Estimated gzip size is 12,077,870 bytes.

## Previous build · 0.10.182

[White arches at Athens](span.md) checks the new wings and both falling rails on two detail settings. Manifest 3ea74ca7e44f29fd lists 49 payloads totalling 15,655,236 bytes. Estimated gzip size is 12,077,845 bytes.

## Previous build · 0.10.181

[Helmet shade through a turn](peak.md) compares matched portraits in daylight and follows the rider through a turn. Manifest 89adf8e762d01a51 lists 49 payloads totalling 15,653,536 bytes. Estimated gzip size is 12,077,028 bytes.

## Previous build · 0.10.180

[Neck and jaw in motion](nape.md) shows the corrected jaw blend and checks normal changes across 442 poses per rider and detail setting. Manifest 987a6c66f6f10bf3 lists 49 payloads totalling 15,652,166 bytes. Estimated gzip size is 12,076,498 bytes.

## Previous build · 0.10.179

[Plaits in the jumping ring](plaits.md) compares the two grooms and measures the roots on both moving meshes. Manifest c72f77318d358093 lists 49 payloads totalling 15,652,053 bytes. Estimated gzip size is 12,076,432 bytes.

## Previous build · 0.10.178

[The venue light](sun-link.md) checks a moving shadow target through a seek and counts live draws in both renderers. Manifest 0184f09f7c01b47d lists 49 payloads totalling 15,650,035 bytes. Estimated gzip size is 12,075,458 bytes.

## Previous build · 0.10.177

[A continuous seam](stitching.md) compares the first jump and exit from behind and from the saddle quarter. Manifest bb611b72386610ce lists 49 payloads totalling 15,650,143 bytes. Estimated gzip size is 12,075,493 bytes.

## Previous build · 0.10.176

[Bright sand in Monaco](white.md) compares each WebGPU lens with a light chart and repeats three sunny rounds. Manifest 9708c1f68d1e71ca lists 49 payloads totalling 15,649,885 bytes. Estimated gzip size is 12,075,357 bytes.

## Previous build · 0.10.175

[Flowers at riding distance](beds.md) compares four views of Athens and reports full frame costs. Manifest e527110d90cca45a lists 49 payloads totalling 15,649,597 bytes. Estimated gzip size is 12,075,248 bytes.

## Previous build · 0.10.174

[Summer daylight](noon.md) compares Follow and Trackside views, then three full arenas in daylight. Manifest b57102bdb23eb001 lists 49 payloads totalling 15,648,722 bytes. Estimated gzip size is 12,074,888 bytes.

## Previous build · 0.10.173

[Leather at the bit](keeper.md) follows both rein ends over the first Athens fence. Manifest 31a5eaceb42ded55 lists 49 payloads totalling 15,648,558 bytes. Estimated gzip size is 12,074,865 bytes.

## Previous build · 0.10.172

[The jaw over the fence](lips.md) follows the mouth and the whiskers through the first Athens effort. Manifest ef7848a3d0dbc858 lists 49 payloads totalling 15,647,175 bytes. Estimated gzip size is 12,074,249 bytes.

## Previous build · 0.10.171

[Over the ears](saddle-view.md) follows the first jump and a right bend in Athens. Manifest 8c7b604949f96cb9 lists 49 payloads totalling 15,646,254 bytes. Estimated gzip size is 12,073,878 bytes.

## Previous build · 0.10.170

[The foot settling on the surface](pad.md) includes matched walk, trot, canter and gallop excerpts. Manifest 96fdf693a7958d1b lists 49 payloads totalling 15,645,855 bytes. Estimated gzip size is 12,073,660 bytes.

## Previous build · 0.10.169

[Inside the timing room](jury.md) compares both sides of the gallery in daylight and under floodlights. Manifest 291d4aff5dc3db45 lists 49 payloads totalling 15,645,421 bytes. Estimated gzip size is 12,073,311 bytes.

## Previous build · 0.10.168

[Where the neck meets the shoulder](brachial.md) compares the first jump through takeoff, flight and recovery in isolation. Manifest d1b8ed9ad375599b lists 49 payloads totalling 15,644,069 bytes. Estimated gzip size is 12,072,644 bytes.

## Previous build · 0.10.167

[Fabric at the knee](piping.md) compares the left leg through takeoff and flight with the opposite leg on WebGPU. Manifest af910f788a485d94 lists 49 payloads totalling 15,643,816 bytes. Estimated gzip size is 12,072,545 bytes.

## Previous build · 0.10.166

[The yellow gallery](fascia.md) compares the judges’ box from the rail and the course by day and at night. Manifest 76f9e39e364b3637 lists 49 payloads totalling 15,642,801 bytes. Estimated gzip size is 12,072,129 bytes.

## Previous build · 0.10.165

[Riding a right bend](aids.md) shows the boot, rein and elbow on the replay at six metres per second. Manifest 2b47f4bc540f9fd8 lists 49 payloads totalling 15,640,311 bytes. Estimated gzip size is 12,071,011 bytes.

## Previous build · 0.10.164

[Ground at riding distance](weave.md) compares the fixed overhead patch and Follow view on sand and grass. Manifest 57fb26078ba30f4f lists 49 payloads totalling 15,640,016 bytes. Estimated gzip size is 12,070,852 bytes.

## Previous build · 0.10.163

[Breeze at fence five](cycad.md) compares the silhouette of each leaf, head and skirt of flowers during a gust. Manifest 2b5a782e446c2a4d lists 49 payloads totalling 15,639,177 bytes. Estimated gzip size is 12,070,416 bytes.

## Previous build · 0.10.162

[Pegasus on the turn](pegasus.md) shows a guided challenge ride, rider view and trackside inspection. Manifest da77f429b977b4a8 lists 49 payloads totalling 15,637,924 bytes. Estimated gzip size is 12,069,837 bytes.

## Previous build · 0.10.161

[Results at the timing end](matrix.md) shows the approach to the new Athens screen in daylight and under floodlights. Manifest eba3e80c80ec6fa1 lists 49 payloads totalling 15,634,852 bytes. Estimated gzip size is 12,068,644 bytes.

## Previous build · 0.10.160

[Complexion in motion](complexion.md) covers texture placement and the remaining facial work. Manifest 54eb52a2b02827a1 lists 49 payloads totalling 15,632,757 bytes. Estimated gzip size is 12,067,690 bytes.

## Previous build · 0.10.159

[Hind leg at the fold](hamstrings.md) compares the upper thigh before and after the skin correction. Manifest 77d83df479659f23 lists 49 payloads totalling 15,631,244 bytes. Estimated gzip size is 12,066,927 bytes.

## Previous build · 0.10.158

[Coat highlights in motion](polish.md) compares the bay in low light and daylight. Manifest 3443d65a43401537 lists 49 payloads totalling 15,631,024 bytes. Estimated gzip size is 12,066,822 bytes.

## Previous build · 0.10.157

[Outdoor reflected light](reflection.md) compares the bay at the same replay positions in Athens and Rome. Manifest a07dbfab5a1d8e69 lists 49 payloads totalling 15,629,599 bytes. Estimated gzip size is 12,066,211 bytes.

## Previous build · 0.10.156

[Daylight across the course](cast.md) compares the first approach in Athens with the view across the sand in Rome. Manifest 07a69676b2384c86 lists 49 payloads totalling 15,628,710 bytes. Estimated gzip size is 12,065,830 bytes.

## Previous build · 0.10.155

[Jacket movement](vent.md) compares the split and overlapping panels on the same jump. Manifest 7ff0a65ac1581df4 lists 49 payloads totalling 15,625,319 bytes. Estimated gzip size is 12,064,618 bytes.

## Previous build · 0.10.154

[Athens supporters from the rail](visitors.md) compares both renderers with the previous seating. Manifest 1cd17cf602008c83 lists 49 payloads totalling 15,624,644 bytes. Estimated gzip size is 12,064,191 bytes.

## Previous build · 0.10.153

[Travelling supporters](tricolour.md) compares 18 frames of cloth motion with stills on both rendering paths. Manifest 6d73ab7f5747306e lists 49 payloads totalling 15,623,611 bytes. Estimated gzip size is 12,063,771 bytes.

## Previous build · 0.10.152

[The flank in motion](hollow.md) follows one takeoff in matching views of the old and new mesh. Manifest c781036bc46666a1 lists 49 payloads totalling 15,622,839 bytes. Estimated gzip size is 12,063,262 bytes.

## Previous build · 0.10.151

[Outdoor trees from the rail and saddle](boughs.md) compares the two software renderers and follows a schooling jump. Manifest 856db1610774c601 lists 49 payloads totalling 15,622,348 bytes. Estimated gzip size is 12,063,069 bytes.

## Previous build · 0.10.150

[Athens stair and bank inspection](terracing.md) compares the previous bank, both rendering paths and the active boards. Manifest fcf7982cdf11b475 lists 49 payloads totalling 15,621,138 bytes. Estimated gzip size is 12,062,468 bytes.

## Previous build · 0.10.149

[The sound of a turning stride](stride-load.md) includes four matched gait comparisons. Manifest 8c80b6f3c3d19694 lists 49 payloads totalling 15,619,322 bytes. Estimated gzip size is 12,061,502 bytes.

## Previous build · 0.10.148

[Open rings and indoor halls](reflections.md) compares four spaces with a matched dry canter. Manifest 7803e8cc77f58456 lists 49 payloads totalling 15,618,804 bytes. Estimated gzip size is 12,061,264 bytes.

## Previous build · 0.10.147

[Sand in flight](rebound.md) compares grain paths during takeoff from the print. Manifest f274c17304dd4067 lists 49 payloads totalling 15,617,782 bytes. Estimated gzip size is 12,060,739 bytes.

## Previous build · 0.10.146

[Grass cuttings and sand grains](cuttings.md) compares both surfaces at hoof height. Manifest ddb493d36f474f67 lists 49 payloads totalling 15,617,396 bytes. Estimated gzip size is 12,060,508 bytes.

## Previous build · 0.10.145

[Curved grass blades](blades.md) compares low views by the shoe and over the print. Manifest a99dfa339393fdc3 lists 49 payloads totalling 15,615,551 bytes. Estimated gzip size is 12,059,809 bytes.

## Previous build · 0.10.144

[Eyes under the visor](collar.md) compares the rider in both graphics backends. Manifest f85e041fc500bef4 lists 49 payloads totalling 15,615,060 bytes. Estimated gzip size is 12,059,528 bytes.

## Previous build · 0.10.143

[Closing the gap under the mane](roots.md) compares the drape during approach and flight. Manifest 49f2ca74d0a97594 lists 49 payloads totalling 15,614,806 bytes. Estimated gzip size is 12,059,386 bytes.

## Previous build · 0.10.142

[The neck in extension](cervical.md) compares two moving views of the neck from the same Athens round. Manifest f39047a451908bcf lists 49 payloads totalling 15,614,694 bytes. Estimated gzip size is 12,059,352 bytes.

## Previous build · 0.10.141

[WebGPU contact shadows](depth.md) includes a Follow jump and matched crops of the tack, legs and rider. Manifest db8ac384ee8fcda9 lists 49 payloads totalling 15,613,291 bytes. Estimated gzip size is 12,058,839 bytes.

## Previous build · 0.10.140

[Three rider profiles](profile.md) compares front, three-quarter and side views. Manifest 4d388ab693de0279 lists 49 payloads totalling 15,612,045 bytes. Estimated gzip size is 12,058,283 bytes.

## Previous build · 0.10.139

[Shadows in the corner](mast.md) compares the same Athens corner on grass and sand. Manifest 61caa3d7eaed7079 lists 49 payloads totalling 15,611,847 bytes. Estimated gzip size is 12,058,195 bytes.

## Previous build · 0.10.138

[Following the rider](glance.md) isolates the head turns on the WebGPU path. Manifest e91e91b2d1b0a8b0 lists 49 payloads totalling 15,610,128 bytes. Estimated gzip size is 12,057,406 bytes.

## Previous build · 0.10.137

[Reading the crowd](forearms.md) compares the same seated group with cameras and programmes. Manifest d75bf3d76817cdfb lists 48 payloads totalling 15,608,751 bytes. Estimated gzip size is 12,056,701 bytes.

## Previous build · 0.10.136

[Open Athens tribune](tribune.md) compares the eastern seating during a schooling replay. Manifest 2de07b35202d02ff lists 48 payloads totalling 15,607,819 bytes. Estimated gzip size is 12,056,269 bytes.

## Previous build · 0.10.135

[Wind above the stands](colours.md) compares two seconds at the long side in Athens. Manifest 768d76a491680842 lists 48 payloads totalling 15,606,188 bytes. Estimated gzip size is 12,055,382 bytes.

## Previous build · 0.10.134

[Seat in flight](seat-panel.md) compares the rider over the same vertical in three poses. Manifest 7ff67e7a06ce2ba9 lists 48 payloads totalling 15,605,353 bytes. Estimated gzip size is 12,054,954 bytes.

## Previous build · 0.10.133

[Hindquarters in motion](croup.md) pairs two rear studies of the first vertical. Manifest a115894324a8c16a lists 48 payloads totalling 15,604,180 bytes. Estimated gzip size is 12,054,434 bytes.

## Previous build · 0.10.132

[Across four gaits](shoe-colour.md) pairs equal-gain samples of walk, trot, canter and gallop. Manifest 5e7eab261804adc4 lists 48 payloads totalling 15,603,743 bytes. Estimated gzip size is 12,054,255 bytes.

## Previous build · 0.10.131

[Leaving the trail](verge-audio.md) follows the sound of an acceleration across two types of footing. Manifest 2b92f58b201b18ac lists 48 payloads totalling 15,603,537 bytes. Estimated gzip size is 12,054,135 bytes.

## Previous build · 0.10.130

[Following a bend](banking.md) shows a one-second steering change from the riding camera. Manifest 3458d79c6540e564 lists 48 payloads totalling 15,602,997 bytes. Estimated gzip size is 12,053,902 bytes.

## Previous build · 0.10.129

[Between the forelegs](pectoral.md) follows the horse from below the bit through the first vertical. Manifest 101ef51106481c32 lists 48 payloads totalling 15,602,950 bytes. Estimated gzip size is 12,053,875 bytes.

## Previous build · 0.10.128

[Light across the coat](velvet.md) shows a WebGPU canter and flying change in the front three-quarter camera. Manifest b493efcefab7f6aa lists 48 payloads totalling 15,602,584 bytes. Estimated gzip size is 12,053,695 bytes.

## Previous build · 0.10.127

[The edge of the grandstand](canopy-grass.md) compares grass in direct light and shade on both renderers. Manifest ecb22f687b5537b6 lists 48 payloads totalling 15,601,819 bytes. Estimated gzip size is 12,053,403 bytes.

## Previous build · 0.10.126

[Shade in the olive groves](tree-light.md) compares projected shadows from the riding camera. Manifest cbd17925a4daa254 lists 48 payloads totalling 15,601,456 bytes. Estimated gzip size is 12,053,248 bytes.

## Previous build · 0.10.125

[Reflected outdoor light](sky-probe.md) compares two modes on both graphics paths. Manifest c99a09bfc3920cdb lists 48 payloads totalling 15,600,233 bytes. Estimated gzip size is 12,052,647 bytes.

## Previous build · 0.10.124

[Balancing the upper body](steady.md) shows a flying change in Follow. Manifest 1f3826b7b7c417f7 lists 48 payloads totalling 15,598,414 bytes. Estimated gzip size is 12,051,924 bytes.

## Previous build · 0.10.123

[Boot and stirrup](irons.md) compares the profile before and after the change. Manifest 232a60cd761d2a9b lists 48 payloads totalling 15,598,370 bytes. Estimated gzip size is 12,051,893 bytes.

## Previous build · 0.10.122

[A fitted girth](girth.md) compares the lower edge in three poses. Manifest dc4fdcf9f679c1bb lists 48 payloads totalling 15,596,860 bytes. Estimated gzip size is 12,051,274 bytes.

## Previous build · 0.10.121

[The gallop on earth](earth-sound.md) compares six seconds of identical input on each mix. Manifest 2e279a4cb5bc8070 lists 48 payloads totalling 15,595,913 bytes. Estimated gzip size is 12,050,801 bytes.

## Previous build · 0.10.120

[Breathing on WebGPU](inhale.md) shows three paired views through a breath. Manifest 8e058e62b064742d lists 48 payloads totalling 15,595,755 bytes. Estimated gzip size is 12,050,750 bytes.

## Previous build · 0.10.119

[Guard hairs in WebGPU](nap.md) compares the isolated contribution of the fine hairs at four viewing angles. Manifest d0922a4ac9cb40ef lists 48 payloads totalling 15,594,968 bytes. Estimated gzip size is 12,050,560 bytes.

## Previous build · 0.10.118

[The Attica trail](verge.md) shows the approach, a route choice and the second water crossing on both renderers. Manifest c97f492e000dc407 lists 48 payloads totalling 15,594,553 bytes. Estimated gzip size is 12,050,382 bytes.

## Previous build · 0.10.117

[Loose hair in the gallop](tail-flow.md) compares the tail silhouette at speed and records the historical test failures. Manifest ec6064cdc2e13212 lists 48 payloads totalling 15,590,862 bytes. Estimated gzip size is 12,049,085 bytes.

## Previous build · 0.10.116

[Open water in motion](ripples.md) shows a footfall and a board fault injected into the Athens game scene. Manifest 19a7ef5e8b51605f lists 48 payloads totalling 15,590,664 bytes. Estimated gzip size is 12,048,940 bytes.

## Previous build · 0.10.115

[From canter into gallop](gallop.md) compares both rides through acceleration and records hand displacement at takeoff. Manifest 5076895b060a7263 lists 48 payloads totalling 15,588,438 bytes. Estimated gzip size is 12,047,944 bytes.

## Previous build · 0.10.114

[Open water](oasis.md) compares the Athens approach and shows a second pool on sand. Manifest 3a99e2e07f45838d lists 48 payloads totalling 15,588,174 bytes. Estimated gzip size is 12,047,849 bytes.

## Previous build · 0.10.113

[Through the bend](pursuit.md) compares the first jump and a right turn from the riding camera. Manifest 3a02839db1d7e5cc lists 48 payloads totalling 15,585,424 bytes. Estimated gzip size is 12,046,607 bytes.

## Previous build · 0.10.112

[Grass under load](turf-sound.md) compares matched sounds over three passages. Manifest 36efef138e233218 lists 48 payloads totalling 15,585,182 bytes. Estimated gzip size is 12,046,516 bytes.

## Previous build · 0.10.111

[Jump pole hardware](poles.md) compares the pole ends, paint and supports in the Athens arena. Manifest 97ccb5215e86f5bd lists 48 payloads totalling 15,584,952 bytes. Estimated gzip size is 12,046,390 bytes.

## Previous build · 0.10.110

[Arena planters](planters.md) compares the changes to two groups of flowers in Athens. Manifest 8761c39db8ce1788 lists 48 payloads totalling 15,583,239 bytes. Estimated gzip size is 12,045,710 bytes.

## Previous build · 0.10.109

[Cornea and upper lid](cornea.md) compares the blink and reflection from both sides. Manifest 83e4da60a27d2aab lists 48 payloads totalling 15,580,667 bytes. Estimated gzip size is 12,044,675 bytes.

## Previous build · 0.10.108

[Landing balance](receiving-beat.md) compares descent through the first supporting beat on ten Challenge courses. Manifest 827f7ab5fb35ed92 lists 48 payloads totalling 15,579,869 bytes. Estimated gzip size is 12,044,300 bytes.

## Previous build · 0.10.107

[Horse markings](blaze.md) compares the star, blaze and snip on two renderers. Manifest a851c9796eccfc90 lists 48 payloads totalling 15,579,033 bytes. Estimated gzip size is 12,043,831 bytes.

## Previous build · 0.10.106

[Daylight under cover](shelter.md) compares a fixed pose on the approach to the shadow line. Manifest 835fef8b6625515a lists 48 payloads totalling 15,577,526 bytes. Estimated gzip size is 12,043,216 bytes.

## Previous build · 0.10.105

[Cinematic replay lenses](lens.md) follows the Athens effort from the rail and compares the close-up with the effects disabled. Manifest f6551593fef546df lists 47 payloads totalling 15,575,950 bytes. Estimated gzip size is 12,042,314 bytes.

## Previous build · 0.10.104

[Helmet in sunlight](helmet.md) compares the shape and highlight through the stride. Manifest db39f486f1a0ec3c lists 46 payloads totalling 15,573,989 bytes. Estimated gzip size is 12,041,334 bytes.

## Previous build · 0.10.103

[Rider close-up](complexion.md) compares the eye and cheek through a jump on two renderers. Manifest d770dc98273f87c2 lists 46 payloads totalling 15,572,057 bytes. Estimated gzip size is 12,040,556 bytes.

## Previous build · 0.10.102

[Printed panels](bunting.md) compares the edge of two rings under different light. Manifest 69d0245ff1b4e862 lists 45 payloads totalling 15,567,404 bytes. Estimated gzip size is 12,038,433 bytes.

## Previous build · 0.10.101

[The press walkway](walkway.md) checks both boundaries and the collecting gate in Athens and Rome. Manifest 2cc4d38bb73ed5f9 lists 45 payloads totalling 15,566,927 bytes. Estimated gzip size is 12,038,251 bytes.

## Previous build · 0.10.100

[Sunlight at the rail](rail-shadow.md) compares grass and sand at the boundary in Athens and Rome. Manifest ceaa4c663f0a9286 lists 45 payloads totalling 15,564,600 bytes. Estimated gzip size is 12,037,286 bytes.

## Previous build · 0.10.99

[Skin over the stifle](haunch.md) compares the outer thigh at three levels of detail on nine jumps. Manifest 1f9dd2b38734cc9a lists 45 payloads totalling 15,563,660 bytes. Estimated gzip size is 12,036,792 bytes.

## Previous build · 0.10.98

[Hock clearance](gaskin.md) compares two views of the Athens jump and checks 32,274 leg samples. Manifest 1340e7d8677ce7e4 lists 45 payloads totalling 15,562,319 bytes. Estimated gzip size is 12,036,235 bytes.

## Previous build · 0.10.97

[The opening frame](first-shadow.md) compares repeated draws on WebGPU and verifies the shadow footprint in both renderers. Manifest 1a02ddb5457359d4 lists 45 payloads totalling 15,562,203 bytes. Estimated gzip size is 12,036,165 bytes.

## Previous build · 0.10.96

[Timing posts](clock-line.md) compares the approach and both faces of the new clock lines. Manifest 96da620dc34e4086 lists 45 payloads totalling 15,562,092 bytes. Estimated gzip size is 12,036,114 bytes.

## Previous build · 0.10.95

[Tail tips against the rail](guard.md) compares guard hair coverage during hind-foot release in Athens. Manifest de00ca1741f251b1 lists 45 payloads totalling 15,560,410 bytes. Estimated gzip size is 12,035,360 bytes.

## Previous build · 0.10.94

[Hooves on sand](sand-sound.md) compares the same eleven seconds on sand before and after the audio change. Manifest 28b7b34251fd96fd lists 45 payloads totalling 15,560,400 bytes. Estimated gzip size is 12,035,336 bytes.

## Previous build · 0.10.93

[Sand on the hoof](horn-dust.md) compares the toe, wall and shoe through a forefoot landing on sand. Manifest 56e00b0f526daab4 lists 45 payloads totalling 15,560,335 bytes. Estimated gzip size is 12,035,306 bytes.

## Previous build · 0.10.92

[Grass at push-off](clippings.md) compares the same planted hoof in Athens and tests particle recovery across ten venues. Manifest 8670246218bfc52b lists 45 payloads totalling 15,559,009 bytes. Estimated gzip size is 12,034,679 bytes.

## Previous build · 0.10.91

[Light through grass blades](tips.md) compares a daylight landing in Athens and Aachen and checks the night surface in Athens. Manifest 0b53acf91c205113 lists 45 payloads totalling 15,557,670 bytes. Estimated gzip size is 12,033,994 bytes.

## Previous build · 0.10.90

[Sand at release](sand-release.md) compares both forefeet landing, loading and lifting on the same patch of sand. Manifest d8e235e626614df1 lists 45 payloads totalling 15,557,230 bytes. Estimated gzip size is 12,033,811 bytes.

## Previous build · 0.10.89

[WebGPU ground detail](grain.md) compares the approach and hoof-level texture in Athens, Aachen and Geneva. Manifest 9338c9ca902cbfef lists 45 payloads totalling 15,557,130 bytes. Estimated gzip size is 12,033,755 bytes.

## Previous build · 0.10.88

[Landing reins](rein-wave.md) checks contact and length through 22 stadium landings, three mesh densities and reordered seeks. Manifest af41c46cb7e884c5 lists 43 payloads totalling 15,554,167 bytes. Estimated gzip size is 12,032,296 bytes.

## Previous build · 0.10.87

[WebGPU horse coat](gpu-coat.md) tests dry and damp coats at three mesh densities and compares a moving WebGPU close-up. Manifest c5e976aedde7710b lists 43 payloads totalling 15,553,732 bytes. Estimated gzip size is 12,032,041 bytes.

## Previous build · 0.10.86

[Athens live relay](relay.md) checks the visible screen during the first jumping effort and exercises day and night views. Manifest 94d5715bded0ca84 lists 42 payloads totalling 15,542,780 bytes. Estimated gzip size is 12,028,046 bytes.

## Previous build · 0.10.85

[Horse eye transition](orbit.md) checks eyelid closure, local pigment and a 29-pose comparison across two horses. Manifest 72aae8d49dca6519 lists 42 payloads totalling 15,542,448 bytes. Estimated gzip size is 12,027,906 bytes.

## Previous build · 0.10.84

[Athens standards](standards.md) pairs 41 moving approach views with padded flag tiles at half the previous texture area. Manifest ec234f4a128a8414 lists 42 payloads totalling 15,541,096 bytes. Estimated gzip size is 12,027,267 bytes.

## Previous build · 0.10.83

[WebGPU presentation](gpu-surface.md) covers two packaged guided clears and missing normals on unlit scenery. Manifest ddbeb776d748b470 lists 42 payloads totalling 15,540,699 bytes. Estimated gzip size is 12,027,043 bytes.

## Previous build · 0.10.82

[Hearing the turf on landing](landing-sound.md) compares dry buses and includes a live ride with continuous ambience. Manifest c0d365e0aa3c2cfc lists 42 payloads totalling 15,540,522 bytes. Estimated gzip size is 12,027,003 bytes.

## Previous build · 0.10.81

[A struck timing bell](bell.md) includes isolated signals and the live clear round mix. Manifest 0492d586ffd92194 lists 42 payloads totalling 15,540,517 bytes. Estimated gzip size is 12,026,996 bytes.

## Previous build · 0.10.80

[Following the neck](follow.md) compares two cameras across 31 poses and measures 40 landings. Manifest 8b9bb7d5180da3e9 lists 42 payloads totalling 15,539,607 bytes. Estimated gzip size is 12,026,566 bytes.

## Previous build · 0.10.79

[Hoof spacing under load](pulse.md) compares both schedulers on two browser traces and includes a live ride. Manifest e4c98282b56b0665 lists 42 payloads totalling 15,539,567 bytes. Estimated gzip size is 12,026,541 bytes.

## Previous build · 0.10.78

[Tail attachment and recovery](dock-fit.md) compares 41 paired poses and checks 216 landings. Manifest f6bef3fb96caecb5 lists 42 payloads totalling 15,538,494 bytes. Estimated gzip size is 12,026,148 bytes.

## Previous build · 0.10.77

[The Athens aqueduct](aqueduct.md) includes the approach and 33 replay poses over a new two-arch fence. Manifest 24567a3306f55559 lists 42 payloads totalling 15,538,317 bytes. Estimated gzip size is 12,026,054 bytes.

## Previous build · 0.10.76

[The stand profile study](tier-profile.md) reports two sets of 48 pairs with mixed timing results. Manifest b699742a197765e1 lists 42 payloads totalling 15,536,074 bytes. Estimated gzip size is 12,024,939 bytes.

## Previous build · 0.10.75

[The floodlit blade test](tips.md) compares both densities with a no-blade control across the Athens turn. Manifest 7a21287e4fde84bd lists 42 payloads totalling 15,535,518 bytes. Estimated gzip size is 12,024,849 bytes.

## Previous build · 0.10.74

[The turf comparison](mowing.md) follows the approach and a turn across two cuts with sand controls. Manifest 3105514ed4b48bed lists 42 payloads totalling 15,535,465 bytes. Estimated gzip size is 12,024,830 bytes.

## Previous build · 0.10.73

[The stifle study](stifle.md) compares takeoff silhouettes and edge strain across 780 poses. Manifest 848e9928057536ea lists 42 payloads totalling 15,534,824 bytes. Estimated gzip size is 12,024,538 bytes.

## Previous build · 0.10.72

[Tail clearance](clearance.md) compares the loose locks across the double from two rear angles. Manifest a69e5274833a5d5d lists 42 payloads totalling 15,532,403 bytes. Estimated gzip size is 12,023,876 bytes.

## Previous build · 0.10.71

[The far rows](upper-tier.md) compares 48 pairs of views on a recorded schooling ride. Manifest e267e2f476e1e26f lists 42 payloads totalling 15,531,458 bytes. Estimated gzip size is 12,023,369 bytes.

## Previous build · 0.10.70

[Shadows under the Athens lights](crosslight.md) compares additional ground shadows from three banks through the second effort. Manifest 263d7479f1500bd6 lists 42 payloads totalling 15,530,992 bytes. Estimated gzip size is 12,023,186 bytes.

## Previous build · 0.10.69

[A signal from the gate](steward.md) shows a new opening gesture at two levels of detail and reports Follow camera timings. Manifest beffbd96c8aa2c55 lists 42 payloads totalling 15,527,596 bytes. Estimated gzip size is 12,021,780 bytes.

## Previous build · 0.10.68

[Looking through a fence](eyeline.md) shows 33 consecutive Close-up poses and verifies a backward seek to the blink. Manifest 7af0f27b2c0a90c2 lists 42 payloads totalling 15,524,492 bytes. Estimated gzip size is 12,020,272 bytes.

## Previous build · 0.10.67

[Mountains in view](ridges.md) checks the moving horizon with two detail settings. Software frame times were mixed. Manifest a7c5362b7460bb05 lists 42 payloads totalling 15,523,651 bytes. Estimated gzip size is 12,019,882 bytes.

## Previous build · 0.10.66

[Live timing](cadence.md) compares the scheduled audio intervals for 47 contacts. Both the manual pause and interrupted-display recovery passed. Manifest 4de3ae66694ec3e7 lists 42 payloads totalling 15,523,445 bytes. Estimated gzip size is 12,019,812 bytes.

## Previous build · 0.10.65

[Hoof weight and tack](ground-load.md) documents four matched gait pairs and a live recording with very slow frames. Manifest edd68991d18bdffb lists 42 payloads totalling 15,522,929 bytes. Estimated gzip size is 12,019,638 bytes.

## Previous build · 0.10.64

[Breathing at the muzzle](nostril.md) compares the fold on both sides of the face. All six horses share the breath timing with the rib cage. Manifest 25b167760324b722 lists 42 payloads totalling 15,522,184 bytes. Estimated gzip size is 12,019,373 bytes.

## Previous build · 0.10.63

[Elbow and forearm](elbow.md) compares 44 poses at each detail level. Manifest c3c761f1a07e5247 lists 42 payloads totalling 15,519,879 bytes. Estimated gzip size is 12,018,498 bytes.

## Previous build · 0.10.62

[Athens stands](long-stands.md) compares two fixed rail cameras and a side pass. Manifest ef624aba35f643ab lists 42 payloads totalling 15,517,764 bytes. Estimated gzip size is 12,017,533 bytes.

## Previous build · 0.10.61

[Opening portrait](menu-portrait.md) checks full-size portraits and compact backgrounds at two screen sizes. Manifest be8a7f483d3575cd lists 42 payloads totalling 15,516,918 bytes. Estimated gzip size is 12,017,217 bytes.

## Previous build · 0.10.60

[Hoof wall](hoof-wall.md) compares the same landing before and after reshaping the heels. Manifest eeccf412935eb91e lists 42 payloads totalling 15,516,169 bytes. Estimated gzip size is 12,016,984 bytes.

## Previous build · 0.10.59

[Athens under floodlights](attica-night.md) compares night entries on both surfaces. Manifest 4debebcbd0fee769 lists 42 payloads totalling 15,515,392 bytes. Estimated gzip size is 12,016,618 bytes.

## Previous build · 0.10.58

[Reading the turf through a turn](sward.md) compares the replay and the close-up camera. Manifest 6091bb969f8b6426 lists 42 payloads totalling 15,513,714 bytes. Estimated gzip size is 12,016,000 bytes.

## Previous build · 0.10.57

[Fence nine in Athens](meander.md) shows the new wings and the independent pole test. Manifest 0cb3d9d15f5450e1 lists 42 payloads totalling 15,511,657 bytes. Estimated gzip size is 12,014,973 bytes.

## Previous build · 0.10.56

[Tail edges in motion](silk.md) compares the Athens replay and covers six mounts. Manifest 810449c73ce014b1 lists 42 payloads totalling 15,509,482 bytes. Estimated gzip size is 12,013,919 bytes.

## Previous build · 0.10.55

[Balance over the first forefoot](arrival-balance.md) compares 40 landings and the Athens replay. Manifest 4416f794cbb2f1f8 lists 42 payloads totalling 15,508,656 bytes. Estimated gzip size is 12,013,631 bytes.

## Previous build · 0.10.54

[Trackside camera motion](pan.md) compares the stands and rider in Athens. Manifest 1145d2655e290707 lists 42 payloads totalling 15,508,442 bytes. Estimated gzip size is 12,013,528 bytes.

## Previous build · 0.10.53

[Leg contours in motion](tendons.md) compares the Paris jump and identifies remaining creases. Manifest 7ffcb755da67a3b6 lists 42 payloads totalling 15,507,019 bytes. Estimated gzip size is 12,013,038 bytes.

## Previous build · 0.10.52

[Impact and release on sand](kick.md) compares the previous and current landings. Manifest 885eaf32458ed1c6 lists 42 payloads totalling 15,505,226 bytes. Estimated gzip size is 12,012,239 bytes.

## Previous build · 0.10.51

[Sand at the ten venues](harrow.md) compares Rome and Paris. Manifest 0493b96e2858eef5 lists 42 payloads totalling 15,503,779 bytes. Estimated gzip size is 12,011,526 bytes.

## Previous build · 0.10.50

[Riding gloves](glove.md) compares the hand on the reins, the white glove at salute and the transfer. Manifest 31f95af15d19fd7f lists 42 payloads totalling 15,502,457 bytes. Estimated gzip size is 12,010,912 bytes.

## Previous build · 0.10.49

[Walking contact](walk-contact.md) compares slack and the length of each strap. Manifest 0fa3b62e6669ddc4 lists 42 payloads totalling 15,500,609 bytes. Estimated gzip size is 12,010,119 bytes.

## Previous build · 0.10.48

[Ears and forelock](ears.md) compares studio views of three horses and the view over the ears approaching a combination. Manifest 375c17e6d6f50670 lists 42 payloads totalling 15,500,458 bytes. Estimated gzip size is 12,010,050 bytes.

## Previous build · 0.10.47

[The crest in motion](crest.md) compares the approach to a rail and the neck stretch in flight. Manifest 0b99133168873c6e lists 42 payloads totalling 15,497,520 bytes. Estimated gzip size is 12,008,592 bytes.

## Previous build · 0.10.46

[Indoor rings](halls.md) compares the Paris skylight and Geneva concourse in riding cameras. Manifest ca00110946283dd5 lists 42 payloads totalling 15,496,471 bytes. Estimated gzip size is 12,008,145 bytes.

## Previous build · 0.10.45

[Hind recovery](descent.md) compares local joint motion, scoring and saved rides. Manifest 7243b91438ccd654 lists 42 payloads totalling 15,492,447 bytes. Estimated gzip size is 12,006,148 bytes.

## Previous build · 0.10.44

[Grandstands in motion](grandstands.md) includes the Athens and Rome comparisons. Manifest 4d653006988af901 lists 42 payloads totalling 15,492,307 bytes. Estimated gzip size is 12,006,090 bytes.

## Previous build · 0.10.43

[Hind clearance over the rails](hock.md) covers the changed scoring path, replay compatibility and timing tests. Manifest 2ee7c99977333d8c lists 42 payloads totalling 15,489,753 bytes. Estimated gzip size is 12,005,087 bytes.

## Previous build · 0.10.42

[Riding coats and saddlecloths](habit.md) shows the number placement in motion and describes the geometry checks. Manifest 0774e804f69ffce0 lists 42 payloads totalling 15,489,513 bytes. Estimated gzip size is 12,005,025 bytes.

## Previous build · 0.10.41

[Competition hair and neck flexion](chignon.md) includes a jump comparison. Manifest 5c92cdd2fe7c9d6f lists 42 payloads totalling 15,485,682 bytes. Estimated gzip size is 12,003,295 bytes.

## Previous build · 0.10.40

[Under the visor](visor-focus.md) compares the rider replay in Cinematic WebGL 2. Manifest 22eb171e3f772362 lists 42 payloads totalling 15,483,770 bytes. Estimated gzip size is 12,002,448 bytes.

## Previous build · 0.10.39

[Portrait at the second fence](portrait-lens.md) covers the camera path and visibility in a combination. Manifest e350553b25680d7c lists 42 payloads totalling 15,482,341 bytes. Estimated gzip size is 12,001,851 bytes.

## Previous build · 0.10.38

[Highlights on the uniform and course](exposure.md) includes a swatch test and camera comparison. Manifest 3b01bd3d84c15332 lists 42 payloads totalling 15,481,874 bytes. Estimated gzip size is 12,001,724 bytes.

## Previous build · 0.10.37

[Receiving a rail](receiving.md) compares the landing in two builds. Manifest f33462673f803507 lists 42 payloads totalling 15,480,967 bytes. Estimated gzip size is 12,001,262 bytes.

## Previous build · 0.10.36

[Flank motion](flank.md) compares a replay and isolated rib movement. Manifest c61484102b04b114 lists 42 payloads totalling 15,480,268 bytes. Estimated gzip size is 12,000,852 bytes.

## Previous build · 0.10.35

[Guard hair lighting](coat-fibres.md) compares matched frames with the outer layer visible and hidden. Manifest e568cc3baec0fea4 lists 42 payloads totalling 15,479,280 bytes. Estimated gzip size is 12,000,368 bytes.

## Previous build · 0.10.34

[Cut grass](mowing.md) compares the grass from the saddle approach, overhead and footwork cameras. Manifest f8791b24d535d458 lists 42 payloads totalling 15,478,953 bytes. Estimated gzip size is 12,000,313 bytes.

## Previous build · 0.10.33

[Opening the hip](opening.md) compares the rider’s rotation and grip through the flight. Manifest b4fd14f8bc13005e lists 42 payloads totalling 15,477,736 bytes. Estimated gzip size is 11,999,763 bytes.

## Previous build · 0.10.32

[The tail on landing](carriage-flight.md) compares the response on grass and sand. Manifest 029834f135adde68 lists 42 payloads totalling 15,477,482 bytes. Estimated gzip size is 11,999,585 bytes.

## Previous build · 0.10.31

[Rider in flight](jaw.md) compares the face and neck through a jump. Manifest 3e537355c0ce5ae0 lists 42 payloads totalling 15,477,175 bytes. Estimated gzip size is 11,999,384 bytes.

## Previous build · 0.10.30

[Under the helmet](auricle.md) compares the rider profiles. Manifest dc968a1811946f62 lists 42 payloads totalling 15,474,363 bytes. Estimated gzip size is 11,998,372 bytes.

## Previous build · 0.10.29

[The Athens double](ionic.md) shows the approach and trackside views. Manifest f245a54fb41734fc lists 42 payloads totalling 15,473,629 bytes. Estimated gzip size is 11,997,945 bytes.

## Previous build · 0.10.28

[Forelegs in flight](flight-fold.md) compares the shape of the jump and checks hoof positions across all ten Challenge courses. Manifest 2aa4cf02eb0364e7 lists 42 payloads totalling 15,472,287 bytes. Estimated gzip size is 11,997,281 bytes.

## Previous build · 0.10.27

[Hoof contact and release](foot-brush.md) covers the sound changes and verification. Manifest 7eb80f712dd42408 lists 42 payloads totalling 15,472,010 bytes. Estimated gzip size is 11,997,186 bytes.

## Previous build · 0.10.26

[Around the stands](spectators.md) compares the same section before and after the crowd change. Manifest 32cf483b00fd9ff0 lists 42 payloads totalling 15,471,845 bytes. Estimated gzip size is 11,997,114 bytes.

## Previous build · 0.10.25

[Light at the point of contact](contact-light.md) compares six cameras and measures the effect on a neutral surface. Manifest d6dfaa9036c0ddf0 lists 42 payloads totalling 15,469,839 bytes. Estimated gzip size is 11,996,249 bytes.

## Previous build · 0.10.24

[Horse eyes in profile](eye.md) compares the new eyelids and blink with the previous build. Manifest 4cdbf19b8c1ef52d lists 42 payloads totalling 15,467,520 bytes. Estimated gzip size is 11,995,313 bytes.

## Previous build · 0.10.23

[The horse’s ears and eyes](attention.md) covers the new gesture timing and pose checks. Manifest 2deaf6040d0c66c8 lists 42 payloads totalling 15,466,481 bytes. Estimated gzip size is 11,994,702 bytes.

## Previous build · 0.10.22

[Looking toward the next fence](sight.md) covers gaze tracking, the moving neck and replay checks. Manifest f4b306ab4edc9369 lists 42 payloads totalling 15,465,805 bytes. Estimated gzip size is 11,994,312 bytes.

## Previous build · 0.10.21

[Terrain and trees beyond the stands](skyline.md) compares four arena views. Manifest 6766796ee69fd9ad lists 42 payloads totalling 15,464,841 bytes. Estimated gzip size is 11,993,913 bytes.

## Previous build · 0.10.20

[Stadium reflections and coat highlights](stadium-light.md) compares the same jump in two lighting conditions. Manifest 60f346270bffcbef lists 42 payloads totalling 15,462,812 bytes. Estimated gzip size is 11,992,978 bytes.

## Previous build · 0.10.19

[Grass and sand in the jumping ring](surface-scans.md) compares the same approach and landing on both surfaces. Manifest 26dcf16231ce4fc1 lists 40 payloads totalling 12,379,357 bytes. Estimated gzip size is 9,529,527 bytes.

## Previous build · 0.10.18

[Rider portraits and hoof balance](stock.md) compares six views and four gait mixes. Manifest 063a6a7bb8f652e1 lists 36 payloads totalling 8,515,638 bytes. Estimated gzip size is 5,680,357 bytes.

## Previous build · 0.10.17

[Tail movement and fence planting](plume.md) compares the same rider view and measures five motion windows. Manifest 9faf156b18c3b65c lists 36 payloads totalling 8,511,879 bytes. Estimated gzip size is 5,678,658 bytes.

## Previous build · 0.10.16

[Gallery lighting](gallery-light.md) compares ten fixed arena views. Manifest a6e6cbe1ac8b2e3b lists 36 payloads totalling 8,510,542 bytes. Estimated gzip size is 5,677,969 bytes.

## Previous build · 0.10.15

[Riding lines](riding-lines.md) compares two Challenge jumps, fitted shoulder and elbow motion, the rider's face and arena footing. Some distortion moved down the forearm. Manifest 87d0a957fcba8865 lists 36 payloads totalling 8,507,018 bytes. Estimated gzip size is 5,676,579 bytes.

## Previous build · 0.10.14

[Thalia over the first fence](blade.md) shows the foreleg-driven shoulder, coat movement and new saddle panels. [Compare the same jump](../evidence/circuit/blade.mp4). Manifest 057683a00c979acd lists 36 payloads totalling 8,501,078 bytes. Estimated gzip size is 5,673,990 bytes. No course, scoring, audio or replay format changes.

## Previous build · 0.10.13

[Grand Prix Challenge](challenge.md) adds ten rounds, four course views, pace cues and personal gold targets. Manifest b4eb7a374b84d707 lists 36 payloads totalling 8,498,425 bytes. Estimated gzip size is 5,672,861 bytes. The new courses use separate IDs. The riding engine, geometry of prior courses and save format are unchanged.

## Previous build · 0.10.12

[Footfalls and breathing](field-audio.md) adds a 514,604-byte offline bank of 40 edited CC0 cues. Sand now carries a quieter rail drop and rebound. Manifest fa9c8b513c930fdc lists 36 payloads totalling 8,489,441 bytes. Estimated gzip size is 5,669,181 bytes. Courses, horse geometry, simulation and save format are unchanged.

## Previous build · 0.10.11

[Hindquarters and landing](dock.md) covers hind leg IK, skin and hair motion across the three presets. The existing Masters courses, controls, audio, simulation and replay format remain in place. Manifest cd94835a36f1a265 lists 35 payloads totalling 7,973,036 bytes. Estimated gzip size is 5,311,039 bytes.

## Previous build · 0.10.10

[Masters rounds and horse movement](masters.md) includes ten new circuits, a 205-joint Cinematic rig, coat and rider details, gait motion, hoof sound, grass and sand changes and projected shade. Manifest cc02de8540ee0569 lists 35 payloads totalling 7,971,610 bytes. Estimated gzip size is 5,310,615 bytes.

The numerical suite, Club and Expert input trials, 44-pose motion review, six-mount attachment checks and packaged software WebGL tests passed. Monaco retirement and replay survived reload. The packaged game resumed after switching through all three fixed graphics presets. Live hardware performance, long-session playability and art acceptance remain open.

## Previous build · 0.10.9

[Outdoor planting, glazing and stadium shade](park.md) follow the sky and ground pass. Manifest 73edc2ed5428f583 lists 35 payloads totalling 7,953,091 bytes. Estimated gzip size is 5,303,250 bytes. Course geometry, scoring, simulation and save format are unchanged.

## Previous build · 0.10.8

The [Grand Prix tour](tour.md) adds 20 routes, clear-round progression, venue skies, terrain and course-specific surface wear. Manifest d303c22749caba09 lists 35 payloads totalling 7,947,296 bytes. Gzip estimates total 5,300,851 bytes. The ride simulation is unchanged. The save reader now validates local courses against the selected venue.

The numerical suite passed, including 240 Guided clears and replay checks for the new courses. Software WebGL checks covered ten venues in Performance and two in Cinematic. The packaged game passed course selection, a Monaco save and replay, and a live Aachen main round and jump-off. GPU performance, WebGPU material parity and final art acceptance remain open.

## Previous build · 0.10.7

[Individual carriage and leg markings](carriage.md) adds six head and neck profiles for jumping. Manifest d79b36a93628b21e lists 35 payloads totalling 7,937,909 bytes. Gzip estimates total 5,296,542 bytes. Scoring, simulation and save format are unchanged.

The full numerical suite passed. After the last pigment adjustments, the production build, model validation, coat, geometry, rig and motion checks passed again. The venue survey captured 34 Performance views across ten venues on the movement build before the lower leg corrections. The final packaged game passed the desktop and phone selection checks, Monaco ride and replay, clear opening round with 32 clock comparisons, replay, dressage, country and night scene checks in software WebGL. One reload immediately after retirement timed out waiting for the archive entry. The revised test checks the committed save before reloading. It passed. Immediate reload durability still needs investigation.

## Previous build · 0.10.6

The [Grand Prix stable](stable.md) now has six body shapes, a portrait selector and individual build descriptions. Orion has a cooler black coat. Manifest f4aca038975e2b4d lists 35 payloads totalling 7,936,697 bytes. Gzip estimates total 5,295,957 bytes. The six portraits ship with the game for offline selection. Existing courses, rider pairings, riding profiles, scoring and save data remain compatible.

## Previous build · 0.10.5

[The horse’s mane](mane.md) now follows the neck through approach, flight and recovery. The ears have a rounder silhouette and the forelock has finer ends. Manifest 04517a6bb7168c4d lists 29 payloads totalling 7,768,602 bytes. Gzip estimates total 5,130,896 bytes. Simulation, audio, save format and scoring remain unchanged.

## Previous build · 0.10.4

[Photographers and supporters](press.md) adds rail-side camera crews, animated flags, closer baluster spacing and more detailed upper rows. Manifest 77fb8654d1ad8b49 lists 29 payloads totalling 7,765,395 bytes. Gzip estimates total 5,129,476 bytes. Simulation, save format, sound and scoring remain unchanged.

## Previous build · 0.10.3

[Grand Prix fence wings](wings.md) adds twelve designs, two-sided direction flags, changes to the planting and checks for independent pole drops. Manifest 19b1f82a1d84be66 lists 29 payloads totalling 7,759,448 bytes. Gzip estimates total 5,126,601 bytes. Simulation, save format, sound files and official scoring remain unchanged.

## Previous build · 0.10.2

[The Athens timing end](timing-end.md) adds an in-world live horse camera, a new control building and entrance details to jumping. Manifest e6b3d10963485680 lists 29 payloads totalling 7,750,821 bytes. Gzip estimates total 5,123,414 bytes. Simulation, saves, audio and scoring are unchanged.

## Previous build · 0.10.1

[Press stand, lighting and foreleg study](markopoulo.md) covers the 0.10.1 changes. The static build uses manifest 20633056cc3e664f with 29 payloads totalling 7,742,665 bytes. Gzip estimates total 5,119,728 bytes. The simulation and the four selected Suno edits are unchanged.

## Previous build · 0.10.0

[Grand Prix](grand-prix.md) adds ten venue settings, six playable horses and grass or sand at every stop. See the [visual checks](../evidence/circuit/venues.jpg) and the reproduction instructions in the guide.

## Previous build · 0.9.58

[Foreleg loading](elbow.md) compares the chest and elbows on both canter leads. Compression fell when a forefoot was on the ground. During the reach it increased on Cinematic and Balanced. Simulation revision 15 and the four Suno edits remain unchanged. Manifest f65ad1a895bdfca7 lists 29 payloads totalling 7,722,789 bytes. The gzip estimates sum to 5,110,456 bytes before the manifest and service worker. See the [handoff](HANDOFF.md) for outstanding work.

### Live capture

Thalia cleared all eight schooling efforts on Guided with line assistance in 46.10 seconds. The 960 × 540 Auto recording used a 680 × 383 canvas on Linux x86-64 with Chromium 156.0.8078.79 and SwiftShader WebGL 2. Over 253 browser intervals the median was 183.4 ms, p95 400 ms, p99 600 ms and the maximum 666.6 ms. The median corresponds to 5.5 fps. The results appeared after 61.76 seconds including startup. The test suite was also running during capture, so the timing is unsuitable for comparing performance between releases. Hardware GPU speed, physical controllers and Safari remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged958
    python3 -m http.server 4399 --bind 127.0.0.1 -d ../staged958

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its elbow-study-958 folder on port 8008. Git includes the game, tests and readable reports for 0.9.58. The historical archive restoration tool covers 0.9.36. See [the study](elbow.md) for the paired capture commands.

    BASE=http://127.0.0.1:4399/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4399/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4399/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4399/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/index.html#elbowRide node tests/elbow-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.57

[The landing stride](expression.md) adds movement to the brows, cheeks, lips and jaw of all three riders. The neck follows the head and upper spine. Compare Contact and Recovery in Replays → Elena · Under the visor. Simulation revision 15 and the four Suno edits remain unchanged. Manifest b2b2fe8305f42ef3 lists 29 payloads totalling 7,722,555 bytes. The gzip estimates sum to 5,110,336 bytes before the manifest and service worker.

### Live capture

Thalia cleared all eight schooling efforts on Guided with line assistance in 46.10 seconds. The 960 × 540 Auto recording used a 680 × 383 canvas on Linux x86-64 with Chromium 156.0.8078.79 and SwiftShader WebGL 2. Over 389 browser intervals the median was 116.7 ms, p95 183.4 ms, p99 416.7 ms and the maximum 600 ms. The median corresponds to 8.6 fps, below the play target. Recording adds overhead. The results appeared after 59.34 seconds including startup. Hardware GPU speed, physical controllers and Safari remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged957
    python3 -m http.server 4396 --bind 127.0.0.1 -d ../staged957

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its expression-study-957 folder on port 8008. Git includes the game, tests and readable reports for 0.9.57. The historical archive restoration tool covers 0.9.36. See [the study](expression.md) for the paired capture commands.

    BASE=http://127.0.0.1:4396/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4396/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4396/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4396/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/index.html#lookRide node tests/expression-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.56

[Over the first vertical](strain.md) follows Thalia’s neck, shoulder and mane through the jump. At the apex the number of Cinematic edges stretched beyond 150% or compressed below 50% of resting length fell from 14,090 to 7,727. Compression around the elbows still needs work. Simulation revision 15 and the four Suno edits remain unchanged. Manifest 3126f14d70593c9c lists 29 payloads totalling 7,718,155 bytes. The gzip estimates sum to 5,108,616 bytes before the manifest and service worker.

### Live capture

Thalia cleared all eight schooling efforts on Guided with line assistance in 46.10 seconds. The 960 × 540 Auto recording used a 680 × 383 canvas on Linux x86-64 with Chromium 156.0.8078.79 and SwiftShader WebGL 2. Over 408 browser intervals the median was 116.7 ms, p95 216.6 ms, p99 283.3 ms and the maximum 366.7 ms. The median corresponds to 8.6 fps, below the play target. Recording adds overhead. The results appeared after 58.70 seconds including startup. Hardware GPU speed, physical controllers and Safari remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged956
    python3 -m http.server 4393 --bind 127.0.0.1 -d ../staged956

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its strain-study-956 folder on port 8008. Git includes the game, tests and readable reports for 0.9.56. The historical archive restoration tool covers 0.9.36. See [the study](strain.md) for the paired capture commands.

    BASE=http://127.0.0.1:4393/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4393/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4393/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4393/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/index.html#strainRide node tests/strain-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.55

[Under the visor](visor.md) adds a rider close-up to Replays. Follow Elena through the first vertical and switch to Trackside at the same instant. The eyes follow the turn and the eyelids close over the iris. Cinematic on software WebGL now simplifies the venue while retaining the 100-joint horse. Simulation revision 15 and the four Suno edits remain unchanged. Manifest b445898cafe38870 lists 29 payloads totalling 7,715,524 bytes. The gzip estimates sum to 5,107,509 bytes before the manifest and service worker.

### Live capture

Thalia cleared all eight schooling efforts on Guided with line assistance in 46.10 seconds. The 960 × 540 Auto recording used a 680 × 383 canvas on Linux x86-64 with Chromium 156.0.8078.79 and SwiftShader WebGL 2. Over 388 browser intervals, the median was 133.3 ms, p95 216.7 ms, p99 383.3 ms and the maximum 533.4 ms. The median corresponds to 7.5 fps, below the play target. Recording adds overhead. The results appeared after 59.04 seconds including startup. Hardware GPU speed, physical controllers and Safari remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged955
    python3 -m http.server 4390 --bind 127.0.0.1 -d ../staged955

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its visor-study-955 folder on port 8008. Git includes the game, tests and readable reports for 0.9.55. The historical archive restoration tool covers 0.9.36. See [the study](visor.md) for the paired capture commands.

    BASE=http://127.0.0.1:4390/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4390/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4390/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4390/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/index.html#visorRide node tests/visor-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.54

[The Cinematic horse](rig.md) adds 79 corrective joints to the 21 primary joints and refines the body to 350,000 triangles with 175,002 shared vertices. Choose Settings → Picture & sound → Graphics → Cinematic for close inspection. Performance is faster on software renderers. Simulation revision 15 and the four Suno edits remain unchanged. Manifest 4fb579f3b9a09e0c lists 29 payloads totalling 7,711,286 bytes. The gzip estimates sum to 5,105,731 bytes before the manifest and service worker.

### Live capture

Thalia cleared all eight schooling efforts on Guided with line assistance in 46.10 seconds. The 960 × 540 Auto recording used a 680 × 383 canvas on Linux x86-64 with Chromium 156.0.8078.79 and SwiftShader WebGL 2. Over 395 browser intervals, the median was 116.8 ms, p95 216.7 ms, p99 333.4 ms and the maximum 516.6 ms. The median corresponds to 8.6 fps, below the play target. Recording adds overhead. The results appeared after 59.48 seconds including startup. Hardware GPU speed, physical controllers and Safari remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged954
    python3 -m http.server 4385 --bind 127.0.0.1 -d ../staged954

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its rig-study-954 folder on port 8008. Git includes the game, tests and readable reports for 0.9.54. The historical archive restoration tool covers 0.9.36. See [the study](rig.md) for the paired capture commands.

    BASE=http://127.0.0.1:4385/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4385/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4385/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4385/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/index.html#rigRide node tests/rig-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.53

[Hoofbeats and the rider](hoof.md) replaces the dry click on grass, sand and earth with a softer impact and a short roll into the surface. The rider has a new facial profile, shaded eyes and moving lids. Listen to a full round or compare four gaits on the review page. Simulation revision 15 and the four Suno edits remain unchanged. Manifest 85562e2bf8d27fcd lists 29 payloads totalling 7,703,717 bytes. The gzip estimates sum to 5,102,508 bytes before the manifest and service worker.

### Live capture

Thalia cleared all eight schooling efforts on Guided with line assistance in 46.10 seconds. The 960 × 540 recording used a 680 × 383 canvas on Linux x86-64 with Chromium 156.0.8078.79 and SwiftShader WebGL 2. Over 414 browser intervals, the median was 116.7 ms, p95 200.0 ms, p99 283.4 ms and the maximum 366.7 ms. The median corresponds to 8.6 fps, well below the target for play. Recording adds overhead. The results appeared after 58.40 seconds including startup. Hardware GPU speed, physical controllers and Safari remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged953
    python3 -m http.server 4382 --bind 127.0.0.1 -d ../staged953

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.53. The historical archive restoration tool covers 0.9.36. See [the study](hoof.md) for the paired capture commands.

    BASE=http://127.0.0.1:4382/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4382/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4382/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4382/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#hoofRide node tests/hoof-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.52

[Taking the weight](touch.md) fixes the jump in glove, elbow and bit position as the first foreleg takes weight. In **Replays → The last stride** choose **Moments → Before landing** and watch Balanced and Deep at **0.05×**. Simulation revision 15 and the four Suno edits remain unchanged. Manifest 86571ad5ce2aff14 lists 29 payloads totalling 7,701,053 bytes. The gzip estimates sum to 5,101,122 bytes before the manifest and service worker.

### Live capture

Thalia cleared all eight schooling efforts on Guided with line assistance in 46.10 seconds. The 960 × 540 recording used a 680 × 383 canvas on Linux x86-64 with Chromium 156.0.8078.79 and SwiftShader WebGL 2. Over 404 browser intervals, the median was 116.7 ms, p95 233.3 ms, p99 350.0 ms and the maximum 483.3 ms. The median corresponds to 8.6 fps, well below the target for play. Recording adds overhead. The results appeared after 58.83 seconds including startup. Hardware GPU speed, physical controllers and Safari remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged952
    python3 -m http.server 4379 --bind 127.0.0.1 -d ../staged952

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.52. The historical archive restoration tool covers 0.9.36. See [the study](touch.md) for the paired capture commands.

    BASE=http://127.0.0.1:4379/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4379/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4379/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4379/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#touchRide node tests/touch-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.51

[The first instant of lift](blend.md) fixes the jump in glove, elbow and bit position between the approach and first flight sample. In **Replays → The last stride** choose **Moments → Before lift** and watch the three approaches at **0.05×**. Simulation revision 15 and the four Suno edits remain unchanged. Manifest 3fe7e1a294c0439e lists 29 payloads totalling 7,700,799 bytes. The gzip estimates sum to 5,101,014 bytes before the manifest and service worker.

### Live capture

Thalia cleared all eight schooling efforts on Guided with line assistance in 46.10 seconds. The 960 × 540 recording used a 680 × 383 canvas on Linux x86-64 with Chromium 156.0.8078.79 and SwiftShader WebGL 2. Over 402 browser intervals, the median was 116.7 ms, p95 216.7 ms, p99 316.6 ms and the maximum 383.3 ms. The median corresponds to 8.6 fps, well below the target for play. Recording adds overhead. The results appeared after 58.86 seconds including startup. Hardware GPU speed, physical controllers and Safari remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged951
    python3 -m http.server 4376 --bind 127.0.0.1 -d ../staged951

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.51. The historical archive restoration tool covers 0.9.36. See [the study](blend.md) for the paired capture commands.

    BASE=http://127.0.0.1:4376/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4376/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4376/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4376/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#blendRide node tests/blend-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.50

[Following the withers](wrist.md) compares both hands and shoulders through takeoff. The peak change in vertical wrist speed fell by 39% in the stadium and 44% in the field. The visible rein length changes faster for one tick. Simulation revision 15 and the four Suno edits remain unchanged. Manifest 2908e5f7785592a3 lists 29 payloads totalling 7,700,619 bytes. The gzip estimates sum to 5,100,958 bytes before the manifest and service worker.

### Live capture

Thalia cleared all eight schooling efforts with zero penalties in 46.10 seconds on Guided with line assistance. The 960 × 540 recording used a 680 × 383 canvas on Linux x86-64 with Chromium 156.0.8078.79 and SwiftShader WebGL 2. Across 397 browser intervals the median was 116.7 ms, p95 216.7 ms, p99 349.9 ms and the maximum 516.7 ms. That corresponds to 8.6 fps at the median, well below the target for play. Recording adds overhead. The results appeared after 58.56 seconds including startup. Hardware GPU speed, physical controllers and Safari remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged950
    python3 -m http.server 4373 --bind 127.0.0.1 -d ../staged950

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.50. The historical archive restoration tool covers 0.9.36. See [the study](wrist.md) for the paired capture commands.

    BASE=http://127.0.0.1:4373/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4373/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4373/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4373/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#wristRide node tests/wrist-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.49

[From briefing to saddle](entry.md) measures entering the schooling ring on the software renderer. After seven seconds on the briefing, the wait after Walk in fell from 3.832 to 0.564 seconds. Immediate entry rose from 6.272 to 6.617 seconds. Each case ran once. Simulation revision 15 and the four Suno edits are unchanged. Manifest 47123235c4ac64c5 lists 29 payloads totalling 7,700,343 bytes. The gzip estimates sum to 5,100,823 bytes before the manifest and service worker.

### Live capture

Thalia cleared all eight efforts on Guided with line assistance in 46.10 seconds. The 960 × 540 recording used a 680 × 383 canvas on Linux x86-64 with Chromium 156.0.8078.79 and SwiftShader WebGL 2. Across 414 browser intervals the median was 116.7 ms, p95 200 ms, p99 299.9 ms and maximum 350 ms. The median corresponds to 8.6 fps, unchanged from 0.9.48. Recording adds overhead. The results appeared after 58.95 s including startup. The interval sampler starts at the riding display and misses the setup work before it. Hardware GPU speed, physical controllers and Safari remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged949
    python3 -m http.server 4366 --bind 127.0.0.1 -d ../staged949

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.49. The historical archive restoration tool covers 0.9.36. See [the study](entry.md) for the paired capture commands.

    BASE=http://127.0.0.1:4366/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4366/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4366/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4366/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#entryRide node tests/entry-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.48

[The trailing edge](hair.md) follows Thalia from the stands, through landing and over fence 10 at night. Shorter hairs now follow the same bend as the rest of the tail. Each mount has its own tail colour. The 120 matched frames preserve the recorded ride, rider pose and draw counts. Simulation revision 15 and the four Suno edits are unchanged. Manifest e72a5987908f6f28 lists 29 payloads totalling 7,699,444 bytes. The gzip estimates sum to 5,100,449 bytes before the manifest and service worker.

### Live capture

Thalia finished the eight schooling efforts with zero penalties in 46.10 seconds on Guided with line assistance. The 960 × 540 recording used a 680 × 383 canvas on Linux x86-64 with Chromium 156.0.8078.79 and SwiftShader WebGL 2. Across 413 browser intervals the median was 116.7 ms, p95 200 ms, p99 366.6 ms and maximum 2,866.5 ms. That maximum was the very first interval after sampling began at the riding HUD. The longest subsequent interval was 533.2 ms. The median corresponds to 8.6 fps, unchanged from 0.9.47. Recording adds overhead. The results appeared after 59.80 s including startup. Hardware GPU speed, physical controllers and Safari remain unverified. The next performance investigation should separate arena preparation from the long frames in play.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged948
    python3 -m http.server 4363 --bind 127.0.0.1 -d ../staged948

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.48. The historical archive restoration tool covers 0.9.36. See [the study](hair.md) for the paired capture commands.

    BASE=http://127.0.0.1:4363/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4363/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4363/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4363/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#hairRide node tests/hair-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.47

[Three views of Thalia](locality.md) compares the same 120 frames with a new drawing order for the horse. Only one pixel changed. The median completed stadium draw fell from 101.6 to 91.1 ms. The median at water rose from 111.5 to 117.4 ms. Simulation revision 15 and the four Suno edits are unchanged. Manifest e7dc1344975a07eb lists 29 payloads totalling 7,698,915 bytes. The gzip estimates sum to 5,100,185 bytes before the manifest and service worker.

### Live capture

Thalia cleared eight schooling efforts with zero penalties in 46.10 seconds on Guided with line assistance. The 960 × 540 recording used a 680 × 383 canvas on Linux x86-64 with Chromium 156.0.8078.79 and SwiftShader WebGL 2. Across 419 intervals the median was 116.7 ms, p95 183.4 ms, p99 350 ms and maximum 416.7 ms. The median corresponds to 8.6 fps. The score sheet appeared after 59.25 s including startup. Recording affects frame times. The previous median was 133.3 ms, but its p99 was better at 333.3 ms. Hardware GPU performance, physical controllers and Safari remain unverified. Next, profile the long frames at the water and at landing.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged947
    python3 -m http.server 4359 --bind 127.0.0.1 -d ../staged947

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.47. The historical archive restoration tool covers 0.9.36. See [the study](locality.md) for the paired capture commands.

    BASE=http://127.0.0.1:4359/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4359/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4359/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4359/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#trackRide node tests/track-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.46

[A shallower loop](loop.md) compares the early jump on Thalia in both detail settings. The largest vertical wrist speed change fell by 28% in the stadium and 31% in the field. The peak rein drop fell by 41 and 44 mm respectively. The landing measurements stayed the same. Simulation revision 15 and the four Suno edits are unchanged. Manifest fb6bd4716aab9629 lists 29 payloads totalling 7,698,915 bytes. The gzip estimates sum to 5,069,966 bytes before the manifest and service worker.

### Live capture

Thalia cleared eight schooling efforts with zero penalties in 46.10 seconds on Guided with line assistance. The 960 × 540 capture uses a 680 × 383 canvas on Linux x86-64 with Chromium 156.0.8078.79 and SwiftShader WebGL 2. Across 371 intervals the median was 133.3 ms, p95 233.4 ms, p99 333.3 ms and maximum 466.7 ms. That median corresponds to 7.5 fps. The score sheet appeared after 59.40 s including startup. The run included screen and audio recording. A hardware GPU, physical controllers and Safari remain unverified. The paired comparison plays at one fifth speed.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged946
    python3 -m http.server 4356 --bind 127.0.0.1 -d ../staged946

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.46. The historical archive restoration tool covers 0.9.36. See [the study](loop.md) for the paired capture commands.

    BASE=http://127.0.0.1:4356/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4356/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4356/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4356/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#giveRide node tests/give-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.45

[Releasing the reins](soften.md) compares both hands through takeoff and landing. The largest change in visible rein length over a single tick fell from 17.27 to 13.12 mm in the field and from 12.63 to 10.91 mm in the stadium. The shorter stadium landing window showed a small increase. Simulation revision 15 and the four Suno edits are unchanged. Manifest ec6c5e100e7ebaaf lists 29 payloads totalling 7,698,869 bytes. The gzip estimates sum to 5,069,932 bytes before the manifest and service worker.

### Live capture

Thalia cleared eight schooling efforts with zero penalties in 46.10 seconds on Guided with line assistance. The 960 × 540 capture uses a 680 × 383 canvas on Linux x86-64 with Chromium 156.0.8078.79 and SwiftShader WebGL 2. Across 279 intervals the median was 166.6 ms, p95 383.4 ms, p99 533.3 ms and maximum 583.3 ms. That median corresponds to 6.0 fps. The score sheet appeared after 60.21 s including startup. This run included recording and other concurrent tests. A hardware GPU, physical controllers and Safari remain unverified. The paired comparison plays at one fifth speed.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged945
    python3 -m http.server 4353 --bind 127.0.0.1 -d ../staged945

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.45. The historical archive restoration tool covers 0.9.36. See [the study](soften.md) for the paired capture commands.

    BASE=http://127.0.0.1:4353/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4353/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4353/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4353/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#contactRide node tests/contact-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.44

[Following the neck](arms.md) shows how the rider’s shoulders rotate independently as Thalia reaches over the first vertical. The largest forward change in shoulder velocity fell by about 41% in the stadium and 42% in the field over 100 landings. The sideways peak increased in the field. Simulation revision 15 and the four Suno edits are unchanged. Manifest f846c2c3539b5868 lists 29 payloads totalling 7,698,778 bytes. The gzip estimates sum to 5,069,874 bytes before the manifest and service worker.

### Live capture

Thalia cleared all eight schooling efforts in 46.10 seconds with zero penalties on Guided with line assistance. The 960 × 540 recording shows a 680 × 383 game canvas on Chromium 156.0.8078.79, software WebGL 2 on SwiftShader, Linux x86-64. The 364 sampled intervals had median 116.7 ms, p95 283.4 ms, p99 583.2 ms and maximum 1,016.6 ms. The median corresponds to 8.6 fps. Time from ride request to score sheet was 62.67 s including startup. This recording includes capture overhead. Hardware GPU performance, physical controllers and Safari are still unverified. The arm comparison plays at one fifth speed.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged944
    python3 -m http.server 4350 --bind 127.0.0.1 -d ../staged944

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.44. The historical archive restoration tool covers 0.9.36. See [the study](arms.md) for the paired capture commands.

    BASE=http://127.0.0.1:4350/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4350/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4350/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4350/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#releaseRide node tests/release-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.43

[Fence four under lights](lantern.md) follows the bay past a silver and gold olive branch. The four banks now show individual lamps. All 120 paired simulation and hoof checks matched. Simulation revision 15 and the four Suno edits are unchanged. Manifest 319e2226e3aa2699 lists 29 payloads totalling 7,697,639 bytes. The gzip estimates sum to 5,069,370 bytes before the manifest and service worker.

### Live capture

Thalia cleared all eight schooling efforts using Guided keyboard controls in 46.10 seconds with zero penalties. Chromium 156.0.8078.79 used software WebGL 2 on SwiftShader on Linux x86-64. The 960 × 540 recording has a 680 × 383 game canvas. The 410 sampled intervals had median 116.7 ms, p95 200.1 ms, p99 333.3 ms and maximum 366.7 ms. The median corresponds to 8.6 fps. Time from ride request to score sheet was 60.96 s including startup. This daylight run includes capture overhead. The floodlit study was rendered one tick at a time. Hardware GPU performance, physical controllers and Safari remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged943
    python3 -m http.server 4347 --bind 127.0.0.1 -d ../staged943

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.43. The historical archive restoration tool covers 0.9.36. See [the study](lantern.md) for the paired capture commands.

    BASE=http://127.0.0.1:4347/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4347/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4347/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4347/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#lanternRide node tests/lantern-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.42

[Turning after landing](settle.md) lets Thalia lean into a turn gradually. Across 100 landings, the largest change in head velocity fell from 2.03 to 0.98 m/s in the stadium and from 2.06 to 1.16 m/s in the field. Simulation revision 15 and the four Suno edits are unchanged. Manifest e3728c533c63be13 lists 29 payloads totalling 7,695,877 bytes. The gzip estimates sum to 5,068,577 bytes before the manifest and service worker.

### Live capture

Thalia cleared eight efforts in the Guided keyboard schooling round in 46.10 seconds with zero penalties. Chromium 156.0.8078.79 used WebGL 2 on software SwiftShader on Linux x86-64, with a 680 × 383 canvas inside a 960 × 540 recording. The 358 intervals had a median of 133.3 ms, p95 of 283.3 ms, p99 of 516.7 ms and a maximum of 816.7 ms. The median corresponds to 7.5 fps. From ride request to sheet the recording took 64.86 seconds including startup, about 5.5 samples per second. These measurements include recording overhead. Firefox on software rendering is a compatibility check. Safari, a physical gamepad and hardware GPU performance remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged942
    python3 -m http.server 4345 --bind 127.0.0.1 -d ../staged942

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.42. The historical archive restoration tool covers 0.9.36. See [the study](settle.md) for the paired capture commands.

    BASE=http://127.0.0.1:4345/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4345/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4345/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4345/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#settleRide node tests/settle-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.41


[Hand to bit](leather.md) follows the reins through 100 landings. The largest one-tick change in midpoint drop fell from 40.90 to 9.82 mm in the stadium and from 37.79 to 9.45 mm in the field. The curve keeps more slack at first contact. Simulation revision 15 and the four Suno edits are unchanged. Manifest b0531e5c7081754d lists 29 payloads totalling 7,695,014 bytes. The gzip estimates sum to 5,068,338 bytes before the manifest and service worker.

### Live capture

Thalia cleared eight efforts in the Guided keyboard schooling round in 46.10 seconds with zero penalties. Chromium 156.0.8078.79 used WebGL 2 on software SwiftShader on Linux x86-64, with a 680 × 383 canvas inside a 960 × 540 recording. The 320 intervals had a median of 133.3 ms, p95 of 316.6 ms, p99 of 466.6 ms and a maximum of 800 ms. The median corresponds to 7.5 fps. From ride request to sheet the recording took 59.41 seconds including startup, about 5.4 samples per second. These measurements include recording overhead. Firefox on software rendering is a compatibility check. Safari, a physical gamepad and hardware GPU performance remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged941
    python3 -m http.server 4343 --bind 127.0.0.1 -d ../staged941

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.41. The historical archive restoration tool covers 0.9.36. See [the study](leather.md) for the paired capture commands.

    BASE=http://127.0.0.1:4343/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4343/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4343/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4343/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#leatherRide node tests/leather-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.40


[Through the rider’s back](flex.md) adds two pivots to the rider and smooths the last fraction of the flight. On the first vertical, peak fore-and-aft head movement fell from 22.02 to 17.46 mm per tick. Simulation revision 15 and the four Suno edits are unchanged. Manifest 6593f3f4782a64c1 lists 29 payloads totalling 7,694,739 bytes. The gzip estimates sum to 5,068,195 bytes before the manifest and service worker.

### Live capture

Thalia cleared eight efforts in the Guided keyboard schooling round in 46.10 seconds with zero penalties. Chromium 156.0.8078.79 used WebGL 2 on software SwiftShader on Linux x86-64, with a 680 × 383 canvas inside a 960 × 540 recording. The 400 intervals had a median of 116.7 ms, p95 of 216.5 ms, p99 of 383.3 ms and a maximum of 816.6 ms. The median corresponds to 8.6 fps. From ride request to sheet the recording took 61.04 seconds including startup, about 6.6 samples per second. These measurements include recording overhead. Firefox on software rendering is a compatibility check. Safari, a physical gamepad and hardware GPU performance remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged940
    python3 -m http.server 4341 --bind 127.0.0.1 -d ../staged940

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.40. The historical archive restoration tool covers 0.9.36. See [the study](flex.md) for the paired capture commands.

    BASE=http://127.0.0.1:4341/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4341/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4341/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4341/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#flexRide node tests/flex-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.39


[From the grandstand](sight.md) adds a raised camera to riding and replay. Over 2,042 airborne samples the number of projected hind pairs closer than 13 pixels fell from 637 to six. Simulation revision 15 and the four Suno edits are unchanged. Manifest 4a812492d73dd2b4 lists 29 payloads totalling 7,693,040 bytes. The gzip estimates sum to 5,067,441 bytes before the manifest and service worker.

### Live capture

Thalia cleared eight efforts in the Guided keyboard schooling round in 46.10 seconds with zero penalties. Chromium 156.0.8078.79 used WebGL 2 on software SwiftShader on Linux x86-64, with a 680 × 383 canvas inside a 960 × 540 recording. The 407 intervals had a median of 116.7 ms, p95 of 166.7 ms, p99 of 333.4 ms and a maximum of 400 ms. The median corresponds to 8.6 fps. From ride request to sheet the recording took 58.69 seconds including startup, about 6.9 samples per second. These measurements include recording overhead. Firefox on software rendering is a compatibility check. Safari, a physical gamepad and hardware GPU performance remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged939
    python3 -m http.server 4340 --bind 127.0.0.1 -d ../staged939

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.39. The historical archive restoration tool covers 0.9.36. See [the study](sight.md) for the paired capture commands.

    BASE=http://127.0.0.1:4340/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4340/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4340/game/ node tests/live.mjs --grandstand --stadium
    BASE=http://127.0.0.1:4340/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#sightRide node tests/sight-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.38


[The tail in flight](wake.md) compares two angles of the same 120 ticks. Groups of locks curve and settle at different times. The first vertical retains both forefoot contact times. Simulation revision 15 and the four Suno edits are unchanged. Manifest 7eed2657d3b6a7be lists 29 payloads totalling 7,692,663 bytes. The gzip estimates sum to 5,067,272 bytes before the manifest and service worker.

### Live capture

Thalia cleared eight efforts in the Guided keyboard schooling round in 46.10 seconds with zero penalties. Chromium 156.0.8078.79 used WebGL 2 on software SwiftShader on Linux x86-64, with a 680 × 383 canvas inside a 960 × 540 recording. The 363 intervals had a median of 133.4 ms, p95 of 233.4 ms, p99 of 350.1 ms and a maximum of 466.7 ms. The median corresponds to 7.5 fps. From ride request to sheet the recording took 59.73 seconds including startup, about 6.1 samples per second. These measurements include recording overhead. Firefox on software rendering is a compatibility check. Safari, a physical gamepad and hardware GPU performance remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged938
    python3 -m http.server 4339 --bind 127.0.0.1 -d ../staged938

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.38. The historical archive restoration tool covers 0.9.36. See [the study](wake.md) for the paired capture commands.

    BASE=http://127.0.0.1:4339/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4339/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4339/game/ node tests/live.mjs --trackside --stadium
    BASE=http://127.0.0.1:4339/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#wakeRide node tests/wake-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.37


[Light on the rail](light.md) compares 120 landing frames. Filtered depth lookups reduce the work needed for the soft shadow on software WebGL. Across 96 schooling draws the median time fell from 97.2 to 90.4 ms. The 95th percentile rose from 125.9 to 128.0 ms. Simulation revision 15 and the four Suno edits are unchanged. Manifest 9280a1f79ae86437 lists 29 payloads totalling 7,692,340 bytes. The gzip estimates sum to 5,067,091 bytes before the manifest and service worker.

### Live capture

Thalia cleared eight efforts in the Guided keyboard schooling round in 46.10 seconds with zero penalties. Chromium 156.0.8078.79 used WebGL 2 on software SwiftShader on Linux x86-64, with a 680 × 383 canvas inside a 960 × 540 recording. The 386 intervals had a median of 133.3 ms, p95 of 216.6 ms, p99 of 366.7 ms and a maximum of 433.3 ms. The median corresponds to 7.5 fps. From ride request to sheet the recording took 59.41 seconds including startup, about 6.5 samples per second. These measurements include recording overhead. Firefox on software rendering is a compatibility check. Safari, a physical gamepad and hardware GPU performance remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged937
    python3 -m http.server 4337 --bind 127.0.0.1 -d ../staged937

In another shell run the browser checks. The page test uses the extracted workspace review ZIP served from its the-last-stride-review folder on port 8008. Git includes the game, tests and readable reports for 0.9.37. The historical archive restoration tool covers 0.9.36. See [the study](light.md) for the paired timing commands.

    BASE=http://127.0.0.1:4337/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4337/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4337/game/ node tests/live.mjs --trackside --stadium
    BASE=http://127.0.0.1:4337/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/review/compare.html#lightRide node tests/light-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.36


[Ground in view](draw.md) compares 120 paired frames in jumping, dressage and cross-country. The renderer submitted 13.3% fewer triangles in those views with no differences in the source images. Measured frame times were mixed. Simulation revision 15 and the four Suno edits are unchanged. Manifest afb1c78b215abc45 lists 29 payloads totalling 7,690,597 bytes. The gzip estimates sum to 5,066,388 bytes before the manifest and service worker.

### Live capture

Thalia cleared eight efforts in the Guided keyboard schooling round in 46.10 seconds with zero penalties. Chromium 156.0.8078.79 used WebGL 2 on software SwiftShader on Linux x86-64, with a 680 × 383 canvas inside a 960 × 540 recording. The 354 intervals had a median of 149.9 ms, p95 of 250.1 ms, p99 of 316.7 ms and a maximum of 416.6 ms. The median corresponds to 6.7 fps. From ride request to sheet the recording took 59.53 seconds including startup, about 5.9 samples per second. These measurements include recording overhead. Firefox on software rendering is a compatibility check. Safari, a physical gamepad and hardware GPU performance remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged936
    python3 -m http.server 4336 --bind 127.0.0.1 -d ../staged936

In another shell run the browser checks. The last page command expects the restored review site on port 8008 as described in the repository’s evidence folder. See [the study](draw.md) for the paired timing commands.

    BASE=http://127.0.0.1:4336/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4336/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4336/game/ node tests/live.mjs --trackside --stadium
    BASE=http://127.0.0.1:4336/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/kit/#drawRide node tests/draw-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.35


[Following the neck](elastic.md) compares the motion of both arms and the reins. Over a jump the rider keeps more flexion at the elbow, slides the shoulder and follows the crest with the glove. The reins change their shape with the feed of leather. Simulation revision 15 and the four Suno edits are unchanged. Manifest cf59d195a6cbf7f9 lists 29 payloads totalling 7,688,447 bytes. The gzip estimates sum to 5,065,684 bytes before the manifest and service worker.

### Live capture

Thalia cleared eight efforts in the Guided keyboard schooling round in 46.10 seconds with zero penalties. Chromium 156.0.8078.79 used WebGL 2 on software SwiftShader on Linux x86-64, with a 680 × 383 canvas inside a 960 × 540 recording. The 355 intervals had a median of 133.4 ms, p95 of 250 ms, p99 of 383.3 ms and a maximum of 466.7 ms. The median corresponds to 7.5 fps. From ride request to sheet the recording took 59.72 seconds including startup, about 5.9 samples per second. These measurements include recording overhead. Firefox on software rendering is a compatibility check. Safari, a physical gamepad and hardware GPU performance remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged935
    python3 -m http.server 4335 --bind 127.0.0.1 -d ../staged935

In another shell run the browser checks. The last page command expects the restored review site on port 8008 as described in the repository’s evidence folder. See [the study](elastic.md) for the paired timing commands.

    BASE=http://127.0.0.1:4335/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4335/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4335/game/ node tests/live.mjs --trackside --stadium
    BASE=http://127.0.0.1:4335/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/kit/#elasticRide node tests/elastic-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.34


[Over the irons](receive.md) compares the rider and the horse at landing across 100 recorded efforts. The rider opens the hip angle before the second forefoot lands. Downhill the shoulder takes weight over several steps. Simulation revision 15 and the four Suno edits are unchanged. Manifest 3030ecb0dfb60f35 lists 29 payloads totalling 7,687,864 bytes. The gzip estimates sum to 5,065,408 bytes before the manifest and service worker.

### Live capture

Thalia cleared eight efforts in the Guided keyboard schooling round in 46.10 seconds with zero penalties. Chromium 156.0.8078.79 used WebGL 2 on software SwiftShader on Linux x86-64, with a 680 × 383 canvas inside a 960 × 540 recording. The 365 intervals had a median of 133.4 ms, p95 of 250 ms, p99 of 333.4 ms and a maximum of 399.9 ms. The median corresponds to 7.5 fps. From ride request to sheet the recording took 59.53 seconds including startup, about 6.1 samples per second. These measurements include recording overhead. Firefox on software rendering is a compatibility check. Safari, a physical gamepad and hardware GPU performance remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged934
    python3 -m http.server 4334 --bind 127.0.0.1 -d ../staged934

In another shell run the browser checks. The last page command expects the restored review site on port 8008 as described in the repository’s evidence folder. See [the study](receive.md) for the paired timing commands.

    BASE=http://127.0.0.1:4334/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4334/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4334/game/ node tests/live.mjs --trackside --stadium
    BASE=http://127.0.0.1:4334/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/kit/#receiveRide node tests/receive-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.33


[First contact](sun.md) follows the two forefeet over the first vertical. The sun shadow now moves by whole texels in the light’s image plane. Compact turf uses four depth comparisons on WebGL. The isolated landing p95 fell from 130.3 to 114.9 ms, but a second run had much larger spikes. Simulation revision 15 and the four selected Suno edits are unchanged. Manifest 6dfdf4a2cbe07242 lists 29 payloads totalling 7,687,602 bytes. Their gzip estimates sum to 5,065,316 bytes before the manifest and service worker.

### Live capture

Thalia cleared eight efforts in the Guided keyboard schooling round in 46.10 seconds with zero penalties. Chromium 156.0.8078.79 used WebGL 2 on software SwiftShader on Linux x86-64, with a 680 × 383 canvas inside a 960 × 540 recording. The 352 recorded intervals had a median of 149.9 ms, p95 of 250 ms, p99 of 333.4 ms and a maximum of 416.6 ms. The median corresponds to 6.7 fps. From ride request to sheet the recording took 59.33 seconds including startup, about 5.9 samples per second. These figures include recording overhead. Firefox on software rendering is a compatibility check. Safari, a physical gamepad and hardware GPU performance remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged933
    python3 -m http.server 4333 --bind 127.0.0.1 -d ../staged933

In another shell run the browser checks. The last page command expects the restored review site on port 8008 as described in the repository’s evidence folder. See [the study](sun.md) for the paired timing commands.

    BASE=http://127.0.0.1:4333/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4333/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4333/game/ node tests/live.mjs --trackside --stadium
    BASE=http://127.0.0.1:4333/game/ node tests/delivery.mjs
    PAGE=http://127.0.0.1:8008/kit/#sunRide node tests/sun-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.32


[Through the turn](tiers.md) compares the stadium at 120 matching moments in Follow and Trackside. In Performance mode the distant seats take fewer triangles to draw. The isolated 96-frame run had an 8% lower median render time, but the worst landing took 235.7 ms. The simulation remains at revision 15 and the four Suno selections are unchanged. Manifest 247fb2a63553ad05 lists 29 payloads totalling 7,686,312 bytes. Their gzip estimates sum to 5,064,843 bytes before the manifest and service worker.

### Live capture

Thalia cleared eight efforts in the Guided keyboard schooling round in 46.10 seconds with zero penalties. The recording took 61.98 seconds from ride request to sheet, including startup. Chromium 156.0.8078.79 used WebGL 2 on software SwiftShader on Linux x86-64 with a 680 × 383 canvas inside a 960 × 540 recording. The 360 recorded intervals had a median of 133.4 ms, p95 of 200 ms, p99 of 366.7 ms and a maximum of 466.7 ms. The median corresponds to 7.5 fps. Across the full request to sheet interval the observed rate was 5.8 samples per second. These measurements include recording overhead. Firefox on software rendering is a compatibility check. Safari, a physical controller and hardware GPU performance remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged932
    python3 -m http.server 4332 --bind 127.0.0.1 -d ../staged932

In another shell run the browser checks. The last page command expects the restored review site on port 8008 as described in the repository’s evidence folder. See [the study](tiers.md) for the paired timing commands.

    BASE=http://127.0.0.1:4332/game/ node tests/extension-game.mjs
    BASE=http://127.0.0.1:4332/game/ node tests/lesson.mjs
    BASE=http://127.0.0.1:4332/game/ node tests/live.mjs --trackside --stadium
    PAGE=http://127.0.0.1:8008/kit/#tiersRide node tests/tiers-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.31


New stadium rides use revision 15. [Into gallop](extension.md) explains the gait change, the six-course checks and the 96-frame comparison. The replay tests check every tick against archived state digests from revisions 5–14. A separate binary plays revision 4. The four selected Suno edits remain unchanged. Manifest 324667c74ab42df3 lists 29 payloads totalling 7,685,536 bytes. Their gzip estimates sum to 5,064,483 bytes before the manifest and service worker.

### Live capture

The Guided keyboard schooling round on Thalia finished eight efforts in 46.10 seconds with zero penalties. It took 58.65 seconds from ride request to sheet, including startup. Chromium 156.0.8078.79 used software SwiftShader on Linux x86-64 with a 680 × 383 WebGL 2 canvas inside a 960 × 540 recording. The 337 recorded intervals had a median of 150 ms, p95 of 249.9 ms, p99 of 383.3 ms and maximum of 466.6 ms. This corresponds to 6.7 fps at the median, including recording overhead. The slow-motion study uses one render per tick and cannot establish real-time performance. Firefox software rendering is a compatibility check. Safari, a physical controller and hardware GPU performance remain unverified.

### Build and checks

Use Node 24, Emscripten, Python 3, Chromium and FFmpeg. Adjust the SDK path as needed. Omit --offline when the dependency cache is empty.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    npx --no-install tsx tests/studies/gallop.ts --grid
    bash tools/stage.sh ../staged931
    python3 -m http.server 4230 --bind 127.0.0.1 -d ../staged931

In another shell run the browser checks. For the last page check serve the restored review site at the same port. See [the study](extension.md) for separate render measurements.

    BASE=http://localhost:4230/game/ node tests/extension-game.mjs
    BASE=http://localhost:4230/game/ node tests/rise-game.mjs --offline
    BASE=http://localhost:4230/game/ node tests/lesson.mjs
    BASE=http://localhost:4230/game/ node tests/live.mjs --trackside --stadium
    PAGE=http://localhost:4230/kit/#extensionRide node tests/extension-page.mjs
    node tools/quality.mjs

The quality check returns a failure while the horse, feet, rider, tack, stadium, dressage court and cross-country field await visual acceptance. Older results below describe earlier releases.

## 0.9.30


See [the stadium study](stance.md) for takeoff timing, measured contact and testing. New rides use revision 14. Archived states from revisions 5–13 are compared at every tick in six recordings per revision. A separate binary plays revision 4. The four packaged Suno edits are unchanged. Manifest 4f68d80d49912c63 lists 28 payloads totalling 7,682,413 bytes. Their individual gzip estimates sum to 5,063,278 bytes before the manifest and service worker.

### Live capture

The Guided keyboard schooling round on Thalia finished eight efforts in 46.10 seconds with zero penalties. The time from requesting the ride to the sheet was 60.98 seconds including startup. Chromium 156.0.8078.79 used WebGL 2 on software SwiftShader on Linux x86-64. The canvas was 680 × 383 inside a 960 × 540 recording. The 356 intervals had a median of 149.9 ms, p95 of 233.3 ms, p99 of 316.5 ms and maximum of 533.3 ms, including capture overhead. This corresponds to about 6.7 fps at the median. The quarter-speed comparison is sampled independently at every simulation tick. It does not measure live performance. Safari, physical controller and hardware GPU performance remain unverified. The measurements below for earlier builds are historical.

### Build and checks

With Node 24, Emscripten, Python 3, Chromium and FFmpeg available, run the following from the source root. Adjust the SDK path as needed. Omit --offline if dependencies have yet to be cached.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    npx --no-install tsx tests/studies/pace.ts
    bash tools/stage.sh ../staged930
    python3 -m http.server 4230 --bind 127.0.0.1 -d ../staged930

In another shell use these checks. The last browser check expects the restored review site on port 4230. For source-level measurements use the [study commands](stance.md). The quality command still reports seven open groups and exits with a failure.

    BASE=http://localhost:4230/game/ node tests/stance-game.mjs
    BASE=http://localhost:4230/game/ node tests/rise-game.mjs --offline
    BASE=http://localhost:4230/game/ node tests/lesson.mjs
    BASE=http://localhost:4230/game/ node tests/live.mjs --trackside --stadium
    PAGE=http://localhost:4230/kit/#stanceRide node tests/stance-page.mjs
    node tools/quality.mjs

The review includes the failure of the first stride response check and the test that compared repeat intervals against separate minima. The final interval check uses the prior minimum of 47 ticks across the two sets. The contact sweep measures the residual vertical gap instead of demanding exact floating-point zero. See reports/test930a.log, test930.log, pace930.log and their final counterparts retest930.log and pace930b.log.

## 0.9.29

The [first vertical study](rise.md) covers the rider and measured comparison. Manifest 3491c4e2cce6bf7b lists 28 payloads totalling 7,681,079 bytes. Individual gzip estimates sum to 5,062,928 bytes before the manifest and service worker. The simulation remains at revision 13. The four local Suno edits are unchanged.

### Performance and limitations

On Linux x86-64, Chromium 156.0.8078.79 used WebGL 2 via ANGLE Vulkan SwiftShader. A keyboard schooling ride with Guided and line assistance cleared eight efforts with zero penalties in 46.10 s of competition time. Reaching the sheet took 61.29 s of wall time. The 960 × 540 recording with a 680 × 383 drawing buffer sampled 340 intervals. Median, p95 and p99 were 150, 250 and 400 ms including capture overhead. Median cadence was about 6.7 fps. The quarter-speed film is rendered one tick at a time and cannot demonstrate interactive speed.

The separate 680 × 384 stress run during capture had median, p95 and p99 intervals of 234.0, 375.0 and 412.1 ms. Resource counts settled. Median CPU pose times were 3.0375 ms full and 0.8563 ms compact. Median simulation times were 0.0007 and 0.0006 ms respectively. These component measurements exclude drawing. The software renderer misses the real-time target. Firefox 142.0.1 used llvmpipe for the keyboard, pause and replay smoke test. Safari, physical gamepad and hardware GPU performance are unverified.

### Rebuilding

With Node 24, Python 3, FFmpeg, Emscripten and Chromium installed, run the following from the source root. Omit --offline on a first install without an npm cache. Adjust the SDK path to your installation.

    npm ci --offline --no-audit --no-fund
    source ../../emsdk/emsdk_env.sh
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    bash tools/stage.sh ../staged929
    python3 -m http.server 4219 --bind 127.0.0.1 -d ../staged929

In another shell, run the checks against the staged folder. The page check requires the restored review kit at the indicated address. The quality command returns a failure while seven art groups await acceptance.

    BASE=http://localhost:4219/game/ node tests/rise-game.mjs --offline
    BASE=http://localhost:4219/game/ node tests/live.mjs --trackside --stadium
    PAGE=http://localhost:4219/kit/#riseRide node tests/rise-page.mjs
    node tools/quality.mjs

The initial bookmark check failed when playback continued past the selected tick. See reports/phase929.log, reports/replay929.log and reports/finalgame929.log for the failure and reruns. The source rebuild, full tests and extracted web checks are in reports/clean929.log, reports/retest929.log and reports/web-check929.log.

## 0.9.28

Open [the push-off study](support.md) for the replay camera, contact measurements, replay comparison and limitations. New rides use revision 13. The compiled module also accepts revisions 5–12. The separate revision 4 module remains available offline. The [viewing record](reference-ledger.md), [A–H guide](acceptance.md) and [coverage index](coverage.md) describe the evidence and remaining work.

Manifest bd990d3f539565ac lists 28 payloads totalling 7,679,113 bytes. The individual gzip estimates sum to 5,062,271 bytes, excluding the manifest and service worker. The four locally packaged Suno edits are unchanged.

### Measured browser performance

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2, ANGLE Vulkan SwiftShader and a 680 × 383 drawing buffer under a 960 × 540 HUD for the live Expert keyboard ride at fence 20. The ride took 8.95 seconds on the competition clock. The recorded file lasts 26.64 seconds including menus. Over 82 intervals the median, p95, p99 and worst were 133.4, 266.6, 533.2, 533.2 ms. This corresponds to about 7.5 fps at the median. Recording overhead and repeated frames are included. Game audio is aligned by duration. The quarter-speed comparison is a separate capture that draws each simulation tick.

The concurrent performance probe on software WebGL 2 at 680 × 384 had a median frame interval of 210.0 ms, p95 of 415.9 ms and p99 of 428.8 ms. Resources settled over four trips through the school, test, night and country scenes. The performance run overlapped the film capture. Batched CPU medians were 2.6438 ms per full pose, 0.8812 ms per compact pose and about 0.0006 ms per full simulation operation. These samples are well below the intended real-time presentation quality. Firefox 142.0.1 used software OpenGL under Xvfb. Safari, hardware WebGPU, physical controllers, hardware frame budgets and assistive devices remain unverified.

### Build and checks

From the repository root with Node 24, Emscripten, FFmpeg, Python 3 and Chromium available, use the following commands. The fresh source test used the offline npm cache. Omit `--offline` on a machine without that cache. See the earlier build instructions below for setup details.

    npm ci --offline --no-audit --no-fund
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    npm run dev
    bash tools/stage.sh ../prod928
    python3 -m http.server 4228 --bind 127.0.0.1 -d ../prod928

Run the servers separately. The [field study](support.md) lists the movement checks. Run the following from the current source. The Firefox check uses the local Xvfb and Playwright installation.

    node tests/update.mjs
    node tests/cost.mjs
    node tests/stress.mjs
    export BASE=http://localhost:4228/game/
    node tests/push-game.mjs --offline
    node tests/orion-page.mjs --offline
    node tests/lesson.mjs
    node tests/play.mjs
    node tests/delivery.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --timber --trackside --expert
    node tools/quality.mjs

The earlier candidate 4082d52cd254d89e ran the live rides, Firefox checks, comparison and delivery probes on port 4218. The final build bd990d3f539565ac changes the near clipping distance of the replay close-up for narrow screens and identifies the recording scripts in the manifest. The simulations match. The final build ran both offline replay tests, the cache update, a live Guided round, sound playback and a clean source build. See reports/offline928.log, reports/offline-orion928.log, reports/worker928.log and reports/retest928.log. The art check tracks seven groups that remain open.

## 0.9.27

Open [the heel lift study](breakover.md) for the replay camera, contact measurements, replay comparison and limitations. New rides use revision 12. The compiled module also accepts revisions 5–11. The separate revision 4 module remains available offline. The [viewing record](reference-ledger.md), [A–H guide](acceptance.md) and [coverage index](coverage.md) describe the evidence and remaining work.

Manifest 83cbfe6a0048e97b lists 27 payloads totalling 7,572,099 bytes. The individual gzip estimates sum to 5,050,217 bytes, excluding the manifest and service worker. The four locally packaged Suno edits are unchanged.

### Measured browser performance

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2, ANGLE Vulkan SwiftShader and a 680 × 383 drawing buffer under a 960 × 540 HUD for the live Expert keyboard ride at fence 20. The ride took 8.95 seconds on the competition clock. The recorded file lasts 28.64 seconds including menus. Over 89 intervals the median, p95, p99 and worst were 116.6, 349.9, 483.3, 483.3 ms. This corresponds to about 8.6 fps at the median. Recording overhead and repeated frames are included. Game audio is aligned by duration. The quarter-speed comparison is a separate capture that draws each simulation tick.

The concurrent performance probe on software WebGL 2 at 680 × 384 had a median frame interval of 232.3 ms, p95 of 583.2 ms and p99 of 911.2 ms. Resources settled over four trips through the school, test, night and country scenes. The first run lost its development page during a rebuild. The complete rerun used the matching source on port 5227 while other checks ran. Both logs are included. Batched CPU medians were 2.4250 ms per full pose, 0.8625 ms per compact pose and about 0.0006 ms per full simulation operation. These samples are well below the intended real-time presentation quality. Firefox 142.0.1 used software OpenGL under Xvfb. Safari, hardware WebGPU, physical controllers, hardware frame budgets and assistive devices remain unverified.

### Build and checks

From the repository root with Node 24, Emscripten, FFmpeg, Python 3 and Chromium available, use the following commands. The fresh source test used the offline npm cache. Omit `--offline` on a machine without that cache. See the earlier build instructions below for setup details.

    npm ci --offline --no-audit --no-fund
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    npm run dev
    bash tools/stage.sh ../staged927
    python3 -m http.server 4217 --bind 127.0.0.1 -d ../staged927

Run the servers separately. For the stress run, serve the same source with npm run dev -- --port 5227 in another terminal. The [field study](breakover.md) includes the comparison commands. These browser checks add the production and development tests. Firefox and Xvfb need local browser paths, shown here as used in this workspace.

    VERSION=927 node tests/rig.mjs
    node tests/update.mjs
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/cost.mjs
    BASE=http://localhost:5227/ node tests/stress.mjs
    export BASE=http://localhost:4217/game/
    node tests/halt-live.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    node tests/arena-clock.mjs
    node tests/mix-live.mjs
    node tests/play.mjs
    node tests/orion-page.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --timber --trackside --expert
    PAGE=http://localhost:4217/kit/#rollRide node tests/roll-page.mjs
    node tools/quality.mjs

The original suite and the clean rebuild include the Expert sweep (reports/test927.log and reports/retest927.log). The comparison page and archive are tested separately. The quality command reports the outstanding art groups. The live ride shows the current version at fence 20. The field study uses Orion at 5 and includes a steering trace generated by the test. Prior comparisons and live rides are retained with their original version labels.

## 0.9.26

Open [the Ditch and fork study](gather.md) for the physics changes, contact measurements, replay comparison and limitations. New rides use revision 12. The compiled module also accepts revisions 5–11. The separate revision 4 module remains available offline. The [viewing record](reference-ledger.md), [A–H guide](acceptance.md) and [coverage index](coverage.md) describe the evidence and remaining work.

Manifest 49979f6e0090f159 lists 26 payloads totalling 7,471,429 bytes. The individual gzip estimates sum to 5,038,714 bytes, excluding the manifest and service worker. The four locally packaged Suno edits are unchanged.

### Measured browser performance

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2, ANGLE Vulkan SwiftShader and a 680 × 383 drawing buffer under a 960 × 540 HUD for the live Expert keyboard ride at fence 20. The ride took 8.95 seconds on the competition clock. The recorded file lasts 24.68 seconds including menus. Over 105 intervals the median, p95, p99 and worst were 100, 200, 366.7, 433.3 ms. This corresponds to about 10.0 fps at the median. Recording overhead and repeated frames are included. Game audio is aligned by duration. The quarter-speed comparison is a separate capture that draws each simulation tick.

The concurrent performance probe on software WebGL 2 at 680 × 384 had a median frame interval of 234.5 ms, p95 of 421.7 ms and p99 of 446.9 ms. Resources settled over four trips through the school, test, night and country scenes. The comparison film was being captured on the same machine for part of the probe. Batched CPU medians were 2.1062 ms per full pose, 1.4125 ms per compact pose and about 0.0006 ms per full simulation operation. These samples are well below the intended real-time presentation quality. Firefox 142.0.1 used software OpenGL under Xvfb. Safari, hardware WebGPU, physical controllers, hardware frame budgets and assistive devices remain unverified.

### Build and checks

From the repository root with Node 24, Emscripten, FFmpeg, Python 3 and Chromium available, use the following commands. The fresh source test used the offline npm cache. Omit `--offline` on a machine without that cache. See the earlier build instructions below for setup details.

    npm ci --offline --no-audit --no-fund
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    npm run dev
    bash tools/stage.sh ../staged926
    python3 -m http.server 4216 --bind 127.0.0.1 -d ../staged926

Run the servers separately. The [field study](gather.md) includes the comparison commands. These browser checks add the production and development tests. Firefox and Xvfb need local browser paths, shown here as used in this workspace.

    node --import tsx tests/roundtrip.ts
    node tests/update.mjs
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/cost.mjs
    node tests/stress.mjs
    export BASE=http://localhost:4216/game/
    node tests/halt-live.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    node tests/arena-clock.mjs
    node tests/mix-live.mjs
    node tests/play.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --timber --trackside --expert
    PAGE=http://localhost:4216/kit/#gatherRide node tests/gather-page.mjs
    node tools/quality.mjs

The original suite and the clean rebuild include the Expert sweep (reports/test926.log and reports/retest926.log). The comparison page and archive are tested separately. The quality command reports the outstanding art groups. The live ride shows the current version at fence 20. The field study uses Sienna at 5 and includes a steering trace generated by the test. Prior comparisons and live rides are retained with their original version labels.

## 0.9.25

Open [the foreleg and rider study](fold.md) for the physics changes, contact measurements, replay comparison and limitations. New rides use revision 11. The compiled module also accepts revisions 5–10. The separate revision 4 module remains available offline. The [viewing record](reference-ledger.md), [A–H guide](acceptance.md) and [coverage index](coverage.md) describe the evidence and remaining work.

Manifest 05863bb76a036bd5 lists 26 payloads totalling 7,470,682 bytes. The individual gzip estimates sum to 5,038,429 bytes, excluding the manifest and service worker. The four locally packaged Suno edits are unchanged.

### Measured browser performance

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2, ANGLE Vulkan SwiftShader and a 680 × 383 drawing buffer under a 960 × 540 HUD for the live Expert keyboard ride at fence 20. The ride took 8.95 seconds on the competition clock. The recorded file lasts 23.76 seconds including menus. Over 103 intervals the median, p95, p99 and worst were 100, 216.7, 266.8, 366.6 ms. This corresponds to about 10.0 fps at the median. Recording overhead and repeated frames are included. Game audio is aligned by duration. The quarter-speed comparison is a separate capture that draws each simulation tick.

The concurrent performance probe on software WebGL 2 at 680 × 384 had a median frame interval of 215.4 ms, p95 of 371.1 ms and p99 of 448.1 ms. Resources settled over four trips through the school, test, night and country scenes. The comparison film was being captured on the same machine for part of the probe. Batched CPU medians were 2.2813 ms per full pose, 1.2188 ms per compact pose and about 0.0006 ms per full simulation operation. These samples are well below the intended real-time presentation quality. Firefox 142.0.1 used software OpenGL under Xvfb. Safari, hardware WebGPU, physical controllers, hardware frame budgets and assistive devices remain unverified.

### Build and checks

From the repository root with Node 24, Emscripten, FFmpeg, Python 3 and Chromium available, use the following commands. The fresh source test used the offline npm cache. Omit `--offline` on a machine without that cache. See the earlier build instructions below for setup details.

    npm ci --offline --no-audit --no-fund
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    npm run dev
    bash tools/stage.sh ../staged925
    python3 -m http.server 4215 --bind 127.0.0.1 -d ../staged925

Run the servers separately. The [foreleg study](fold.md) includes the comparison commands. These browser checks add the production and development tests. Firefox and Xvfb need local browser paths, shown here as used in this workspace.

    node --import tsx tests/fold-events.ts
    node tests/update.mjs
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/cost.mjs
    node tests/stress.mjs
    export BASE=http://localhost:4215/game/
    node tests/halt-live.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    node tests/arena-clock.mjs
    node tests/mix-live.mjs
    node tests/play.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --timber --trackside --expert
    PAGE=http://localhost:4215/kit/#foldRide node tests/fold-page.mjs
    node tools/quality.mjs

The release test log includes the original suite and the extracted source run adds the seven-route comparison (reports/events925.log and reports/retest925.log). The last command intentionally fails while any art group is open. The review ZIP keeps the earlier films and reports under their original version numbers. Its 3D studio and full stadium recording are from 0.9.22. Current footage is in motion/fold925.mp4 and motion/live-timber925.mp4. A Git checkout also supports `python3 tools/restore_review.py --verify-only` for all three ZIPs.

## 0.9.24

Open [the Expert approach](expert.md) for the physics changes, contact measurements, replay comparison and limitations. New rides use revision 10. The compiled module also accepts revisions 5–9. The separate revision 4 module remains available offline. The [viewing record](reference-ledger.md), [A–H guide](acceptance.md) and [coverage index](coverage.md) describe the evidence and remaining work.

Manifest 5bce794f0a5eea47 lists 26 payloads totalling 7,470,189 bytes. The individual gzip estimates sum to 5,038,231 bytes, excluding the manifest and service worker. The four locally packaged Suno edits are unchanged.

### Measured browser performance

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2, ANGLE Vulkan SwiftShader and a 680 × 383 drawing buffer under a 960 × 540 HUD for the live Expert keyboard ride at fence 20. The ride took 8.95 seconds on the competition clock. The recorded file lasts 32.40 seconds including menus. Over 90 intervals the median, p95, p99 and worst were 116.6, 333.4, 483.3, 483.3 ms. This corresponds to about 8.6 fps at the median. Recording overhead and repeated frames are included. Game audio is aligned by duration. The quarter-speed comparison is a separate capture that draws each simulation tick.

The concurrent performance probe on software WebGL 2 at 680 × 384 had a median frame interval of 257.0 ms, p95 of 631.3 ms and p99 of 637.1 ms. Resources settled over four trips through the school, test, night and country scenes. Rendering the comparison on the same machine increased contention. Batched CPU medians were 1.9937 ms per full pose, 0.8687 ms per compact pose and about 0.0006 ms per full simulation operation. These samples are well below the intended real-time presentation quality. Firefox 142.0.1 used software OpenGL under Xvfb. Safari, hardware WebGPU, physical controllers, hardware frame budgets and assistive devices remain unverified.

### Build and checks

From the repository root with Node 24, Emscripten, FFmpeg, Python 3 and Chromium available, use the following commands. The fresh source test used the offline npm cache. Omit `--offline` on a machine without that cache. See the earlier build instructions below for setup details.

    npm ci --offline --no-audit --no-fund
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    npm run dev
    bash tools/stage.sh ../staged924
    python3 -m http.server 4214 --bind 127.0.0.1 -d ../staged924

Run the servers separately. The [Expert study](expert.md) includes the comparison commands. These browser checks add the production and development tests. Firefox and Xvfb need local browser paths, shown here as used in this workspace.

    node tests/update.mjs
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/cost.mjs
    node tests/stress.mjs
    export BASE=http://localhost:4214/game/
    node tests/halt-live.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    node tests/arena-clock.mjs
    node tests/mix-live.mjs
    node tests/play.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --timber --trackside --expert
    PAGE=http://localhost:4214/kit/#expertRide node tests/expert-page.mjs
    node tools/quality.mjs

The last command intentionally fails while any art group is open. The review ZIP keeps the earlier films and reports under their original version numbers. Its 3D studio and full stadium recording are from 0.9.22. Current footage is in motion/expert924.mp4 and motion/live-timber924.mp4. A Git checkout also supports `python3 tools/restore_review.py --verify-only` for all three ZIPs.

## 0.9.23

Open [the last ground stride](stride.md) for the physics changes, contact measurements, replay comparison and limitations. New rides use revision 9. The compiled module also accepts revisions 5–8. The separate revision 4 module remains available offline. The [viewing record](reference-ledger.md), [A–H guide](acceptance.md) and [coverage index](coverage.md) describe the evidence and remaining work.

Manifest 978b9b71b679ab35 lists 26 payloads totalling 7,469,780 bytes. The individual gzip estimates sum to 5,037,889 bytes, excluding the manifest and service worker. The four locally packaged Suno edits are unchanged.

### Measured browser performance

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2, ANGLE Vulkan SwiftShader and a 680 × 383 drawing buffer under a 960 × 540 HUD for the live keyboard ride at fence 20. The ride took 8.95 seconds on the competition clock. The recorded file lasts 26.24 seconds including menus. Over 95 intervals the median, p95, p99 and worst were 116.6, 266.7, 433.3, 433.3 ms. This corresponds to about 8.6 fps at the median. Recording overhead and repeated frames are included. Game audio is aligned by duration. The quarter-speed comparison is a separate capture that draws each simulation tick.

The concurrent performance probe on software WebGL 2 at 680 × 384 had a median frame interval of 186.1 ms, p95 of 404.0 ms and p99 of 489.4 ms. Resources settled over four trips through the school, test, night and country scenes. Rendering the comparison on the same machine increased contention. Batched CPU medians were 2.8312 ms per full pose, 0.9000 ms per compact pose and about 0.0007 ms per full simulation operation. These samples are well below the intended real-time presentation quality. Firefox 142.0.1 used software OpenGL under Xvfb. Safari, hardware WebGPU, physical controllers, hardware frame budgets and assistive devices remain unverified.

### Build and checks

From the repository root with Node 24, Emscripten, FFmpeg, Python 3 and Chromium available, use the following commands. The fresh source test used the offline npm cache. Omit `--offline` on a machine without that cache. See the earlier build instructions below for setup details.

    npm ci --offline --no-audit --no-fund
    npm run sim
    python3 tools/sound.py
    npm run build
    npm test
    npm run dev
    bash tools/stage.sh ../staged923
    python3 -m http.server 4213 --bind 127.0.0.1 -d ../staged923

Run the servers separately. The [stride study](stride.md) includes the comparison commands. These browser checks add the production and development tests. Firefox and Xvfb need local browser paths, shown here as used in this workspace.

    node tests/update.mjs
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/cost.mjs
    node tests/stress.mjs
    export BASE=http://localhost:4213/game/
    node tests/halt-live.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    node tests/arena-clock.mjs
    node tests/mix-live.mjs
    node tests/play.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --timber --trackside
    PAGE=http://localhost:4213/kit/#hindPush node tests/stride-page.mjs
    node tools/quality.mjs

The last command intentionally fails while any art group is open. The review ZIP keeps the earlier films and reports under their original version numbers. Its 3D studio and full stadium recording are from 0.9.22. Current footage is in motion/stride923.mp4 and motion/live-timber923.mp4. A Git checkout also supports `python3 tools/restore_review.py --verify-only` for all three ZIPs.

## 0.9.22

Open [The first lift](push.md) for the field takeoff, its limitations and the repeatable tests. Both MP4 uploads informed this pass. The [viewing record](reference-ledger.md) lists the actual windows reviewed and which parts of the revised ride they informed. The [A–H guide](acceptance.md) and [coverage index](coverage.md) flag open work.

Manifest 956f1b382520f2a0 lists 26 payloads totalling 7,469,333 bytes. The per-file gzip estimate is 5,037,681 bytes. The service worker and manifest are extra. The current WebAssembly simulation still uses revision 8. The [four audio assets](sound.md) play locally. The decoded stereo data occupy about 20.36 MB together. Mechanical inputs and the underlying simulation are unchanged. The offline tests include recordings from revisions 4, 5, 6 and 7.

### Live browser timing

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2 on ANGLE Vulkan SwiftShader with a 680 × 383 drawing buffer under a 960 × 540 HUD. These are actual requestAnimationFrame intervals from the first displayed HUD to the sheet, including recording overhead. The game clock starts at the line. Wall time from the start command includes loading. The file also includes menu time. The 25 fps video container repeats frames. Audio comes from the mix bus aligned approximately by duration.

| Live recording in motion/ | Intervals | Median, ms | p95 | p99 | Worst | Command to sheet, s | Game clock | File length, s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| live922.mp4 · First fence | 58 | 133.3 | 250.0 | 366.6 | 366.6 | 15.572 | 0:06.50 | 19.12 |
| live-trackside922.mp4 · First fence from the side | 67 | 116.7 | 216.6 | 316.7 | 316.7 | 16.058 | 0:06.50 | 19.76 |
| live-timber922.mp4 · Field school at fence 20 | 96 | 116.6 | 216.6 | 433.3 | 433.3 | 20.784 | 0:08.95 | 23.92 |
| live-stadium922.mp4 · Left lead from a walk | 352 | 133.4 | 250.0 | 383.4 | 600.0 | 60.044 | 0:46.10 | 64.12 |

The median interval during the full ride corresponds to about 7.5 frames per second. Movement on this software renderer is uneven. The two sides of motion/push922.mp4 sample every simulation tick and play at quarter speed. It cannot establish live performance. Firefox 142.0.1 under Xvfb reported llvmpipe or similar and passed the first line, pause, resume, the result, Trackside replay and seeking. The physical scoreboard matched the HUD at all 45 sampled Chromium updates. A tab switch held the clock at 0:03.50. Stepping between ticks 1305 and 1306 changed the faults from zero to four and back. No real controller, Safari, hardware WebGPU or integrated or discrete GPU performance was verified.

### Rendering probe

The Chromium performance probe used WebGL 2, 680 × 384, scale 1 and Performance meshes. All 39 intervals total 13.219 s with seeks and readback. First intervals after scene changes were 2,770.1, 1,882.9, 4,019.3 ms respectively. The 36 warm intervals have a median of 114.6 ms, p95 of 234.9 ms and p99 and worst of 302.5 ms. These are wall times. The separate batch medians in reports/cost922.log were 1.8000 ms per full pose, 0.8125 ms per compact pose and 0.0006 ms per simulation operation. GPU timestamps were unavailable.

| Sample | Draw calls | Triangles | Programs | Geometry bytes | Mapped RGBA estimate incl. mipmaps |
| --- | ---: | ---: | ---: | ---: | ---: |
| Schooling | 191 | 220,625 | 27 | 20,360,912 | 23,822,940 |
| Night | 204 | 181,882 | 27 | 23,996,468 | 25,155,428 |
| Cross-country | 176 | 188,509 | 31 | 21,829,820 | 11,468,288 |

The dressage court uses 9,849,056 compact geometry bytes and an estimated 11,081,652 mapped bytes. The shadow estimate adds 2,097,152 bytes per compact scene. Counts of geometries, textures and programs were steady over four cycles. These figures count the scene buffers and estimates for textures. Driver memory, source matrices retained by the dynamic turf and temporary allocations are excluded. See reports/resources922.log for full meshes.

### Commands and build evidence

From the source root, with the dependencies in package-lock.json installed, run the following. See docs/footing.md for the two-server comparison and isolated surface probes. The 4212 address is the local staging server. Use a separate shell for each server.

    npm run build
    npm test
    npm run dev
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/stress.mjs
    node tests/cost.mjs
    bash tools/stage.sh ../staged922
    python -m http.server 4212 --bind 127.0.0.1 --directory ../staged922
    export BASE=http://localhost:4212/game/
    node tests/mix-live.mjs
    node tests/update.mjs
    node tests/play.mjs
    node tests/halt-live.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --trackside
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --stadium
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs

The local browser and SDK paths describe this test machine. The field school capture used PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --timber --trackside with the same BASE. The [takeoff study](push.md) contains the measurement and capture commands. For the archive run PAGE=http://127.0.0.1:4283/review/compare.html#push node tests/push-page.mjs. For three rides across two rounding boundaries use BASE=http://localhost:4212/game/ node tests/arena-clock.mjs.

See reports/run922.log and reports/phase922.log for the test order. See reports/compare922.log for the right glove and shoulder, reports/clocks922.log for the rounding boundaries and reports/mix-live922.log for audio, pause and seek tests. The first run of the clock test matched all readings and timed out during exit while the comparison capture ran. The same command passed on its own. See reports/clock-concurrent922.log and reports/gate922.log. Media recording adds overhead to measured playback.

To verify the archive, extract the source elsewhere. With a populated npm cache run npm ci --offline --no-audit --no-fund. Activate the Emscripten SDK, run npm run sim and use cmp on public/ride.wasm and public/ride-v4.wasm against the packaged modules. Run npm run build, diff -qr against the original dist, then npm test. The records are reports/wasm922.log, reports/clean922.log and reports/retest922.log. The visual check node tools/quality.mjs deliberately returns a nonzero status with seven open art groups. With REVIEW pointing to the extracted review folder it also verifies each listed evidence path.

## Earlier release record

### 0.9.21



Open [Riding the canter](hips.md) for the rolling seat, its limitations and the repeatable tests. Both MP4 uploads informed this pass. The [viewing record](reference-ledger.md) lists the actual windows reviewed and which parts of the revised ride they informed. The [A–H guide](acceptance.md) and [coverage index](coverage.md) flag open work.

Manifest f213b0e7b7f86a0c lists 26 payloads totalling 7,469,247 bytes. The per-file gzip estimate is 5,037,633 bytes. The service worker and manifest are extra. The current WebAssembly simulation still uses revision 8. The [four audio assets](sound.md) play locally. The decoded stereo data occupy about 20.36 MB together. Mechanical inputs and the underlying simulation are unchanged. The offline tests include recordings from revisions 4, 5, 6 and 7.

### Live browser timing

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2 on ANGLE Vulkan SwiftShader with a 680 × 383 drawing buffer under a 960 × 540 HUD. These are actual requestAnimationFrame intervals from the first displayed HUD to the sheet, including recording overhead. The game clock starts at the line. Wall time from the start command includes loading. The file also includes menu time. The 25 fps video container repeats frames. Audio comes from the mix bus aligned approximately by duration.

| Live recording in motion/ | Intervals | Median, ms | p95 | p99 | Worst | Command to sheet, s | Game clock | File length, s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| live921.mp4 · First fence | 57 | 133.3 | 316.6 | 616.6 | 616.6 | 16.905 | 0:06.50 | 20.88 |
| live-trackside921.mp4 · First fence from the side | 61 | 116.7 | 316.7 | 433.2 | 433.2 | 16.382 | 0:06.50 | 20.00 |
| live-stadium921.mp4 · Left lead from a walk | 372 | 133.3 | 216.6 | 333.3 | 449.9 | 59.492 | 0:46.10 | 62.64 |

The median interval during the full ride corresponds to about 7.5 frames per second. Movement on this software renderer is uneven. The two sides of motion/hips921.mp4 sample the same replay at 30 fps. It cannot establish live performance. Firefox 142.0.1 under Xvfb reported llvmpipe or similar and passed the first line, pause, resume, the result, Trackside replay and seeking. The physical scoreboard matched the HUD at all 49 sampled Chromium updates. A tab switch held the clock at 0:03.43. Stepping between ticks 1305 and 1306 changed the faults from zero to four and back. No real controller, Safari, hardware WebGPU or integrated or discrete GPU performance was verified.

### Rendering probe

The Chromium performance probe used WebGL 2, 680 × 384, scale 1 and Performance meshes. All 39 intervals total 17.965 s with seeks and readback. First intervals after scene changes were 5,563.4, 2,423.4, 3,607.4 ms respectively. The 36 warm intervals have a median of 117.5 ms, p95 of 538.1 ms and p99 and worst of 767.1 ms. These are wall times. The separate batch medians in reports/cost921.log were 1.9187 ms per full pose, 0.8125 ms per compact pose and 0.0006 ms per simulation operation. GPU timestamps were unavailable.

| Sample | Draw calls | Triangles | Programs | Geometry bytes | Mapped RGBA estimate incl. mipmaps |
| --- | ---: | ---: | ---: | ---: | ---: |
| Schooling | 191 | 220,625 | 27 | 20,360,912 | 23,822,940 |
| Night | 204 | 181,882 | 27 | 23,996,468 | 25,155,428 |
| Cross-country | 176 | 188,509 | 31 | 21,829,820 | 11,468,288 |

The dressage court uses 9,849,056 compact geometry bytes and an estimated 11,081,652 mapped bytes. The shadow estimate adds 2,097,152 bytes per compact scene. Counts of geometries, textures and programs were steady over four cycles. These figures count the scene buffers and estimates for textures. Driver memory, source matrices retained by the dynamic turf and temporary allocations are excluded. See reports/resources921.log for full meshes.

### Commands and build evidence

From the source root, with the dependencies in package-lock.json installed, run the following. See docs/footing.md for the two-server comparison and isolated surface probes. The 4211 address is the local staging server. Use a separate shell for each server.

    npm run build
    npm test
    npm run dev
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/stress.mjs
    node tests/cost.mjs
    bash tools/stage.sh ../staged921
    python -m http.server 4211 --bind 127.0.0.1 --directory ../staged921
    export BASE=http://localhost:4211/game/
    node tests/mix-live.mjs
    node tests/update.mjs
    node tests/play.mjs
    node tests/halt-live.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --trackside
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --stadium
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs

The local browser and SDK paths describe this test machine. The [seat study](hips.md) contains the measurement and capture commands. For the archive run PAGE=http://127.0.0.1:4283/review/compare.html#hips node tests/hips-page.mjs. For the three rides at the rounding boundaries use BASE=http://localhost:4211/game/ node tests/arena-clock.mjs.

See reports/run921.log and reports/phase921.log for the test order. The live recordings ran after the comparison capture. See reports/path921.log for the saddle coordinates, reports/minute921.log for the 10-second and minute boundaries and reports/mix-live921.log for audio, pause and seek tests. Media recording adds overhead to measured playback.

To verify the archive, extract the source elsewhere. With a populated npm cache run npm ci --offline --no-audit --no-fund. Activate the Emscripten SDK, run npm run sim and use cmp on public/ride.wasm and public/ride-v4.wasm against the packaged modules. Run npm run build, diff -qr against the original dist, then npm test. The records are reports/wasm921.log, reports/clean921.log and reports/retest921.log. The visual check node tools/quality.mjs deliberately returns a nonzero status with seven open art groups. With REVIEW pointing to the extracted review folder it also verifies each listed evidence path.

### 0.9.20



Open [The canter approach](canter.md) for the approach change, its limitations and the repeatable tests. Both MP4 uploads informed this pass. The [viewing record](reference-ledger.md) lists the actual windows reviewed and which parts of the revised ride they informed. The [A–H guide](acceptance.md) and [coverage index](coverage.md) flag open work.

Manifest ddafde7aa4e4697c lists 26 payloads totalling 7,469,052 bytes. The per-file gzip estimate is 5,037,541 bytes. The service worker and manifest are extra. The current WebAssembly simulation still uses revision 8. The [four audio assets](sound.md) play locally. The decoded stereo data occupy about 20.36 MB together. Mechanical inputs and the underlying simulation are unchanged. The offline tests include recordings from revisions 4, 5, 6 and 7.

### Live browser timing

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2 on ANGLE Vulkan SwiftShader with a 680 × 383 drawing buffer under a 960 × 540 HUD. These are actual requestAnimationFrame intervals from the first displayed HUD to the sheet, including recording overhead. The game clock starts at the line. Wall time from the start command includes loading. The file also includes menu time. The 25 fps video container repeats frames. Audio comes from the mix bus aligned approximately by duration.

| Live recording in motion/ | Intervals | Median, ms | p95 | p99 | Worst | Command to sheet, s | Game clock | File length, s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| live920.mp4 · First fence | 60 | 133.3 | 250.0 | 400.0 | 400.0 | 16.244 | 0:06.50 | 20.00 |
| live-trackside920.mp4 · First fence from the side | 63 | 133.2 | 233.3 | 399.9 | 399.9 | 17.285 | 0:06.50 | 21.36 |
| live-stadium920.mp4 · Left lead from a walk | 365 | 133.4 | 183.4 | 300.0 | 483.4 | 59.466 | 0:46.10 | 63.72 |

The median interval during the full ride corresponds to about 7.5 frames per second. Movement on this software renderer is uneven. The two sides of motion/canter920.mp4 sample the same replay at 30 fps. It cannot establish live performance. Firefox 142.0.1 under Xvfb reported llvmpipe or similar and passed the first line, pause, resume, the result, Trackside replay and seeking. The physical scoreboard matched the HUD at all 52 sampled Chromium updates. A tab switch held the clock at 0:03.43. Stepping between ticks 1305 and 1306 changed the faults from zero to four and back. No real controller, Safari, hardware WebGPU or integrated or discrete GPU performance was verified.

### Rendering probe

The Chromium performance probe used WebGL 2, 680 × 384, scale 1 and Performance meshes. All 39 intervals total 24.713 s with seeks and readback. First intervals after scene changes were 4,282.5, 4,812.7, 7,340.4 ms respectively. The 36 warm intervals have a median of 215.1 ms, p95 of 334.4 ms and p99 and worst of 363.9 ms. These are wall times. The separate batch medians in reports/cost920.log were 2.7750 ms per full pose, 0.8188 ms per compact pose and 0.0007 ms per simulation operation. GPU timestamps were unavailable.

| Sample | Draw calls | Triangles | Programs | Geometry bytes | Mapped RGBA estimate incl. mipmaps |
| --- | ---: | ---: | ---: | ---: | ---: |
| Schooling | 191 | 220,625 | 27 | 20,360,912 | 23,822,940 |
| Night | 204 | 181,882 | 27 | 23,996,468 | 25,155,428 |
| Cross-country | 176 | 188,509 | 31 | 21,829,820 | 11,468,288 |

The dressage court uses 9,849,056 compact geometry bytes and an estimated 11,081,652 mapped bytes. The shadow estimate adds 2,097,152 bytes per compact scene. Counts of geometries, textures and programs were steady over four cycles. These figures count the scene buffers and estimates for textures. Driver memory, source matrices retained by the dynamic turf and temporary allocations are excluded. See reports/resources920.log for full meshes.

### Commands and build evidence

From the source root, with the dependencies in package-lock.json installed, run the following. See docs/footing.md for the two-server comparison and isolated surface probes. The 4210 address is the local staging server. Use a separate shell for each server.

    npm run build
    npm test
    npm run dev
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/stress.mjs
    node tests/cost.mjs
    bash tools/stage.sh ../staged920
    python -m http.server 4210 --bind 127.0.0.1 --directory ../staged920
    export BASE=http://localhost:4210/game/
    node tests/mix-live.mjs
    node tests/update.mjs
    node tests/play.mjs
    node tests/halt-live.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --trackside
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --stadium
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs

The local browser and SDK paths describe this test machine. The [canter study](canter.md) and [Suno edit recipe](sound.md) include the new commands. With the extracted review archive served locally, run PAGE=http://127.0.0.1:4283/review/compare.html#canter node tests/canter-page.mjs.

The additional tests include the studio views in both browsers, 100 jumping efforts on each mesh, sleeve and tack clearance, attendance while changing detail and reverse seeks. See reports/phase920.log for the test order. The render stress test overlapped the end of the 30 fps comparison capture. The live recordings ran later. The input replay and live rides exercise different cameras. See reports/canter-compare920.log for the stationary coordinate measurements and reports/mix-live920.log for the game mix, pause and seek tests. Media recording adds overhead to measured playback.

To verify the archive, extract the source elsewhere. With a populated npm cache run npm ci --offline --no-audit --no-fund. Activate the Emscripten SDK, run npm run sim and use cmp on public/ride.wasm and public/ride-v4.wasm against the packaged modules. Run npm run build, diff -qr against the original dist, then npm test. The records are reports/wasm920.log, reports/clean920.log and reports/retest920.log. The visual check node tools/quality.mjs deliberately returns a nonzero status with seven open art groups. With REVIEW pointing to the extracted review folder it also verifies each listed evidence path.

### 0.9.19



Open [Following the neck](poll.md) for the takeoff change, its limitations and the repeatable tests. Both MP4 uploads informed this pass. The [viewing record](reference-ledger.md) lists the actual windows reviewed and which parts of the revised ride they informed. The [A–H guide](acceptance.md) and [coverage index](coverage.md) flag open work.

Manifest eb774c33f320628a lists 26 payloads totalling 7,468,825 bytes. The per-file gzip estimate is 5,037,345 bytes. The service worker and manifest are extra. The current WebAssembly simulation still uses revision 8. The [four new audio assets](sound.md) play locally. The decoded stereo data occupy about 20.36 MB together. Mechanical inputs and the underlying simulation are unchanged. The offline tests include recordings from revisions 4, 5, 6 and 7.

### Live browser timing

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2 on ANGLE Vulkan SwiftShader with a 680 × 383 drawing buffer under a 960 × 540 HUD. These are actual requestAnimationFrame intervals from the first displayed HUD to the sheet, including recording overhead. The game clock starts at the line. Wall time from the start command includes loading. The file also includes menu time. The 25 fps video container repeats frames. Audio comes from the mix bus aligned approximately by duration.

| Live recording in motion/ | Intervals | Median, ms | p95 | p99 | Worst | Command to sheet, s | Game clock | File length, s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| live919.mp4 · First fence | 59 | 133.4 | 300.0 | 333.3 | 333.3 | 17.037 | 0:06.50 | 20.88 |
| live-trackside919.mp4 · First fence from the side | 61 | 133.3 | 250.0 | 366.6 | 366.6 | 16.112 | 0:06.50 | 20.04 |
| live-stadium919.mp4 · Left lead from a walk | 366 | 133.4 | 200.0 | 283.3 | 566.7 | 60.331 | 0:46.10 | 64.04 |

The median interval during the full ride corresponds to about 7.5 frames per second. Movement on this software renderer is uneven. The two sides of motion/poll919.mp4 sample the same replay at 30 fps. It cannot establish live performance. Firefox 142.0.1 under Xvfb reported llvmpipe or similar and passed the first line, pause, resume, the result, Trackside replay and seeking. The physical scoreboard matched the HUD at all 47 sampled Chromium updates. A tab switch held the clock at 0:03.47. Stepping between ticks 1305 and 1306 changed the faults from zero to four and back. No real controller, Safari, hardware WebGPU or integrated or discrete GPU performance was verified.

### Rendering probe

The Chromium performance probe used WebGL 2, 680 × 384, scale 1 and Performance meshes. All 39 intervals total 12.325 s with seeks and readback. First intervals after scene changes were 2,713.2, 2,445.6, 3,195.5 ms respectively. The 36 warm intervals have a median of 109.3 ms, p95 of 158.2 ms and p99 and worst of 205.3 ms. These are wall times. The separate batch medians in reports/cost919.log were 1.8375 ms per full pose, 0.8125 ms per compact pose and 0.0006 ms per simulation operation. GPU timestamps were unavailable.

| Sample | Draw calls | Triangles | Programs | Geometry bytes | Mapped RGBA estimate incl. mipmaps |
| --- | ---: | ---: | ---: | ---: | ---: |
| Schooling | 191 | 220,625 | 27 | 20,360,912 | 23,822,940 |
| Night | 204 | 181,882 | 27 | 23,996,468 | 25,155,428 |
| Cross-country | 176 | 188,509 | 31 | 21,829,820 | 11,468,288 |

The dressage court uses 9,849,056 compact geometry bytes and an estimated 11,081,652 mapped bytes. The shadow estimate adds 2,097,152 bytes per compact scene. Counts of geometries, textures and programs were steady over four cycles. These figures count the scene buffers and estimates for textures. Driver memory, source matrices retained by the dynamic turf and temporary allocations are excluded. See reports/resources919.log for full meshes.

### Commands and build evidence

From the source root, with the dependencies in package-lock.json installed, run the following. See docs/footing.md for the two-server comparison and isolated surface probes. The 4209 address is the local staging server. Use a separate shell for each server.

    npm run build
    npm test
    npm run dev
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/stress.mjs
    node tests/cost.mjs
    bash tools/stage.sh ../staged919
    python -m http.server 4209 --bind 127.0.0.1 --directory ../staged919
    export BASE=http://localhost:4209/game/
    node tests/mix-live.mjs
    node tests/update.mjs
    node tests/play.mjs
    node tests/halt-live.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --trackside
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --stadium
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs

The local browser and SDK paths describe this test machine. The [neck and poll study](poll.md) and [Suno edit recipe](sound.md) include the new commands. With the extracted review archive served locally, run PAGE=http://127.0.0.1:4281/review/compare.html#poll node tests/poll-page.mjs.

The additional tests include the studio views in both browsers, 100 jumping efforts on each mesh, sleeve and tack clearance, attendance while changing detail and reverse seeks. See reports/phase919.log for the test order. The first footage comparison finished before these tests began. Calibration, pause and seek behaviour are in reports/mix-live919.log. The separate programme fixture checks all four decoded stereo files. Its first run paused the replay before waiting for its ambience. Correcting that test allowed playback to begin before checking the two loops and the subsequent pause. See reports/programme919.log. Media recording and background file transfers can add overhead to measured playback.

To verify the archive, extract the source elsewhere. With a populated npm cache run npm ci --offline --no-audit --no-fund. Activate the Emscripten SDK, run npm run sim and use cmp on public/ride.wasm and public/ride-v4.wasm against the packaged modules. Run npm run build, diff -qr against the original dist, then npm test. The records are reports/wasm919.log, reports/clean919.log and reports/retest919.log. The visual check node tools/quality.mjs deliberately returns a nonzero status with seven open art groups. With REVIEW pointing to the extracted review folder it also verifies each listed evidence path.

### 0.9.18



Open [Along the grandstand](stands.md) for the seating change, its limitations and the repeatable tests. Both MP4 uploads informed this pass. The [viewing record](reference-ledger.md) lists the actual windows reviewed and which parts of the revised ride they informed. The [A–H guide](acceptance.md) and [coverage index](coverage.md) flag open work.

Manifest eebf8f4e95924b4c lists 22 payloads totalling 6,276,570 bytes. The per-file gzip estimate is 3,854,034 bytes. The service worker and manifest are extra. The current WebAssembly simulation still uses revision 8. The stands have new seating patterns, spectators and shade. Mechanical inputs and the underlying simulation are unchanged. The offline tests include recordings from revisions 4, 5, 6 and 7.

### Live browser timing

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2 on ANGLE Vulkan SwiftShader with a 680 × 383 drawing buffer under a 960 × 540 HUD. These are actual requestAnimationFrame intervals from the first displayed HUD to the sheet, including recording overhead. The game clock starts at the line. Wall time from the start command includes loading. The file also includes menu time. The 25 fps video container repeats frames. Audio comes from the mix bus aligned approximately by duration.

| Live recording in motion/ | Intervals | Median, ms | p95 | p99 | Worst | Command to sheet, s | Game clock | File length, s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| live918.mp4 · First fence | 57 | 150.0 | 283.3 | 433.2 | 433.2 | 15.745 | 0:06.50 | 19.96 |
| live-trackside918.mp4 · First fence from the side | 65 | 116.7 | 216.7 | 350.0 | 350.0 | 15.690 | 0:06.50 | 19.28 |
| live-stadium918.mp4 · Left lead from a walk | 374 | 133.3 | 200.0 | 349.9 | 516.7 | 58.974 | 0:46.10 | 62.52 |

The median interval during the full ride corresponds to about 7.5 frames per second. Movement on this software renderer is uneven. The two sides of motion/stands918.mp4 sample the same replay at 24 fps. It cannot establish live performance. Firefox 142.0.1 under Xvfb reported llvmpipe or similar and passed the first line, pause, resume, the result, Trackside replay and seeking. The physical scoreboard matched the HUD at all 27 sampled Chromium updates. A tab switch held the clock at 0:03.45. Stepping between ticks 1305 and 1306 changed the faults from zero to four and back. No real controller, Safari, hardware WebGPU or integrated or discrete GPU performance was verified.

### Rendering probe

The Chromium performance probe used WebGL 2, 680 × 384, scale 1 and Performance meshes. All 39 intervals total 11.253 s with seeks and readback. First intervals after scene changes were 1,993.1, 1,799.6, 2,989.7 ms respectively. The 36 warm intervals have a median of 113.7 ms, p95 of 212.4 ms and p99 and worst of 214.3 ms. These are wall times. The separate batch medians in reports/cost918.log were 1.7688 ms per full pose, 0.8125 ms per compact pose and 0.0006 ms per simulation operation. GPU timestamps were unavailable.

| Sample | Draw calls | Triangles | Programs | Geometry bytes | Mapped RGBA estimate incl. mipmaps |
| --- | ---: | ---: | ---: | ---: | ---: |
| Schooling | 191 | 220,625 | 27 | 20,360,912 | 23,822,940 |
| Night | 204 | 181,882 | 27 | 23,996,468 | 25,155,428 |
| Cross-country | 176 | 188,509 | 31 | 21,829,820 | 11,468,288 |

The dressage court uses 9,849,056 compact geometry bytes and an estimated 11,081,652 mapped bytes. The shadow estimate adds 2,097,152 bytes per compact scene. Counts of geometries, textures and programs were steady over four cycles. These figures count the scene buffers and estimates for textures. Driver memory, source matrices retained by the dynamic turf and temporary allocations are excluded. See reports/resources918.log for full meshes.

### Commands and build evidence

From the source root, with the dependencies in package-lock.json installed, run the following. See docs/footing.md for the two-server comparison and isolated surface probes. The 4208 address is the local staging server. Use a separate shell for each server.

    npm run build
    npm test
    npm run dev
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/stress.mjs
    node tests/cost.mjs
    bash tools/stage.sh ../staged918
    python -m http.server 4208 --bind 127.0.0.1 --directory ../staged918
    export BASE=http://localhost:4208/game/
    node tests/mix-live.mjs
    node tests/update.mjs
    node tests/play.mjs
    node tests/halt-live.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --trackside
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --stadium
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs

The local browser and SDK paths describe this test machine. See [the grandstand study](stands.md) for the comparison commands. With the extracted review archive served locally, the new control test is PAGE=http://127.0.0.1:4281/review/compare.html#stands node tests/stands-page.mjs.

The additional tests include the studio views in both browsers, 100 jumping efforts on each mesh, sleeve and tack clearance, attendance while changing detail and reverse seeks. The logs in reports/phase918.log and reports/recheck918.log preserve the test order and outcomes. The first pose and rendering probes ran while the comparison film was being captured. I repeated cost, stress and all three live runs in sequence after the other tests and captures were finished. The table, JSON and playable movies use that second set. The initial logs end in -shared-initial918.log and reports/quiet918.log records the repeats. Both the calibration and live pause and seek audio tests passed.

To verify the archive, extract the source elsewhere. With a populated npm cache run npm ci --offline --no-audit --no-fund. Activate the Emscripten SDK, run npm run sim and use cmp on public/ride.wasm and public/ride-v4.wasm against the packaged modules. Run npm run build, diff -qr against the original dist, then npm test. The records are reports/wasm918.log, reports/clean918.log and reports/retest918.log. The visual check node tools/quality.mjs deliberately returns a nonzero status with seven open art groups. With REVIEW pointing to the extracted review folder it also verifies each listed evidence path.

### 0.9.17



Open [Rendering the stadium](flow.md) for the rendering change, its limitations and the repeatable tests. Both MP4 uploads informed this pass. The [viewing record](reference-ledger.md) lists the actual windows reviewed and which parts of the revised ride they informed. The [A–H guide](acceptance.md) and [coverage index](coverage.md) flag open work.

Manifest cfe41bd52f3b3431 lists 22 payloads totalling 6,274,090 bytes. The per-file gzip estimate is 3,852,632 bytes. The service worker and manifest are extra. The current WebAssembly simulation still uses revision 8. Software WebGL groups the seating, trees and grass. Mechanical inputs and the underlying simulation are unchanged. The offline tests include recordings from revisions 4, 5, 6 and 7.

### Live browser timing

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2 on ANGLE Vulkan SwiftShader with a 680 × 383 drawing buffer under a 960 × 540 HUD. These are actual requestAnimationFrame intervals from the first displayed HUD to the sheet, including recording overhead. The game clock starts at the line. Wall time from the start command includes loading. The file also includes menu time. The 25 fps video container repeats frames. Audio comes from the mix bus aligned approximately by duration.

| Live recording in motion/ | Intervals | Median, ms | p95 | p99 | Worst | Command to sheet, s | Game clock | File length, s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| live917.mp4 · First fence | 64 | 133.3 | 183.4 | 350.1 | 350.1 | 16.303 | 0:06.50 | 19.88 |
| live-trackside917.mp4 · First fence from the side | 69 | 116.7 | 200.0 | 316.6 | 316.6 | 16.726 | 0:06.50 | 20.04 |
| live-stadium917.mp4 · Left lead from a walk | 366 | 133.4 | 199.9 | 316.7 | 466.6 | 59.880 | 0:46.10 | 62.96 |

The median interval during the full ride corresponds to about 7.5 frames per second. Movement on this software renderer is uneven. The two sides of motion/flow917.mp4 sample the same replay at 24 fps. It cannot establish live performance. Firefox 142.0.1 under Xvfb reported llvmpipe or similar and passed the first line, pause, resume, the result, Trackside replay and seeking. The physical scoreboard matched the HUD at all 48 sampled Chromium updates. A tab switch held the clock at 0:03.39. Stepping between ticks 1305 and 1306 changed the faults from zero to four and back. No real controller, Safari, hardware WebGPU or integrated or discrete GPU performance was verified.

### Rendering probe

The Chromium performance probe used WebGL 2, 680 × 384, scale 1 and Performance meshes. All 39 intervals total 11.735 s with seeks and readback. First intervals after scene changes were 2,319.1, 2,002.0, 3,296.8 ms respectively. The 36 warm intervals have a median of 111.7 ms, p95 of 151.9 ms and p99 and worst of 190.4 ms. These are wall times. The separate batch medians in reports/cost917.log were 1.8438 ms per full pose, 0.8500 ms per compact pose and 0.0006 ms per simulation operation. GPU timestamps were unavailable.

| Sample | Draw calls | Triangles | Programs | Geometry bytes | Mapped RGBA estimate incl. mipmaps |
| --- | ---: | ---: | ---: | ---: | ---: |
| Schooling | 191 | 206,123 | 27 | 18,740,532 | 23,822,940 |
| Night | 204 | 178,022 | 27 | 21,608,592 | 25,155,428 |
| Cross-country | 176 | 188,509 | 31 | 21,829,820 | 11,468,288 |

The dressage court uses 9,447,032 compact geometry bytes and an estimated 11,081,652 mapped bytes. The shadow estimate adds 2,097,152 bytes per compact scene. Counts of geometries, textures and programs were steady over four cycles. These figures count the scene buffers and estimates for textures. Driver memory, source matrices retained by the dynamic turf and temporary allocations are excluded. See reports/resources917.log for full meshes.

### Commands and build evidence

From the source root, with the dependencies in package-lock.json installed, run the following. See docs/footing.md for the two-server comparison and isolated surface probes. The 4207 address is the local staging server. Use a separate shell for each server.

    npm run build
    npm test
    npm run dev
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/stress.mjs
    node tests/cost.mjs
    bash tools/stage.sh ../staged917
    python -m http.server 4207 --bind 127.0.0.1 --directory ../staged917
    export BASE=http://localhost:4207/game/
    node tests/mix-live.mjs
    node tests/update.mjs
    node tests/play.mjs
    node tests/halt-live.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --trackside
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --stadium
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs

The local browser and SDK paths describe this test machine. See [the rendering study](flow.md) for the controlled timings and comparison commands. With the extracted review archive served locally, the new control test is PAGE=http://127.0.0.1:4281/review/compare.html#flow node tests/flow-page.mjs.

The additional tests include the studio views in both browsers, 100 jumping efforts on each mesh, sleeve and tack clearance and reverse seeks. The studio build label now follows package.json. Its final HTML differed from the tested file only in that version string. The logs in reports/phase917.log and reports/recheck917.log preserve the test order and exit codes. The concurrent audio test passed calibration but did not find an explicit stop on the most recent mono sample at pause. The implementation removes already ended sources from its active set. The failed check did not establish whether this sample had already ended. I retained reports/mix-live-initial917.log and repeated the unmodified check in isolation. See reports/mix-live917.log for the stop call, silent pause and silent seek in that run.

To verify the archive, extract the source elsewhere. With a populated npm cache run npm ci --offline --no-audit --no-fund. Activate the Emscripten SDK, run npm run sim and use cmp on public/ride.wasm and public/ride-v4.wasm against the packaged modules. Run npm run build, diff -qr against the original dist, then npm test. The records are reports/wasm917.log, reports/clean917.log and reports/retest917.log. The visual check node tools/quality.mjs deliberately returns a nonzero status with seven open art groups. With REVIEW pointing to the extracted review folder it also verifies each listed evidence path.

### 0.9.16



Open [Over the saddle](seat.md) for the motion change, its limitations and the repeatable tests. Both MP4 uploads informed this pass. The [viewing record](reference-ledger.md) lists the actual windows reviewed and which parts of the revised ride they informed. The [A–H guide](acceptance.md) and [coverage index](coverage.md) flag open work.

Manifest 8ed23e6d5fcca641 lists 22 payloads totalling 6,271,791 bytes. The per-file gzip estimate is 3,851,556 bytes. The service worker and manifest are extra. The current WebAssembly simulation still uses revision 8. The new movement affects the rider and rein path and leaves the previous simulation inputs intact. The offline tests include recordings from revisions 4, 5, 6 and 7.

### Live browser timing

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2 on ANGLE Vulkan SwiftShader with a 680 × 383 drawing buffer under a 960 × 540 HUD. These are actual requestAnimationFrame intervals from the first displayed HUD to the sheet, including recording overhead. The game clock starts at the line. Wall time from the start command includes loading. The file also includes menu time. The 25 fps video container repeats frames. Audio comes from the mix bus aligned approximately by duration.

| Live recording in motion/ | Intervals | Median, ms | p95 | p99 | Worst | Command to sheet, s | Game clock | File length, s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| live916.mp4 · First fence | 42 | 200.0 | 333.4 | 2766.7 | 2766.7 | 16.547 | 0:06.50 | 20.64 |
| live-trackside916.mp4 · First fence from the side | 57 | 149.9 | 316.6 | 350.0 | 350.0 | 16.902 | 0:06.50 | 20.04 |
| live-stadium916.mp4 · Left lead from a walk | 281 | 183.3 | 299.9 | 500.0 | 683.2 | 59.150 | 0:46.10 | 62.72 |

The median interval during the full ride corresponds to about 5.5 frames per second. Movement on this software renderer is uneven. The matched replay in motion/seat916.mp4 samples the simulated action at 30 fps. It cannot establish live performance. Firefox 142.0.1 under Xvfb reported llvmpipe or similar and passed the first line, pause, resume, the result, Trackside replay and seeking. The physical scoreboard matched the HUD at all 37 sampled Chromium updates. A tab switch held the clock at 0:03.67. Stepping between ticks 1305 and 1306 changed the faults from zero to four and back. No real controller, Safari, hardware WebGPU or integrated or discrete GPU performance was verified.

### Rendering probe

The Chromium performance probe used WebGL 2, 680 × 384, scale 1 and Performance meshes. All 39 intervals total 13.091 s with seeks and readback. First intervals after scene changes were 2,277.5, 2,230.6, 3,050.9 ms respectively. The 36 warm intervals have a median of 134.6 ms, p95 of 237.2 ms and p99 and worst of 267.3 ms. These are wall times. The separate batch medians in reports/cost916.log were 1.8438 ms per full pose, 0.8562 ms per compact pose and 0.0006 ms per simulation operation. GPU timestamps were unavailable.

| Sample | Draw calls | Triangles | Programs | Geometry bytes | Mapped RGBA estimate incl. mipmaps |
| --- | ---: | ---: | ---: | ---: | ---: |
| Schooling | 191 | 206,123 | 28 | 12,938,148 | 23,822,940 |
| Night | 204 | 178,022 | 28 | 15,806,208 | 25,155,428 |
| Cross-country | 176 | 188,509 | 31 | 21,829,820 | 11,468,288 |

The measured counts match 0.9.15. The dressage court uses 7,585,292 compact geometry bytes and an estimated 11,081,652 mapped bytes. The shadow estimate adds 2,097,152 bytes per compact scene. Counts of geometries, textures and programs were steady over four cycles. Driver memory and temporary allocations are excluded. See reports/resources916.log for full meshes.

### Commands and build evidence

From the source root, with the dependencies in package-lock.json installed, run the following. See docs/footing.md for the two-server comparison and isolated surface probes. The 4206 address is the local staging server. Use a separate shell for each server.

    npm run build
    npm test
    npm run dev
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/stress.mjs
    node tests/cost.mjs
    bash tools/stage.sh ../staged916
    python -m http.server 4206 --bind 127.0.0.1 --directory ../staged916
    export BASE=http://localhost:4206/game/
    node tests/mix-live.mjs
    node tests/update.mjs
    node tests/play.mjs
    node tests/halt-live.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --trackside
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --stadium
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs

The local browser and SDK paths describe this test machine. See [the motion study](seat.md) for the additional comparison commands, Chrome and Firefox studio checks and the paired 277-tick recordings. With the extracted review archive served locally, the new control test is PAGE=http://127.0.0.1:4281/review/compare.html#seat node tests/seat-page.mjs.

The additional tests are in reports/seat916.log, reports/seat-compare916.log, reports/rig916.log and reports/landings916.log. The studio tests cover the two angles, bookmarks, playback and narrow-screen layout. The logs in reports/phase916.log and reports/recheck916.log preserve the test order and exit codes. During concurrent recordings and pose tests the first-fence ride finished in 6.50 seconds but gave fewer than five scoreboard samples. I preserved that result in reports/play-initial916.log. The same check run separately passed in reports/play916.log. The browser blocked file navigation in Chromium. The studio worked over localhost in Chromium and offline from the extracted file in Firefox. See the movement notes for the first comparison of floating-point values and the subsequent tolerance.

The 0.9.16 live recordings ran against the staged game at port 4206. The screenshot writer still used the previous filename suffix. The timestamps matched the Trackside and stadium recordings in reports/phase916.log. I copied these six new captures into screens/ with the correct suffix and updated tests/live.mjs to derive the suffix from package.json. The video, gameplay and measurements were unchanged.

To verify the archive, extract the source elsewhere. With a populated npm cache run npm ci --offline --no-audit --no-fund. Activate the Emscripten SDK, run npm run sim and use cmp on public/ride.wasm and public/ride-v4.wasm against the packaged modules. Run npm run build, diff -qr against the original dist, then npm test. The records are reports/wasm916.log, reports/clean916.log and reports/retest916.log. The visual check node tools/quality.mjs deliberately returns a nonzero status with seven open art groups. With REVIEW pointing to the extracted review folder it also verifies each listed evidence path.

### 0.9.15



Open [The tail in motion](tail.md) for the motion change, its limitations and the repeatable tests. Both MP4 uploads informed this pass. The [viewing record](reference-ledger.md) lists the actual windows reviewed and which parts of the revised ride they informed. The [A–H guide](acceptance.md) and [coverage index](coverage.md) flag open work.

Manifest 60c9f9f8fa375cde lists 22 payloads totalling 6,271,433 bytes. The per-file gzip estimate is 3,851,298 bytes. The service worker and manifest are extra. The current WebAssembly simulation still uses revision 8. The new movement affects the rendered hair and leaves the previous simulation inputs intact. The offline tests include recordings from revisions 4, 5, 6 and 7.

### Live browser timing

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2 on ANGLE Vulkan SwiftShader with a 680 × 383 drawing buffer under a 960 × 540 HUD. These are actual requestAnimationFrame intervals from the first displayed HUD to the sheet, including recording overhead. The game clock starts at the line. Wall time from the start command includes loading. The file also includes menu time. The 25 fps video container repeats frames. Audio comes from the mix bus aligned approximately by duration.

| Live recording in motion/ | Intervals | Median, ms | p95 | p99 | Worst | Command to sheet, s | Game clock | File length, s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| live915.mp4 · First fence | 40 | 216.7 | 250.1 | 466.6 | 466.6 | 16.089 | 0:06.50 | 19.40 |
| live-trackside915.mp4 · First fence from the side | 55 | 150.0 | 316.8 | 383.3 | 383.3 | 15.227 | 0:06.50 | 18.52 |
| live-stadium915.mp4 · Left lead from a walk | 286 | 183.3 | 266.7 | 433.3 | 633.3 | 59.349 | 0:46.10 | 64.04 |

The median interval during the full ride corresponds to about 5.5 frames per second. Movement on this software renderer is uneven. The matched replay in motion/tail915.mp4 samples the simulated action at 30 fps. It cannot establish live performance. Firefox 142.0.1 under Xvfb reported llvmpipe or similar and passed the first line, pause, resume, the result, Trackside replay and seeking. The physical scoreboard matched the HUD at all eight sampled Chromium updates. A tab switch held the clock at 0:03.46. Stepping between ticks 1305 and 1306 changed the faults from zero to four and back. No real controller, Safari, hardware WebGPU or integrated or discrete GPU performance was verified.

### Rendering probe

The Chromium performance probe used WebGL 2, 680 × 384, scale 1 and Performance meshes. All 39 intervals total 13.380 s with seeks and readback. First intervals after scene changes were 2,474.8, 2,047.9, 3,400.2 ms respectively. The 36 warm intervals have a median of 124.4 ms, p95 of 229.2 ms and p99 and worst of 281.2 ms. These are wall times. The separate batch medians in reports/cost915.log were 1.7500 ms per full pose, 0.8250 ms per compact pose and 0.0006 ms per simulation operation. GPU timestamps were unavailable.

| Sample | Draw calls | Triangles | Programs | Geometry bytes | Mapped RGBA estimate incl. mipmaps |
| --- | ---: | ---: | ---: | ---: | ---: |
| Schooling | 191 | 206,123 | 28 | 12,938,148 | 23,822,940 |
| Night | 204 | 178,022 | 28 | 15,806,208 | 25,155,428 |
| Cross-country | 176 | 188,509 | 31 | 21,829,820 | 11,468,288 |

The measured counts match 0.9.14. The dressage court uses 7,585,292 compact geometry bytes and an estimated 11,081,652 mapped bytes. The shadow estimate adds 2,097,152 bytes per compact scene. Counts of geometries, textures and programs were steady over four cycles. Driver memory and temporary allocations are excluded. See reports/resources915.log for full meshes.

### Commands and build evidence

From the source root, with the dependencies in package-lock.json installed, run the following. See docs/footing.md for the two-server comparison and isolated surface probes. The 4205 address is the local staging server. Use a separate shell for each server.

    npm run build
    npm test
    npm run dev
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/stress.mjs
    node tests/cost.mjs
    bash tools/stage.sh ../staged915
    python -m http.server 4205 --bind 127.0.0.1 --directory ../staged915
    export BASE=http://localhost:4205/game/
    node tests/mix-live.mjs
    node tests/update.mjs
    node tests/play.mjs
    node tests/halt-live.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --trackside
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --stadium
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs

The local browser and SDK paths describe this test machine. See [the motion study](tail.md) for the additional comparison commands, Chrome and Firefox studio checks and the paired 277-tick recordings. With the extracted review archive served locally, the new control test is PAGE=http://127.0.0.1:4281/review/compare.html#tail node tests/tail-page.mjs.

The additional movement checks are in reports/hair915.log, reports/tail-compare915.log, reports/rig915.log and reports/landings915.log. The studio checks include tick stepping, quarter-speed playback, pause, bookmark selection, playback at the end of the clip, lighting, orbit and narrow-screen layout. The run order and exit codes are in reports/phase915.log. The two initial failures in the previous release remain documented below.

To verify the archive, extract the source elsewhere. With a populated npm cache run npm ci --offline --no-audit --no-fund. Activate the Emscripten SDK, run npm run sim and use cmp on public/ride.wasm and public/ride-v4.wasm against the packaged modules. Run npm run build, diff -qr against the original dist, then npm test. The records are reports/wasm915.log, reports/clean915.log and reports/retest915.log. The visual check node tools/quality.mjs deliberately returns a nonzero status with seven open art groups. With REVIEW pointing to the extracted review folder it also verifies each listed evidence path.

### 0.9.14



Open [The landing stride](landing.md) for the motion change, its limitations and the repeatable tests. Both MP4 uploads informed this pass. The [viewing record](reference-ledger.md) lists the actual windows reviewed and which parts of the revised ride they informed. The [A–H guide](acceptance.md) and [coverage index](coverage.md) flag open work.

Manifest 17be1fa2028c7947 lists 22 payloads totalling 6,270,815 bytes. The per-file gzip estimate is 3,850,967 bytes. The service worker and manifest are extra. The new WebAssembly simulation uses revision 8. I retained the earlier riding paths for stored inputs. The offline tests include recordings from revisions 4, 5, 6 and 7.

### Live browser timing

Chromium 156.0.8078.79 on Linux x86-64 used WebGL 2 on ANGLE Vulkan SwiftShader with a 680 × 383 drawing buffer under a 960 × 540 HUD. These are actual requestAnimationFrame intervals from the first displayed HUD to the sheet, including recording overhead. The game clock starts at the line. Wall time from the start command includes loading. The file also includes menu time. The 25 fps video container repeats frames. Audio comes from the mix bus aligned approximately by duration.

| Live recording in motion/ | Intervals | Median, ms | p95 | p99 | Worst | Command to sheet, s | Game clock | File length, s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| live914.mp4 · First fence | 38 | 233.3 | 316.6 | 383.3 | 383.3 | 16.152 | 0:06.50 | 19.68 |
| live-trackside914.mp4 · First fence from the side | 52 | 150.1 | 283.2 | 383.3 | 383.3 | 15.140 | 0:06.50 | 18.76 |
| live-stadium914.mp4 · Left lead from a walk | 276 | 183.3 | 283.4 | 516.7 | 666.6 | 59.594 | 0:46.10 | 62.92 |

The median interval in the full ride corresponds to about 5.5 frames per second. Several poses disappear in the first jump on this software renderer. The fixed-step comparison in motion/landing914.mp4 shows the simulated action at 30 fps. It cannot establish live performance. Firefox 142.0.1 under Xvfb reported llvmpipe or similar and passed the first line, pause, resume, the result, Trackside replay and seeking. The physical board matched the HUD at all 32 sampled Chromium updates. A tab switch held the clock at 0:03.51. Stepping between ticks 1305 and 1306 changed the faults from zero to four in both directions. No real controller, Safari, hardware WebGPU or integrated or discrete GPU performance was verified.

### Rendering probe

The Chromium performance probe used WebGL 2, 680 × 384, scale 1 and Performance meshes. All 39 intervals total 13.489 s with seeks and readback. First intervals after scene changes were 2,443.3 ms, 2,333.9 ms and 3,400.2 ms respectively. The 36 warm intervals have a median of 134.4 ms, p95 of 213.5 ms and p99 and worst of 225.4 ms. These are wall times. The separate batch medians in reports/cost914.log were 1.8500 ms per full pose, 0.8438 ms per compact pose and 0.0006 ms per simulation operation. GPU timestamps were unavailable.

| Sample | Draw calls | Triangles | Programs | Geometry bytes | Mapped RGBA estimate incl. mipmaps |
| --- | ---: | ---: | ---: | ---: | ---: |
| Schooling | 191 | 206,123 | 28 | 12,938,148 | 23,822,940 |
| Night | 204 | 178,022 | 28 | 15,806,208 | 25,155,428 |
| Cross-country | 176 | 188,509 | 31 | 21,829,820 | 11,468,288 |

The measured counts match 0.9.13. The dressage court uses 7,585,292 compact geometry bytes and an estimated 11,081,652 mapped bytes. The shadow estimate adds 2,097,152 bytes per compact scene. Counts of geometries, textures and programs were steady over four cycles. Driver memory and temporary allocations are excluded. See reports/resources914.log for full meshes.

### Commands and build evidence

From the source root, with the dependencies in package-lock.json installed, run the following. See docs/footing.md for the two-server comparison and isolated surface probes. The 4204 address is the local staging server. Use a separate shell for each server.

    npm run sim
    npm run build
    npm test
    npm run dev
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/stress.mjs
    node tests/cost.mjs
    bash tools/stage.sh ../staged914
    python -m http.server 4204 --bind 127.0.0.1 --directory ../staged914
    export BASE=http://localhost:4204/game/
    node tests/mix-live.mjs
    node tests/update.mjs
    node tests/play.mjs
    node tests/halt-live.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --trackside
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --stadium
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs

The local browser and SDK paths describe this test machine. See [the motion study](landing.md) for the additional comparison commands, Chrome and Firefox studio checks and the paired 277-tick recordings. With the extracted review archive served locally, the new control test is PAGE=http://127.0.0.1:4281/review/compare.html#landing node tests/landing-page.mjs.

The first main run exposed a ghost filter that excluded revision 8. The first delivery fixture tried to read a blank score while replay HUD was hidden. The game now accepts the correct range, and the test turns the display on before checking both sides of the penalty. The initial logs are reports/test-initial914.log and reports/delivery-initial914.log. Check reports/phase914.log followed by reports/recheck914.log for the reruns. The latest results supersede the two failures.

To verify the archive, extract the source elsewhere. With a populated npm cache run npm ci --offline --no-audit --no-fund. Activate the Emscripten SDK, run npm run sim and use cmp on public/ride.wasm and public/ride-v4.wasm against the packaged modules. Run npm run build, diff -qr against the original dist, then npm test. The records are reports/wasm914.log, reports/clean914.log and reports/retest914.log. The visual check node tools/quality.mjs deliberately returns a nonzero status with seven open art groups. With REVIEW pointing to the extracted review folder it also verifies each listed evidence path.

### 0.9.13



Manifest 0ae74a9316662cd1 lists 22 payloads. Total transfer before compression is 6,269,734 bytes, with an estimated 3,850,517 bytes after per-file gzip. The worker and manifest are separate. This is a static Three.js game with a local C++ simulation compiled to WebAssembly. The riding core has not changed in this pass. [From the saddle](terraces.md) covers the arena changes, reproducible film and two prior and current cameras. The [reference ledger](reference-ledger.md) lists the moving passages I reviewed in the two uploaded MP4s. Earlier studies cover [the performance setting](pace.md), [cross-country](woodwork.md), [landing](reach.md), [the audio mix](acoustics.md) and [sand and turf](footing.md).

### Live browser timing

Chromium 156.0.8078.79 on Linux x86-64 used ANGLE Vulkan SwiftShader, WebGL 2 and a 680 × 383 drawing buffer under a 960 × 540 HUD. Live recordings include the time spent loading and entering the arena, the transition to results and capture overhead. The interval sample uses requestAnimationFrame callbacks from the first displayed HUD to the sheet. The MP4 container cadence can repeat rendered frames. The mono game output was captured at the mix bus and aligned by duration. Audio offsets are estimates. Look for the recording in motion/live-stadium913.mp4 in the review archive. The first-fence recording is motion/live913.mp4.

| Recording | Intervals | Median, ms | p95 | p99 | Worst | Start command to sheet, s | Official clock | File length, s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| First fence | 37 | 233.4 | 333.3 | 383.3 | 383.3 | 16.613 | 0:06.50 | 20.20 |
| Schooling from a walk | 292 | 166.7 | 283.3 | 466.6 | 733.3 | 59.247 | 0:46.10 | 62.72 |

The previous first-fence run measured 166.8 ms median and 2,400 ms worst. Capture conditions vary. Live riding on this software renderer is visibly uneven. No hardware performance target is verified. Firefox 142.0.1 on Xvfb reported llvmpipe or similar and completed the first line with pause, resume, replay and seeking. All 17 sampled Chromium board updates agreed with the HUD. A tab switch held time at 0:03.50. A separate seek showed zero penalty on tick 1305, then four on tick 1306. Offline restart and playback of stored v4, v5 and v6 rides passed on a nested host. Hardware WebGPU, Safari and physical controller play remain unverified.

### Rendering probe

Chromium used a 680 × 384 WebGL 2 drawing buffer at scale 1, Performance meshes and software rendering. The 39 measured intervals in tests/stress.mjs totalled 12.274 s and include replay seeks and a one-pixel readback. The first interval after each change was 2,466.5 ms for schooling, 1,987.0 ms at night and 2,932.6 ms in the field. The 36 warm intervals measured 130.7 ms median, 186.2 ms p95 and 195.8 ms p99 and worst. The previous warm median was 135.2 ms. These are wall times. No GPU timestamps were available. Native and WebAssembly test logs are in reports/test913.log. The separate batch probe in reports/cost913.log measured medians of 1.6938 ms for a full pose, 0.8000 ms for a compact pose and 0.0006 ms for simulation.

| Sample | Draw calls | Triangles | Programs | Geometry bytes | Mapped RGBA estimate incl. mipmaps |
| --- | ---: | ---: | ---: | ---: | ---: |
| Schooling | 191 | 206,123 | 28 | 12,938,148 | 23,822,940 |
| Night | 204 | 178,022 | 28 | 15,806,208 | 25,155,428 |
| Cross-country | 176 | 188,509 | 31 | 21,829,820 | 11,468,288 |

The compact schooling scene uses 1,519,020 more geometry bytes and an estimated 4,893,356 more texture bytes than 0.9.12. Compact dressage uses 7,585,292 geometry bytes and 11,081,652 mapped bytes. The compact shadow estimate adds 2,097,152 bytes per scene. Driver overhead and transient allocations are excluded. Counts of geometry, shader programs and textures stayed constant over four cycles. The full setting has separate estimates in reports/resources913.log.

### Commands and build evidence

From the source root, with the dependencies in package-lock.json installed, run the following. See docs/footing.md for the two-server comparison and isolated surface probes. The 4203 address is the local staging server. Use a separate shell for each server.

    npm run build
    npm test
    npm run dev
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/stress.mjs
    node tests/cost.mjs
    node tests/update.mjs
    bash tools/stage.sh ../staged913
    python -m http.server 4203 --bind 127.0.0.1 --directory ../staged913
    export BASE=http://localhost:4203/game/
    node tests/mix-live.mjs
    node tests/play.mjs
    node tests/halt-live.mjs
    node tests/salute-browser.mjs
    node tests/delivery.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/live.mjs --stadium
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs

The paths above describe the test machine. Substitute local browser paths as needed. reports/phase913.log records the sequence. For the archive check, extract the current source separately. Run npm ci --offline --no-audit --no-fund with a populated cache, npm run build, diff -qr against the packaged game files and npm test. See reports/clean913.log. For the additional comparison commands see [From the saddle](terraces.md). The final art check runs with node tools/quality.mjs and returns a failure for seven outstanding groups. The [coverage index](coverage.md) and [A–H guide](acceptance.md) distinguish implemented checks from open review.

· 0.9.6

## What can be ridden

From Ride, take one vertical or choose a complete schooling round. Walk in opens the collecting lane before the start. Training adds dressage, ten connected sectors and all 35 individual cross-country questions. Competition includes individual and team jumping, a two-round final, three dressage rounds and a three-day event with a separate final for individual qualifiers. Single rounds include a short jump-off course. Rival scores use deterministic estimates. The game does not render full runs by rivals.

## Test environment and commands

Tests ran on x86-64 Debian Linux, Node 24.22.3, npm 11.19.1, g++ 14.2, Emscripten 4.0.15, Python 3.12.14 and Chromium 156.0.8078.79 with Playwright 1.56.1. The headless Chromium browser used ANGLE and SwiftShader on Vulkan for WebGL 2. Firefox 142.0.1 was tested separately with an isolated Xvfb display and software OpenGL. No physical GPU, controller or mobile device was available. Safari and WebKit remain untested. The forced WebGPU probe encountered device loss in software and recovered through WebGL 2. WebGPU rendering remains unverified.

The following commands run from the source root. For a different Chromium executable, set CHROME. Browser tests write logs to stdout and captures in the parent directory. Use separate terminals for the servers. Stage the production build in an empty testing directory.

    PYTHONPATH=../deps python tools/sculpt.py
    PYTHONPATH=../deps python tools/sculpt.py --lite
    node tools/audit.mjs
    npm run sim
    npm test
    npx tsx tests/accept.ts --traces
    npx tsx tests/return.ts --fixture
    node tools/demo.mjs
    npm run build
    bash tools/stage.sh
    python -m http.server 3000 --bind 0.0.0.0 --directory ../showcase
    python -m http.server 4173 -d dist
    npm run dev

    BASE=http://localhost:4173/ node tests/play.mjs
    BASE=http://localhost:4173/ node tests/entrance.mjs
    BASE=http://localhost:4173/ node tests/webgpu.mjs
    npx tsx tests/field.ts
    node tests/country.mjs
    node tests/delivery.mjs
    node tests/pack.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    node tests/gallery.mjs --perf
    BASE=http://localhost:5191/ node tests/gallery.mjs
    BASE=http://localhost:5191/ FRAMES=../frames5 node tests/motion.mjs
    BASE=http://localhost:5191/ node tests/lab.mjs
    WASM=public/ride-v4.wasm npx tsx tests/contact.ts
    npx tsx tests/contact.ts
    node tests/gallery.mjs --portraits
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers BASE=http://localhost:4173/ node tests/live.mjs
    node tests/hub.mjs
    node tests/survey.mjs
    BASE=http://localhost:5191/ node tests/stress.mjs --baseline
    node tests/stress.mjs
    npx tsx tests/championships.ts --fixture
    BASE=http://localhost:4173/ node tests/scenic.mjs
    BASE=http://localhost:4173/ node tests/freestyle.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers npx --no-install playwright install firefox
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers node tests/compatibility.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs

The Firefox commands show the test environment’s browser directory. Substitute a local browser directory and Xvfb installation when reproducing. Firefox headless could not initialize WebGL in this Linux environment. Under Xvfb, Firefox reported “llvmpipe, or similar” and passed the keyboard ride, pause, resume, clear result in 6.50 s, Trackside replay and seek. The Firefox test was repeated on the 0.6 static build and passed. The new cross-country school was tested in Chromium. Performance figures below are from Chromium only.

The --baseline measurement was recorded from the earlier Performance renderer. Repeating the baseline flag runs the current renderer. The second gallery and motion capture used a separate Vite server on port 5191 started with npm run dev -- --port 5191. The ordinary development server on 5173 is also supported. The movie capture requires FFmpeg with libx264. It renders ticks 1072 through 1428 at intervals of four ticks, for clean and faulted runs in that order. It plays the 180 captured frames at 15 fps for half-speed analysis. It has no sound. The gallery records a full-detail frame at each camera bookmark. The performance run predates the final landing adjustment. The test machine produced a display-interruption pause when two graphics suites competed at once. The isolated entrance test then passed.

The authoring environment installed the packages in tools/requirements.txt into ../deps. The README gives the portable virtual environment equivalent. The ordinary build uses the existing GLB and WASM. The SDK, compiler and Python libraries are separate build dependencies.

## Halt at X, the knees and the stands in 0.9.6

See [Halt at X](salute.md) for the new gesture, fitted skin, spectator changes and before-and-after studies. The nine riding pairs, six venue pairs and silent two-second salute film are in review/compare.html. review/studio.html is the 6,391,983-byte current study. review/fold.html is the earlier trial with the 0.9.5 rider. The main gallery, live keyboard jump, rider film and field audience film use 0.9.6. Earlier recordings remain labelled by version.

The keyboard schooling test earned 9.8 for A to X and 8.5 for the halt. It reached the Space cue at zero speed and advanced to the third movement. The replay check covered a 385 px viewport and skipped backwards across the salute without changing the marks. The full script still finishes five programmes with 16 stages. Scripted completion is distinct from human playtesting.

Chromium and Firefox both completed the first vertical at 6.50 s. In the 960 × 540 Chromium recording, the internal canvas was 680 × 383. Wall time to the sheet including preparation and recording overhead was 14.291 s. The 38 samples gave 233.3 / 483.3 / 599.9 ms median / p95 / p99 frame intervals. See motion/live.mp4. Audio and picture were recorded separately and aligned at the end.

The Performance probe below used 36 warm samples across three scenes, including replay seeks and synchronization. Worst warm sample was 299.2 ms. Calls, triangles and program counts were 151 / 244,904 / 24 in schooling, 168 / 212,777 / 24 at night and 164 / 323,277 / 30 at the water. Four venue cycles settled. Schooling geometry increased from 25,353,576 to 36,440,400 bytes at Full. Compact uses 15,534,864 bytes. These are buffer estimates. Full and compact pose updates cost 2.413 and 0.994 ms at the median in batches. Median simulation time was 0.0006 ms per step. Software rendering is too slow for the intended experience. Hardware frame targets remain untested.

The manifest digest begins 9f8201615426111c. The 22 files total 6,219,212 bytes or 3,827,091 gzip bytes. The WebGPU probe fell back. Both GLBs imported in Blender with 21 bones. The glTF validator found no errors or warnings and noted one unused texture coordinate set on each model. The seven entries in docs/art-review.json remain open. Next work includes the tailcoat and thigh overlap, the far spectator rows and more convincing material response in movement.

### Additional commands for 0.9.6

The 4173 server serves dist. A separate localhost server on 4196 serves ../staged96 with the optional review kit at /kit/. Only the historical comparisons use a frozen 0.9.5 tree on port 5196. The current source uses port 5173. Commands below include the environment paths used here. Restore the earlier review/foreleg/surface-prior.json and review/surface-093.json in ../review before comparing. See the README for replacing the authoring environment paths. The source archive includes all input required to rebuild the game independently of the comparison files.

    npm run build
    bash tools/stage.sh ../staged96
    npm test
    node tests/crossing.mjs
    node tests/country.mjs
    node tests/stress.mjs
    node tests/cost.mjs
    node tests/resources.mjs
    env BASE=http://localhost:4173/ node tests/play.mjs
    node tests/lesson.mjs
    env BASE=http://localhost:4196/game/ node tests/delivery.mjs
    node tests/update.mjs
    node tests/pack.mjs
    env PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    env BASE=http://localhost:4173/ node tests/webgpu.mjs
    node tests/survey.mjs
    env PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers BASE=http://localhost:4173/ node tests/live.mjs
    node tests/gallery.mjs
    node tests/athlete.mjs
    node tests/banks.mjs
    node tests/bank-film.mjs
    node tests/athlete-film.mjs
    node tools/studio.mjs
    env STUDY=http://localhost:4196/kit/studio.html node tests/studio.mjs
    env PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers xvfb-run -a -s '-screen 0 1320x860x24' node tests/studio.mjs --firefox
    env REFERENCE=../review/surface-093.json node tests/surface.mjs
    node tests/salute-browser.mjs
    node tests/handoff.mjs --film
    node tests/terrace.mjs
    env BASE=http://localhost:5196/ VERSION=095 node tests/terrace.mjs
    node tests/rig.mjs
    node tests/fit.mjs
    env VERSION=096 node tests/shoulder.mjs
    npx --no-install tsx tests/salute.ts
    node tests/halt-live.mjs
    VERSION=096 node tests/foreleg.mjs
    REQUIRE_CLEAR=1 node tests/strap.mjs
    BASE=http://localhost:5196/ VERSION=095 node tests/handoff.mjs
    env PATH="/workspace/work/browsers/display/usr/bin:$PATH" LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a blender -b -t 2 --factory-startup --python-exit-code 1 --python tools/neutral.py
    BASE=http://localhost:4196/ node tests/hub.mjs

## Thalia and the back rail in 0.9.5

Open review/studio.html in the extracted review archive to look at the moving model under different light. See [Thalia in the light](coat.md) for the coat, bridle and joint measurements, including the remaining compact knee crease. Chromium ran the 6,389,156-byte study over localhost. Local file navigation was unavailable there. Firefox ran it directly from disk offline. Both tests checked nine camera views, nine display layers, both mesh densities, lighting, bookmarks and a 375-pixel viewport. The study includes the two meshes, simulation, ride and font. It needs WebGL 2.

### A request half a second later

Open review/compare.html and find **One rail, two outcomes**. The pictures show the Guided and early Club replays, with the shoe height measured at each sample. The full sequence in motion/school.mp4 plays 180 frames at half speed. At fence two both rides take off at tick 1193, 2.125 m out, travelling at 6 m/s. In Club the left hind knocks the back rail free at 1271. The pole has to fall before the score changes. At 1306, 35 ticks or about 292 ms later, the score rises to four.

For a separate timing test, tests/backrail.ts moved the Club request in two-tick steps, keeping the same input trace otherwise. Of 56 trials, four dropped the pole, three rattled it and 49 cleared it. The request at 7.53 m dropped it. The one 60 ticks later at 4.53 m cleared it at the same takeoff point. The 12 paired pictures do not depict this later Club trial. See review/backrail.json and reports/rail95.log for the data. This is one approach, pace and fence combination.

### What ran

All 22 commands in reports/suite95.log exited successfully. Scripted competition inputs completed all 16 stages across the five programmes. The first vertical finished clear in 6.50 s in both browsers. Twelve samples of the production stadium board agreed with the HUD. The two bank practices each finished in 8.95 s. The gallery and the silent Trackside, bank and rider films are sampled from the 0.9.5 browser renderer. The continuous keyboard recording motion/live.mp4 runs for 17.80 s. The interval from clicking Start riding to the result sheet was 15.20 s, including startup and recording overhead. The 34 frame intervals had a median of 266.6 ms and a 95th percentile of 866.7 ms. Its audio was recorded separately and aligned approximately. The continuous water ride is from 0.9.3.

On the Linux software renderer the Performance preset took 239.5 / 359.1 / 393.5 ms per warmed synchronized sample at p50 / p95 / p99 over 36 frames at 680 × 384. Cold scenes took 2.59, 2.50 and 4.10 seconds. School, night and water used 135, 164 and 162 draw calls and 203,194, 192,349 and 323,193 triangles. See review/performance.json. The compact pose took 0.869 ms per operation at the median in batches and the compact simulation took 0.0006 ms. These CPU measurements exclude rendering. The resource counts settled over four scene cycles. There is no verified 30 or 60 fps hardware result. Device loss in the WebGPU test triggered the WebGL 2 fallback.

### Commands for this pass

Use the servers and dependencies above. The 5195 server held a frozen 0.9.4 tree for the previous views. For comparisons without that tree copy the earlier JSON and pictures from the review archive into ../review. Set the browser path variables to the directories used locally. The developer machine had the following layout.

    export OPENBLAS_NUM_THREADS=1 PYTHONPATH=../deps
    python tools/sculpt.py
    python tools/sculpt.py --lite
    node tools/audit.mjs
    node tools/validate.mjs
    env PATH="/workspace/work/browsers/display/usr/bin:$PATH" LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a blender -b -t 2 --factory-startup --python-exit-code 1 --python tools/neutral.py
    BASE=http://localhost:5195/ VERSION=094 node tests/groom.mjs
    node tests/groom.mjs
    node tests/inspect-coat.mjs
    VERSION=095 node tests/shoulder.mjs
    node tests/rig.mjs
    node tests/fit.mjs
    REFERENCE=../review/surface-094.json node tests/surface.mjs
    node tests/signals.mjs
    node tests/step-views.mjs
    node tools/chart.mjs
    npx --no-install tsc --target ES2022 --module ESNext --moduleResolution Bundler --noEmit --strict --allowImportingTsExtensions --skipLibCheck --resolveJsonModule --types vite/client tools/studio/view.ts
    node tools/studio.mjs
    mkdir -p ../showcase/kit
    cp ../review/studio.html ../showcase/kit/studio.html
    node tests/studio.mjs
    env PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers xvfb-run -a -s '-screen 0 1320x860x24' node tests/studio.mjs --firefox
    FRAMES=../frames95 node tests/motion.mjs
    FRAMES=../frames95 npx --no-install tsx tests/backrail.ts

The following commands generated the main suite reports. Staging copies the static game to the preview root and a nested game directory. Keep an existing kit directory separate from game files.

    npm run build
    bash tools/stage.sh
    npm test
    node tests/crossing.mjs
    node tests/country.mjs
    node tests/stress.mjs
    node tests/cost.mjs
    node tests/resources.mjs
    node tests/gallery.mjs
    node tests/athlete.mjs
    node tests/banks.mjs
    node tests/bank-film.mjs
    node tests/athlete-film.mjs
    env BASE=http://localhost:4173/ node tests/play.mjs
    node tests/lesson.mjs
    node tests/delivery.mjs
    node tests/update.mjs
    node tests/pack.mjs
    env PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    env BASE=http://localhost:4173/ node tests/webgpu.mjs
    node tests/survey.mjs
    env PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers BASE=http://localhost:4173/ node tests/live.mjs

### Rebuilding from the downloads

For build ef6654e0955dff2c, the static payload measured 6,209,576 bytes, or 3,823,010 bytes summed after gzip. That adds 393,662 raw bytes and 295,542 compressed bytes over 0.9.4. Download all three ZIPs and sha256.txt into a fresh directory. The clean check used a populated npm cache. Use npm ci without --offline on a connected machine to populate an empty cache. For the optional model regeneration use the dependencies in tools/requirements.txt and the sculpt commands above in a separate copy.

    sha256sum -c sha256.txt
    for f in the-last-stride-*.zip; do unzip -oq "$f"; done
    cd the-last-stride-source
    npm ci --offline --no-audit --no-fund
    source /workspace/work/emsdk/emsdk_env.sh
    npm run sim
    cmp public/ride.wasm ../the-last-stride-web/ride.wasm
    npm test
    npm run build
    diff -qr dist ../the-last-stride-web --exclude=docs --exclude=README.md
    node tools/studio.mjs
    cmp ../review/studio.html ../the-last-stride-review/review/studio.html
    REVIEW=../the-last-stride-review node tools/quality.mjs

The static files, WASM, both sculpted GLBs and interactive study rebuilt byte for byte. See reports/clean95.log, horse95.log and studioBuild95.log. The extracted comparison and contact pages passed 255 local image checks offline in Firefox. The last command above deliberately returns 1 while the seven visual findings listed in reports/quality95.log remain open. The findings cover Thalia, feet, rider, tack, stands, dressage surface and cross-country scenery. For the separate download and playback check, run node tests/hub.mjs with the kit and game on localhost port 3000. The first packaged run verified the downloads, all eight clips, retirement replay, export, reimport, course preview, focus loss and restart screen. See reports/hub95.log. The file hashes for the archives including this report are in sha256.txt beside the ZIPs.

## The first vertical in 0.9.4

Ride from the home screen or open Replays → The last stride. At the shared bookmark the Balanced input requested the jump at 5.4 m and left the ground at 2.345 m. Deep moved the takeoff 15 cm closer. Late followed the refusal and cost four faults. The production lesson check switched attempts at a common tick, verified the decision and fault total, stepped a frame in each direction and restored the original demonstration. See reports/lesson94.log.

Open [Thalia over the first vertical](shoulder.md) for the joint map, pose comparisons and contact data. The viewer in review/compare.html includes 12 foreleg comparisons, a 296-tick first approach with 76 matching side views, and six other rhythm studies. For a standalone offline chart open review/hoofbeats.html. The 0.9.4 gallery, rider and bank comparisons, motion/rider.mp4 and motion/water.mp4 were captured again with the updated horse. Both films are sampled replays. Earlier labelled material, including the continuous water ride and landscape split views, retains the versions listed in its captions.

Thalia’s revised shoulder and knee weights reduce the average area error during the jump. There is still a visible crease in the tightest fold. The compact knee performs worse in the dressage sample. The 18 tread measurements on the boots remain within 0.01 mm of the stirrups. The fully assembled rider and tack still need visual work. Manual review of the 800 × 450 side and quarter views identified clipping of the lower legs in the close tracking shot, prompting a wider second camera for the chart. The 76 wider views check the projected anchors of all feet and the head. Their greatest absolute normalized screen coordinate was 0.852 or less. This does not guarantee clearance for every vertex.

Manifest be4717c9e094ca4c has 22 payload files, 5,815,914 bytes or 3,527,468 summed gzip bytes. These counts exclude the installer, manifest and documentation. The optional renderer and main JavaScript bundle still trigger Vite size advisories. The earlier and later builds use the same revision 7 simulation. The two sculpt exports have 80,000 and 18,000 triangles and measure 1.67928 m and 1.67126 m at the withers. Both repeated exports were byte-identical. The glTF validator reported zero errors and warnings, with an informational unused UV entry. Blender imported the skin and 21 joints on both. See reports/repeat94.log and neutral94.log.

Scripted inputs completed all 16 rounds of the five championship programs. Both Guided water entries in Chromium completed clear in 8.95 seconds. Fourteen sampled arena board updates agreed with the HUD. The introductory ride finished clear in 6.50 seconds. Repeated scene switches stabilized geometry and texture totals in four passes. Production checks covered reinstating a removed offline module, rejected damaged packs, storage failure, renderer fallback and replay versions 4–7. This remains software rendering on one Linux host. No physical gamepad or GPU, Safari, mobile hardware or sustained 30 or 60 fps result is verified.

### Commands for this pass

Run the current development server on 5173. The comparison commands using 5194 ran against a separate, frozen 0.9.3 checkout. That checkout is optional. For the numerical comparison without the older checkout, set REFERENCE to the extracted review/surface-093.json. Camera captures from both versions are already in the review ZIP. The single-threaded sculpture commands ran twice with both outputs compared using cmp. The system path for the X display tools was extended by /workspace/work/browsers/display/usr/bin. Local Playwright browser binaries were in /workspace/work/browsers. Set these locations to match your installation.

    npm run dev
    npm run dev -- --port 5194
    export OPENBLAS_NUM_THREADS=1 PYTHONPATH=../deps
    python tools/sculpt.py
    python tools/sculpt.py --lite
    node tools/audit.mjs
    node tools/validate.mjs
    cmp ../proof94/thalia.glb public/thalia.glb
    cmp ../proof94/thalia-lite.glb public/thalia-lite.glb
    env LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a blender -b -t 2 --factory-startup --python-exit-code 1 --python tools/neutral.py
    BASE=http://localhost:5194/ VERSION=093 node tests/shoulder.mjs
    VERSION=fit node tests/shoulder.mjs
    node tests/rig.mjs
    node tests/fit.mjs
    BASE=http://localhost:5194/ VERSION=093 node tests/surface.mjs
    node tests/surface.mjs
    node tests/signals.mjs
    node tests/step-views.mjs
    node tools/chart.mjs
    npm run build
    bash tools/stage.sh
    python -m http.server 4173 -d dist
    python -m http.server 3000 --bind 0.0.0.0 --directory ../showcase
    npm test
    node tests/crossing.mjs
    node tests/country.mjs
    node tests/stress.mjs
    node tests/cost.mjs
    node tests/resources.mjs
    node tests/gallery.mjs
    node tests/athlete.mjs
    node tests/banks.mjs
    node tests/bank-film.mjs
    node tests/athlete-film.mjs
    BASE=http://localhost:4173/ node tests/play.mjs
    node tests/lesson.mjs
    node tests/delivery.mjs
    node tests/update.mjs
    node tests/pack.mjs
    env PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    BASE=http://localhost:4173/ node tests/webgpu.mjs
    node tests/survey.mjs
    env PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers BASE=http://localhost:4173/ node tests/live.mjs

The 3000 preview additionally has a review and download page. tests/hub.mjs exercises that page and the production game. Use the ordinary distribution at 4173 to exercise just its game path. The optional source rebuild used the following commands in a fresh extraction with the npm cache populated and the SDK environment active.

    npm ci --offline --no-audit --no-fund
    npm run sim
    cmp public/ride.wasm ../the-last-stride-web/ride.wasm
    npm test
    npm run build
    diff -qr dist ../the-last-stride-web --exclude=docs --exclude=README.md
    REVIEW=../the-last-stride-review node tools/quality.mjs
    node tests/hub.mjs

### Continuous keyboard ride and release status

motion/live.mp4 is an 18.44 s Chromium 156 recording with a 960 × 540 viewport and a 680 × 383 Auto canvas. It took 15.664 s from the start command to the clear sheet, including startup and capture overhead. The 32 observed frame intervals had median 250.1 ms, 95th percentile 550.1 ms and maximum 800 ms. The 16.68 s game audio stream was aligned to the video by end time with a 1.76 s offset. These are actual wall-clock delays on the software renderer. The warmed three-view test below measures a different workload. Neither result meets the target frame rate.

The forced device probe encountered a destroyed device, selected WebGL 2 and completed with zero page errors. Firefox 142.0.1 on software OpenGL completed the first fence by keyboard, including pause and resume, then sought in the Trackside replay. Review reports/suite94.log for the 21 batch exits, reports/signals94.log for the six contact exports and reports/steps94.log for the wider camera. The visual quality check keeps seven groups open. The earlier dated studies below describe their own builds. Files without a version suffix may have been refreshed as described above.

### Archive checks in 0.9.4

The clean build reproduced the simulation module and the complete static payload byte for byte. The two horse assets also matched on rebuilding from a separate extraction of the source tools. All three archives were downloaded from the preview host and their SHA-256 digests checked. Firefox with networking disabled loaded 200 images across the comparisons and chart. All 296 contact labels and all 76 corresponding first-jump views loaded. A separate check at 375 CSS pixels opened review/hoofbeats.html and stepped to the exact landing at tick 716.

See reports/clean94.log, horse94.log, offline94ff.log and quality94.log. The quality check confirmed all 22 files and found the referenced evidence. It exited with status 1 because horse, feet, rider, tack, stadium, court and field still require visual work. See docs/art-review.json for the specific findings.

## The landscape and the two crossings in 0.9.3

[Landscape and water](groves.md) describes the new field geometry, contact effects, replay samples and limitations. The shared planting plan covers the 5,570 m reference route, all 35 single questions and all ten connected sectors. Both water crossings finished clear in 8.95 s with keyboard input on Guided in Chromium 156 and Firefox 142. See reports/crossing93.log, reports/waterfox93.log and the two sets of screenshots in review. The introductory ride in Chromium produced 21 sampled physical board updates matching the HUD and a 6.50 s result. The wide practice line, personal ghost at a different pace, refusal and re-presentation checks passed. The scripted simulation suite completed all 16 stages in five championship programs. No change to replay version, score, course hash, hero GLB or compiled simulation was required.

Use the two version numbers below the split-view slider in review/compare.html to open the separate frames. The current 1280 × 720 gallery, bank views, water film and field practice views were captured again. Of 18 main gallery bookmarks, 16 matched the 0.9.2 files byte for byte. Only water and exit changed. The paired rider comparison, turning and stadium studies and live introductory ride remain from 0.9.2 or earlier as individually labelled. The three-second water study samples every five ticks and plays at 24 fps. Refer to the continuous water recording for the delays observed during actual browser play.

The static manifest version is 6aaee24f5b39fb52 with 22 payload entries, 5,815,484 bytes in total and 3,516,870 after gzip. This includes the optional renderer and compact horse. Both JavaScript bundles still exceed the Vite chunk warning level. The 0.9.3 field estimates and change in the geometry and texture counts are in the [landscape study](groves.md) and the Performance table below. Hardware results are unavailable.

### Continuous water ride in 0.9.3

motion/live-water.mp4 records a 24.08 s continuous Chromium 156 browser session with game audio, through the training menus and first water entry to the score sheet. This used software WebGL 2 on Linux, the Auto preset, a 960 × 540 viewport and 680 × 383 internal pixels sampled at entry. The wall clock from Start riding to the sheet was 20.772 s including preparation. The 61 captured animation intervals had median 183.4 ms, p95 366.6 ms, p99 599.9 ms and maximum 599.9 ms. These include recording overhead. The mono mix peak was 0.2714, RMS 0.0158. The 21.360 s audio track is offset by 2.720 s to align the ends. Synchronization is approximate. See reports/waterlive93.log and review/live-water.json. Software rendering remains too slow for reliably timed manual jumping.

The fresh source extraction regenerated identical static files and WebAssembly. Firefox loaded all 100 offline comparison images. Both corrupt-pack cases rejected the bad content, the evicted replay module was repaired and an installed update waited for the previous client to close. The reported GPU test covers fallback only. The 30 and 60 fps hardware targets, physical controllers and Safari remain unverified.

### Reproducing the 0.9.3 checks

Use the same local SDK and browser prerequisites as the previous study. The stock game is served at 4173, the local diagnostic harness at 5173 and the staged personal preview at 3000. The 5193 command is for the archived 0.9.2 source copy. The --before command saves the historical study from the current test tool pointed at that earlier server. The paired images and metadata are already included in the review archive. For the gallery comparison, REVIEW points at its review subdirectory. For the art check it points at the archive root.

    npm run dev -- --port 5193
    BASE=http://localhost:5193/ node tests/grove-view.mjs --before
    npx --no-install tsc
    npx --no-install tsx tests/groves.ts
    node tests/banks.mjs
    npm run build
    bash tools/stage.sh
    npm test
    node tests/crossing.mjs
    env PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/crossing.mjs --firefox
    node tests/country.mjs
    node tests/stress.mjs
    node tests/resources.mjs
    node tests/grove-view.mjs
    node tests/landscape-compare.mjs
    node tests/gallery.mjs
    node tests/banks.mjs
    node tests/bank-film.mjs
    env BASE=http://localhost:4173/ node tests/play.mjs
    node tests/delivery.mjs
    node tests/update.mjs
    node tests/pack.mjs
    env PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    env BASE=http://localhost:4173/ node tests/webgpu.mjs
    node tests/survey.mjs
    env PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers BASE=http://localhost:4173/ node tests/live.mjs --water

The standalone source extraction and staged preview were checked with the following commands. Offline npm installation uses the local dependency cache. Use npm ci on a fresh machine. The final command needs the additional preview page for the download and comparison checks.

    npm ci --offline --no-audit --no-fund
    npm run sim
    cmp public/ride.wasm ../the-last-stride-web/ride.wasm
    npm test
    npm run build
    diff -qr dist ../the-last-stride-web --exclude=docs --exclude=README.md
    REVIEW=../the-last-stride-review/review node tests/landscape-compare.mjs
    REVIEW=../the-last-stride-review node tools/quality.mjs
    node tests/hub.mjs

The art check deliberately returns a failure while there are open findings. Read docs/art-review.json before interpreting the automated passes as visual acceptance. The principal visible issues are the shoulder fold, repeated foliage and audience poses, clothing intersections and ground shading. The court, hoof and tack findings remain under review.

## Rider, clothing and startup in 0.9.2

Start with the [rider study](rider.md) for original and revised angles, sample points on the sole and stirrup, the elbow and knee surfaces, gaze and the three-camera sequence. The first vertical now has 28 mm less rise at the pelvis reference point, a more flexed leg and an unchanged grip-to-bit distance at tick 675. In the earlier image the sole crossed the inside edge of the iron and missed its far edge. The measured local contact plane now includes all 18 sample points on the two treads.

The renderer now holds the start until the first submitted frame completes. WebGL 2 uses a nonblocking sync object, and WebGPU uses the renderer completion promise. The game keeps gait requests buffered and drops elapsed preparation time. This also applies to resuming from pause. A cancelled entry releases the pending sync. A failed first view or a wait longer than 20 s offers a recovery pause. The existing rule that a live interval longer than three seconds holds the clock is unchanged.

The delayed-callback test reproduced the earlier false pause after 3.350 s. With 0.9.2 the first 3.353 s delay left the game ready to ride. The three queued W taps reached canter. Another 3.350 s delay held the live clock at 0:00.85. The resumed round finished clear in 6.50 s. This test delays a browser callback. It simulates a missed frame and does not directly suspend a GPU. The WebAssembly clock was never mocked. The unit tests separately simulate missing, pending, signalled, rejected, cancelled and timed-out graphics operations. See reports/cold091.log, cold92.log and accept92.log.

In the built distribution, both single-question keyboard water rides finished in 8.95 s without faults. The wide practice route, saved ghost and re-presentation checks passed. The stadium test compared all 29 observed board updates with the visible HUD and verified 0:06.50 at the result. The three-ride lesson preserved the selected tick and restored the correct score. Offline installation and update, two corrupted packs, recovery from an evicted replay module, denied storage and saved revisions 4–7 passed. Firefox under Xvfb completed the first ride and replayed it. Browser evidence uses actual WebGL 2. The forced WebGPU attempt lost the software device and fell back to WebGL 2. A real tab switch held the timer at 0:03.38. Stepping from tick 1305 to 1306 showed the penalty only when the rail fell.

The distribution version is 78bbc3bd29bf7d14. Its 22 payload entries use 5,806,823 bytes, approximately 3,513,031 after gzip. The two JavaScript chunks still trigger Vite’s advisory size warning. The horse model and the WebAssembly binaries are unchanged from 0.9.1. The source includes all generated assets. Reports/clean92.log records a clean extraction, simulation rebuild, tests, build and byte comparison. The art review intentionally remains open. Seven groups need visual work. The main rider limits are finger articulation, cloth clipping, simulated seat pressure and facial expression. The horse shoulder fold, audience repetition and field vegetation also remain visible issues.

### Reviewing the current evidence

Start with review/compare.html, motion/rider.mp4 and motion/live.mp4. The paired rider files have prefixes athlete-091 and athlete-current. The three-camera study, field film and turn film use fixed sample spacing. The live MP4 preserves delays. The original contact-inspector film and the four-second horse portrait are retained from 0.9. The older film of the two schooling approaches is retained from 0.5. These earlier films show the previous rider. The current browser gallery, joint inspector overlays, water, turning and athlete stills use 0.9.2. The earlier timing comparisons are archived under performance-091.json, resources-091.json, cpu-091.json and live-091.json.

### Commands for this pass

The browser and compiler prerequisites and the two server commands are listed above. The current build used the ordinary development server on 5173 and the static host on 4173. For the historical images and measurements the same diagnostic files ran against an isolated 0.9.1 source copy on 5192. The --before switches are intended for that previous version. The ordinary test paths require no earlier source tree. Before generating new comparison data, preserve the original frames.

    npm run dev -- --port 5192
    node tests/startup.mjs --before
    BASE=http://localhost:5192/ VERSION=091 node tests/athlete.mjs
    BASE=http://localhost:5192/ node tests/fit.mjs --before
    npx --no-install tsc
    BASE=http://localhost:5173/ node tests/startup.mjs
    node tests/athlete.mjs
    node tests/fit.mjs
    node tests/rig.mjs
    node tests/releases.mjs
    npx --no-install tsx tests/present.ts
    npm test
    npm run build
    bash tools/stage.sh
    node tests/startup.mjs
    node tests/crossing.mjs
    node tests/country.mjs
    node tests/gallery.mjs
    node tests/stress.mjs
    env PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers BASE=http://localhost:4173/ node tests/live.mjs
    env BASE=http://localhost:4173/ node tests/play.mjs
    node tests/lesson.mjs
    node tests/delivery.mjs
    node tests/update.mjs
    node tests/pack.mjs
    env PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    env PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    env BASE=http://localhost:4173/ node tests/webgpu.mjs
    node tests/survey.mjs
    node tests/resources.mjs
    node tests/cost.mjs
    node tests/banks.mjs
    node tests/balance.mjs
    node tests/bends.mjs
    node tests/bank-film.mjs
    node tests/turnmovie.mjs
    node tests/athlete-film.mjs
    node tests/stress.mjs
    npm ci --offline --no-audit --no-fund
    npm run sim
    npm test
    npm run build
    diff -qr dist ../the-last-stride-web --exclude=docs --exclude=README.md
    REVIEW=../the-last-stride-review node tools/quality.mjs
    node tests/hub.mjs

Use the clean build and quality commands from the extracted source with the sibling web and review folders available. Run the preview check against the separately staged host. The offline npm option uses the test machine’s populated cache. Use npm ci for a clean machine with network access.

## Field audience and water entries in 0.9.1

Open [Water crossings](banks.md) for the geometry checks, camera views, scene resource estimates and limits. This version changes field spectator placement, meshes, attention and brush clearance. Of 18 JPEG gallery bookmarks, 16 are byte-identical to 0.9. Only the two water views changed. The models, simulation binaries, recorded rounds and refusal recovery are unchanged. See reports/compare91.log. The bank study, gallery and timings use the same code and model exports as the built distribution. The 0.9 laboratory and other motion studies remain in the archive.

The production payload dc6b01edde6acea3 contains 5,796,287 bytes, approximately 3,508,502 after gzip. The game and optional WebGPU chunks still exceed Vite’s advisory size. The source rebuild reproduced the game distribution byte for byte, including the simulation. See reports/clean91.log. The unchanged model rebuild is in reports/artifact9.log. The 16 scripted championship rounds, 153 field lines and native and WebAssembly checks passed in the clean copy. The game decisions remained the same. A fresh Chromium introductory ride had 21 sampled board updates matching the HUD, with a 0:06.50 result in the HUD, texture and sheet. Firefox under Xvfb also cleared the introductory line in 6.50 s and replayed it. The offline installation, update, cache repair and legacy replay tests passed.

Under competing software rendering workloads the first wide-line and water practice attempts paused at 0:00.00. A display interval over three seconds triggers the clock hold. Reports/country91.log and crossing91.log record the timeouts. On an overloaded machine, close other graphics-intensive tabs and choose Continue if the display pause appears. The automatic pause remains a limitation on very slow systems.

With the concurrent graphics jobs finished, the wide route at fence 5, saved ghost, refusal recovery and both water entries all passed. See reports/country91solo.log and reports/crossing91solo.log for the reruns. Review the actual Guided rides and sheets in review/crossing-11.jpg, crossing-11-sheet.jpg, crossing-26.jpg and crossing-26-sheet.jpg. A separate interruption check held the clock at 0:03.50 in another tab and verified the rail penalty across ticks 1305–1306. The forced WebGPU attempt lost its software device and fell back to WebGL 2.

The final source also includes tools/quality.mjs. With REVIEW set to the extracted review folder, the visual check verified all 22 payload entries and the named evidence files, then returned status 1 for the open art findings. See docs/art-review.json and reports/quality91.log. The final clean build report is reports/clean91b.log.

### Commands used for the field pass

The initial server and build setup follows the commands above. For the clean rebuild follow the first five commands under the 0.9 checks. The bank placement and clearance fixtures also run inside npm test. Browser tests read the local executable path from CHROME and use localhost ports 5173 for development, 4173 for dist and 3000 for the private preview. The optional preview packaging and comparison page are outside the static runtime.

    npm test
    npx --no-install tsx tests/banks.ts
    npx --no-install tsx tests/bank-clearance.ts
    node tests/resources.mjs
    node tests/bank-film.mjs
    node tests/crossing.mjs
    npm run build
    bash tools/stage.sh
    node tests/banks.mjs
    node tests/gallery.mjs
    node tests/stress.mjs
    node tests/country.mjs
    node tests/update.mjs
    node tests/delivery.mjs
    node tests/pack.mjs
    env PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    env BASE=http://localhost:4173/ node tests/play.mjs
    env PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers BASE=http://localhost:4173/ node tests/live.mjs
    env PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    env BASE=http://localhost:4173/ node tests/webgpu.mjs
    node tests/survey.mjs
    node tests/lesson.mjs
    node tests/hub.mjs

## Changes and verification in 0.9

Revision 7 recordings continue to work. [Turning and hoof contact](balance.md) records three visible corrections. Thalia leaned outward on a circle, the rider's limbs changed length under load and the hooves had a circular bottom. The new pose inclines toward the turn, keeps the four limb segment lengths fixed and uses individual open shoes. The tail moves in tapered locks. Camera pairs, vertex samples, angles and the new film can be reviewed independently.

The production payload a51ade8a92e5fc02 contains 5,789,931 bytes, estimated at 3,505,655 after gzip, excluding the manifest, service worker and documentation. Vite warns about the size of the main and optional WebGPU chunks. Both GLBs have zero validator errors, warnings and hints. Each has one informational entry for a UV set unused by the embedded material. The full model measures 1.67928 m at the withers and the compact model 1.67126 m. The last exporter change cleared unused joint slots and specified buffer targets. The visible data, bind rig and every nonzero skin influence match the earlier export byte for byte. See reports/equivalence9.log. The isolated motion, gallery and stress tests used the earlier export. The static distribution tests use the final export.

The tests in reports/accept9final.log cover the native and WebAssembly simulation, 16 championship rounds, the five assessed dressage programs, 153 practice lines, the 35-effort course and replay migration. The school finished in 46.10 s with zero and four faults at the same time. The long course took 571.08 s clean. In Chromium all 26 sampled texture updates agreed with the HUD. Board, HUD and sheet showed 0:06.50. Switching tabs held the timer at 0:03.41, and stepping from tick 1305 to 1306 added four faults exactly once. The field practice test completed the wide route, recovered a personal ghost on restart and replayed a refusal with successful re-presentation. Firefox under Xvfb cleared the same introductory line and replayed it. The nested Chromium host reopened offline and played revisions 4–7. Corrupt and truncated installations failed safely. A valid update waited until the previous tab closed.

The versioned test logs end in 9, with 9final for the last simulation and build checks. Gallery, contact, turn, portrait and live captures have been refreshed. The 0.5 school movie, the slider frames marked 0.7, 0.8 and 0.8.1 and the old button, chart and competition examples are historical. The strongest visual limitations are easy to see in the current files. In exit.jpg the field spectators have simplified faces and stiff arms. In apex.jpg the rider’s clothing bends sharply at the joints, the foreleg fold looks compressed and the stands repeat. The field foliage remains faceted. These scenes and the live software performance fall short of the visual target.

### Repeating the new checks

Use the development and static servers described above. In this pass a frozen source copy ran on 5191 during the isolated graphics tests. The additional batch timing used 5173. The optional Blender command assumes the display tools are on PATH. The emsdk shell environment and offline npm cache were present for the clean rebuild. With an empty npm cache use npm ci online once.

    npm ci --offline --no-audit --no-fund
    npm run sim
    npm test
    npm run build
    diff -qr dist ../the-last-stride-web --exclude=docs --exclude=README.md
    OPENBLAS_NUM_THREADS=1 PYTHONPATH=/workspace/work/deps python tools/sculpt.py
    OPENBLAS_NUM_THREADS=1 PYTHONPATH=/workspace/work/deps python tools/sculpt.py --lite
    node tools/validate.mjs
    LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a blender -b -t 2 --factory-startup --python-exit-code 1 --python tools/neutral.py
    node tests/rig.mjs
    node tests/releases.mjs
    node tests/turnmovie.mjs
    node tests/cost.mjs
    node tests/update.mjs
    env BASE=http://localhost:5191/ node tests/balance.mjs
    env BASE=http://localhost:5191/ node tests/shoes.mjs
    env BASE=http://localhost:5191/ node tests/bends.mjs
    env BASE=http://localhost:5191/ node tests/lab.mjs
    env BASE=http://localhost:5191/ node tests/gallery.mjs
    env BASE=http://localhost:5191/ node tests/stress.mjs
    env BASE=http://localhost:4173/ node tests/play.mjs
    node tests/lesson.mjs
    node tests/delivery.mjs
    env PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    env PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers BASE=http://localhost:4173/ node tests/live.mjs
    node tests/pack.mjs
    env BASE=http://localhost:4173/ node tests/webgpu.mjs
    env BASE=http://localhost:5191/ node tests/survey.mjs
    node tests/country.mjs
    env PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    env BASE=http://localhost:5191/ node tests/portrait.mjs
    node tests/hub.mjs

## Night correction in 0.8.1

The [motion review](movement.md) describes the problem at a night takeoff and measurements across 100 releases. The new recordings use simulation revision 7. Tests match the revision 5 and 6 compatibility paths to archived state digests on all six traces. The original revision 6 binary had SHA-256 cf95317b06c8a99474621d4609a1b45ed9502c2932530c328cada08083e45baa. The replay library can also use the separate version 4 module. Both contemporary and legacy recordings use current graphics.

The test sequence below was repeated for 0.8.1, excluding regeneration of the unchanged GLBs, inspector movie, still portrait sequence, gridded schooling frames and joint overlay images. These remain from 0.8. The comparison of the first vertical uses 0.7 and 0.8, and the separate night comparison uses 0.8 and 0.8.1. The full venue gallery, timing samples and continuous keyboard recording were refreshed. Reports ending in 81 refer to the patch build. The corrected offline test is in reports/delivery81b.log. The earlier method of comparing rounded gate directions rejected a valid import, and the corrected build accepts it while keeping the checks below. The corrected night test output is in reports/launch81b.log. The two-sided sliders in the review archive also work locally by opening review/compare.html.

Run `node tests/releases.mjs` against the development server for the 100-effort rotation comparison. The night close-up was run with `BASE=http://localhost:5191/ node tests/launch.mjs`. Its first version used a fixed 6 mm tolerance for the left hind, which was already in swing. The test now checks the velocities on both sides of the release, limits the change of displacement to 20 mm per tick and requires the displacement at release to be smaller than the incoming step. The separate test for all takeoffs enforces a 105 mm absolute bound for either hind foot. The package manifest totals 5,785,936 bytes, with 3,503,885 bytes under local gzip estimation.

The offline import fixture found that Node and Chromium rounded a trigonometric direction differently at the seventeenth decimal place. The original night replay was valid, but its hash differed from the course computed by the browser. Import now checks the saved hash against the saved gates, compares geometry at the simulation precision and then uses the trusted local course and local hash. A position or component of direction must agree as a 32-bit float and differ by less than a nanometre in position or 10⁻⁹ in direction. Heights, widths, lengths and competition settings must agree exactly. The test suite rejects changed geometry even with a recalculated hash. The packer now excludes its own outputs on a repeated run. Consecutive runs of `node tools/pack.mjs` produced identical manifest and worker bytes.

## Changes and verification in 0.8

See the [movement review](movement.md) for the leg solve, skin envelopes, rider changes, comparison measurements and unresolved poses. The tests use the same control traces for the older and newer physics. The revision 5 reference was captured from the original module with SHA-256 dfb254648511bab57d9efedd697b391698db99b3dede5b85db1572028d8f254c. The source includes the six state digests and compatibility logic. Running npm test compares the entire 512-byte output after each step as one digest per ride. The compatibility path reproduced all six. A raw snapshot from another revision is rejected.

At cross-country fence 13 the former gallop re-entry caused the right fore to strike at ticks 22,141 and 22,153. The new trace gives one strike at 22,141. For that effort the largest single-tick movement of any sole between ticks 22,016 and 22,179 decreased from 181.7 to 148.7 mm. In the full field trace the shortest same-leg interval observed within 45 ticks of landing increased from 12 to 127 ticks. The earlier breakover, altered trajectory and updated right-fore reach leave the schooling clearance and the separate four-fault back rail intact.

The production test compared 31 physical board updates with the HUD. Both and the final sheet showed 0:06.50 on the clear first-fence ride. Firefox also completed that ride, pause, resume and replay. The nested Chromium test removed a cached module, repaired the pack, restarted offline and opened revisions 4, 5 and 6. A separate test interrupted and corrupted installation in turn and verified each failed attempt left no partial cache.

The 0.8 payload is 5,785,354 bytes or an estimated 3,503,663 bytes after gzip, excluding the manifest, worker and documentation. Both GLBs are included. Smoother skin weights compress less. Vite reports a chunk-size warning for the main and optional WebGPU modules. The packaged game runs with local data. The lab, version comparison and test fixtures are separate.

### Reproducing this pass

Run the build commands from the source root with Emscripten active. The two dev ports used the same source and assets for the browser tests. The second server kept captures independent of live edits. A single server also works if you change BASE. The development inspector received its optional angle display after the marker-only recording. The side-view 0.7 frames were made with the previous build before the second server was updated.

    OPENBLAS_NUM_THREADS=1 PYTHONPATH=../deps python tools/sculpt.py
    OPENBLAS_NUM_THREADS=1 PYTHONPATH=../deps python tools/sculpt.py --lite
    node tools/audit.mjs
    npm run sim
    npx --no-install tsx tests/accept.ts --traces
    npx --no-install tsx tests/line.ts --traces
    npx --no-install tsx tests/return.ts --fixture
    node tools/demo.mjs
    npm test
    npm run build
    bash tools/stage.sh
    npm run dev
    npm run dev -- --port 5191
    python -m http.server 4173 -d dist
    python -m http.server 3000 --bind 0.0.0.0 --directory ../showcase

The server commands use separate terminals. The kit link is present only on the private preview. The source tests use localhost. The following commands generated the measurements and images for this pass.

    VERSION=current node tests/rig.mjs
    FRAMES=../passescurrent node tests/rigshots.mjs
    node tests/bends.mjs
    BASE=http://localhost:5191/ node tests/lab.mjs
    BASE=http://localhost:5191/ node tests/gallery.mjs
    BASE=http://localhost:5191/ node tests/stress.mjs
    BASE=http://localhost:4173/ node tests/play.mjs
    node tests/lesson.mjs
    node tests/delivery.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers BASE=http://localhost:4173/ node tests/live.mjs
    node tests/pack.mjs
    BASE=http://localhost:4173/ node tests/webgpu.mjs
    BASE=http://localhost:5191/ node tests/survey.mjs
    node tests/country.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" xvfb-run -a -s '-screen 0 1320x860x24' node tests/interruption.mjs
    BASE=http://localhost:5191/ node tests/portrait.mjs
    node tests/hub.mjs

For the archive check, extract the source and web ZIPs side by side. From the extracted source with Emscripten on PATH use the commands below. Offline npm installation assumes an existing dependency cache. Use npm ci for the first installation.

    npm ci --offline --no-audit --no-fund
    npm run sim
    cmp public/ride.wasm ../the-last-stride-web/ride.wasm
    npm test
    npm run build
    diff -qr dist ../the-last-stride-web --exclude=docs --exclude=README.md

The extracted source rebuilt the distribution byte for byte, including both simulation modules. Regenerating both horse models from the extracted Python source also matched their archived bytes. The records are reports/clean8.log and reports/artifact8.log. The following sections preserve earlier test passes and comparisons.

## Face, tack and approach comparison in 0.7

The following commands extend the earlier list. The line trace generator runs on the compiled WebAssembly. Run it before rebuilding the three demonstration excerpts. All browser evidence is from the actual Three.js client or a development camera attached to it. No external video or pre-rendered horse is used.

    npx --no-install tsx tests/line.ts --traces
    node tools/demo.mjs
    npm run build
    bash tools/stage.sh
    npm test
    node tests/line.mjs
    node tests/lesson.mjs
    node tests/portrait.mjs
    node tests/gallery.mjs
    BASE=http://localhost:5191/ node tests/lab.mjs
    node tests/survey.mjs
    node tests/stress.mjs
    BASE=http://localhost:4173/ node tests/play.mjs
    node tests/delivery.mjs
    node tests/pack.mjs
    node tests/country.mjs
    BASE=http://localhost:4173/ node tests/webgpu.mjs
    PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers BASE=http://localhost:4173/ node tests/live.mjs
    PATH="/workspace/work/browsers/display/usr/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH=/workspace/work/browsers TEST_DISPLAY=1 xvfb-run -a -s '-screen 0 1320x860x24' node tests/compatibility.mjs
    node tests/hub.mjs

The player now has a comparison in Replays → The last stride. The excerpts hold 950 ticks of the same Club exercise with the line aid on. Balanced asks at about 5.4 m and takes off at 2.345 m. Deep asks at about 2.25 m and takes off at 2.195 m. Both complete all eight efforts in 46.31 s. The late request occurs on tick 785, one tick after the refusal. The horse halts and the original test retires at 950. No result is awarded in demonstration playback. The three full inputs live under tests/traces. Tests record a change of stride length from 3.891 m to 2.981 m before the effort. No hoof contact event fires between launch and the initial forefoot landing 87 ticks later. The other forefoot lands at 94 ticks. The effect timing still depends on presentation rate.

The portrait comparison checks all four lid influences at rest and after seeking through a blink. The eye has a generated iris, shaped lids and a view-dependent glint. A projecting rim at the far nostril originally revealed the background, and an open cuff separated the breeches and boot. Extending those surfaces closed the visible gaps in the checked views. New leather straps follow the bind-space profile, including the attachment near the ear. The grain and rib motion use WebGL shader hooks. WebGPU retains the base mesh and vertex colour. The low detail renderer now filters coarse shadows. Displaying the lesson at landscape width showed an obscured top pole. The Trackside replay now reserves space for the transport controls. Stylized surfaces, the round eye socket, head proportions, crest motion, rider joints and distant spectators remain visible limitations.

**Evidence correction.** A gallery call previously passed a bookmark name in place of a graphics flag and used the compact horse. The full-detail and compact captures now verify 80,000 and 18,000 horse triangles respectively. Compare the compact shots in bridle-06.jpg and bridle-performance.jpg. The 17 full-detail frames in review/data.json include the gate and a separate arena display after the official finish. The 0.7 portrait clip uses a held initial pose and 96 frames sampled in Chromium at 24 Hz. The 0.7 motion inspector uses the same revised horse and 207 source frames. The half-speed school.mp4 is retained from 0.5. The real-time ride and timing checks preceded the final lesson and replay camera work. Gallery and inspector cameras are separate from the player’s replay overlay. Earlier logs and auxiliary screenshots remain for comparison.

The 0.7 manifest counts 5,783,559 bytes before the worker, manifest and documentation. Gzip compression of those files totals 3,276,338 bytes. The manifest includes the separate WebGPU chunk and the compact model. Build warnings concern large chunks. Performance and total GPU residency still need testing on the target hardware.

## Field changes in 0.6

Use npm test for the native and WebAssembly suite. The additional browser run used node tests/country.mjs with dist served on localhost port 4173. The fixture opens the practice school at desktop and phone widths, finishes the fifth fence on the wider route, races the archived gallop in canter, reloads progress and checks three recovery bookmarks. The attached practice excerpt is the first 7,420 ticks of tests/traces/return.json and opens at tick 3,680. It does not award a result. The original complete input remains in the source.

Three turns initially placed their timing gates outside the path of a turning horse. For the new segments, timing lines now follow the actual path tangent at the ends. The tests require zero penalties on every one of 153 combinations of horse, exercise and available suggested line. The ghost plays a separate version 5 input stream with its own WebAssembly instance, aligned at the fractional start. It is tested at five positions against a separate replay, including a reverse seek and the finish. Altering the practice line does not alter the archived input. Current saves also keep one best completed ride per cross-country route, so file sizes can grow with use.

On the full course the Club fixture deliberately withholds the request at the second timber, crosses the 280 m cell boundary, backs across it, circles in trot and recrosses it on approach. No teleport or progress reset is used. Thalia receives 20 refusal penalties, clears 35 questions in 610.38 s and incurs 10 time penalties. The ten split durations sum to the result. Six backwards seeks reproduce the recorded states exactly.

The renderer keeps 49 square ground tiles in view range, each 140 m wide. Reusable buffers concentrate detail near the horse, ahead of travel and around upcoming alternatives. Heights come from the continuous course surface. Fine tile edges stitch to coarser neighbours. The entire course judge, flag layout and contact model remain resident. This is local geometry generation, with no network fetch on approach. The scripted return used 51 allocated patches and measured up to 3.049 mm difference from the analytic surface on the sampled Performance terrain. The test checks the position below the body, not every sole, edge or obstacle. Scene updates also place roped lanes, shelters, route-side vegetation and a worn track on the alternative line. The shelters, placings, landscape features and controlled approach lengths are original interpretations.

The distributable asset manifest reports 5,767,465 bytes, approximately 3,270,580 bytes gzipped, before the service worker, manifest and documentation. That figure describes 0.6. The current field captures use Chromium WebGL 2 on Auto. The ground grid belongs to the development lab only.

## Motion review and changes in 0.5

The original schooling trace had a 0.9124 m discontinuity in a single 1/120 s step during the trot to canter transition. Anchors were also being moved during stance. Measuring every supported hoof from first contact until release over the first 5,750 ticks gives the following comparison. The same inputs ran through the two included WebAssembly versions.

| Simulation | 99th percentile drift | Maximum drift | Largest one-tick movement across all phases |
| --- | ---: | ---: | ---: |
| 4 | 28.703 mm | 190.098 mm | 912.4 mm |
| 5 | 0.004 mm | 0.261 mm | 131.4 mm |

The simulation now carries hoof endpoints and the residual torso angle through changes in support. The renderer fits the shoe to four ground samples and adjusts stirrups, elbows and shoulders. The test measures a point at the centre of each sole. It does not guarantee every edge of a tilting hoof or skinned leg is clear of the surface. The largest movement includes the airborne sweep. Two complete turns on each canter lead, a halt, a gallop and standing on sloped ground have separate fixtures. The native fixture requests a lead change immediately before the phase wraps and checks each limb for duplicate beats.

The first rein strip became almost invisible edge-on. The new reins have a six-sided section connecting each bit ring to its hand, with both held on the left in the full salute. The diagnostic recording in motion/contacts.mp4 shows the transition, lift and landing, then repeats at quarter speed. The 207 browser frames sample every five simulation ticks. The laboratory replaces the stadium with a half-metre grid, keeping the original jump. Hoof trails are colour coded. The square denotes a planted sole, the circle its position and the angle the simulated flexion. Maximum measured attachment error was 0.407 mm. Seeking to four test poses after a jump ahead reproduced the hand positions, seat, joint matrices, rein samples and tail tips. See reports/lab.log, contact-old.log and contact-new.log. The schooling comparison and full gallery were taken after the contact corrections and before the thicker rein geometry. The laboratory and portrait captures include the revised leather.

During riding, the renderer interpolates two simulation ticks. Recorded decisions, input, pole release and score remain discrete. Manual replay steps and seeks show the exact requested tick. Native fixtures also exercise a pass parallel to the back of a rail, an early finish, a wrong fence, skipping A and returning to A after refusing B. That last fixture resets the approach position after the refusal.

The installer reports the game file size and validates the manifest, scripts, models, fonts, simulations and recordings using SHA-256. Its entry HTML can differ on a private host and is checked for a successful response only. Test runs on a disposable origin truncated the download and then returned a changed file with HTTP 200. Both attempts left zero cached packs. A healthy retry installed one complete pack and restarted offline. The browser also entered and exited fullscreen. A second test deletes the old simulation from the completed cache and verifies that the installer repairs it. The nested site then reloads offline and plays a version 4 personal ride and a current demonstration. The build manifest lists 5,657,199 bytes, estimated at 3,254,653 bytes with gzip, before the manifest, worker and documentation.

The Chromium interruption test used two tabs in one window under Xvfb with Playwright focus emulation disabled. Moving focus to the second tab during flight held the competition clock at 3.38 seconds for 1.1 seconds. Returning to the ride produced a 6.50 second clear result. The test also paused the faulted replay on tick 1280 after rail release, verified zero on 1305, four on 1306, then stepped back and forward over the decision. The browser reported the unfocused tab as visible. This checks loss of focus. It does not establish the hidden-document audio path. Earlier attempts to observe a hidden document in Firefox and Chromium under automation timed out.

## Measurements

The full-detail table below is a historical baseline from before the contact changes. The Performance preset has measurements from 0.5 through 0.9.3.

| Scene | First sample, ms | Draw calls | Triangles | Programs | Geometries | Textures |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Schooling | 2,934 | 206 | 535,518 | 18 | 157 | 13 |
| Night | 3,183 | 227 | 574,947 | 18 | 186 | 20 |
| Water | 3,506 | 176 | 686,659 | 22 | 130 | 11 |

The 960 × 540 full-detail WebGL 2 harness sought to recorded poses, reconstructed recent contacts, rendered and waited for a synchronous pixel readback. After excluding the first sample of each scene, the 36 samples had nearest-rank p50 **632.9 ms**, p95 **954.5 ms** and p99 **964.8 ms**. This software path is too slow for smooth play. The results include browser scheduling and seeking. They do not predict a hardware frame rate. Auto selects lower rendering resolution and detail for a software adapter during play. No 30 or 60 fps target has been established on hardware. review/perf.json preserves the raw data.

### Performance preset

The same three-scene harness at 680 × 384 produced the following timings. These measurements include synchronization and seeking. Each row has three initial samples plus 36 warmed samples. The final three columns exclude the initial samples. The 99th percentile is the largest warmed sample in this small set.

| Variant | Sum of 39 intervals | School, night, water first samples in ms | p50 ms | p95 ms | p99 ms |
| --- | ---: | --- | ---: | ---: | ---: |
| Earlier Performance | 20.11 s | 2,342 / 2,229 / 2,721 | 343.2 | 579.3 | 596.6 |
| 0.5 Performance | 15.44 s | 2,451 / 2,198 / 2,541 | 216.8 | 302.4 | 339.0 |
| 0.6 Performance | 14.37 s | 2,224 / 2,372 / 2,602 | 191.0 | 253.5 | 294.7 |
| 0.7 Performance | 15.18 s | 2,171 / 2,611 / 2,561 | 203.9 | 284.4 | 286.0 |
| 0.8 Performance | 14.20 s | 2,214 / 2,005 / 2,102 | 215.4 | 286.2 | 288.7 |
| 0.8.1 Performance | 14.37 s | 2,044 / 2,383 / 2,145 | 200.3 | 279.0 | 284.9 |
| 0.9 Performance | 15.63 s | 2,753 / 2,225 / 2,297 | 227.5 | 286.5 | 356.6 |
| 0.9.1 Performance | 15.22 s | 2,400 / 2,118 / 2,563 | 212.9 | 300.4 | 318.6 |
| 0.9.2 shared | 18.84 s | 2,667.1 / 2,705.2 / 2,744.7 | 291.2 | 414.3 | 567.4 |
| 0.9.2 isolated | 15.35 s | 2,052.5 / 2,256.5 / 2,535.5 | 233.2 | 314.9 | 319.2 |
| 0.9.3 Performance | 17.04 s | 2,636.7 / 2,197.1 / 3,849.7 | 220.9 | 303.5 | 489.3 |
| 0.9.4 Performance | 18.46 s | 2,832.3 / 2,126.7 / 4,654.6 | 234.0 | 324.1 | 576.9 |
| 0.9.6 Performance | 16.02 s | 2,249.8 / 2,261.9 / 3,080.4 | 229.7 | 298.8 | 299.2 |
| 0.9.5 Performance | 17.91 s | 2,593.6 / 2,497.2 / 4,099.2 | 239.5 | 359.1 | 393.5 |

0.9.4 submitted the same draw, triangle and program counts in all three samples as 0.9.3. The 36 warmed samples were slower by 13.1 ms at the median and 87.6 ms at the 99th percentile. The sample is too small to attribute this difference to skinning. See reports/stress94.log and review/performance-094.json. The camera and replay costs are included. A separate batched CPU probe measured a median of 2.0687 ms per full pose and 0.8125 ms per compact pose. The corresponding simulation costs were 0.0006 and 0.0005 ms per tick. See reports/cost94.log.

In 0.9.3, the school and night views submitted 135 / 164 draws, 203,254 / 192,409 triangles and 23 / 23 programs. Water used 162 draws, 323,253 triangles and 30 programs, a change of +4 draws, −12,260 triangles and +3 programs in the sampled Performance view. The warmed median fell by 12.3 ms from the isolated 0.9.2 sample, while the longest warmed interval grew by 170.1 ms. Neither indicates sustained frame rate. Geometry counts were 118 / 108 / 157 / 164 and texture counts 17 / 17 / 25 / 18 on all four passes. See reports/stress93.log and review/performance-093.json. The earlier isolated sample is in review/performance-092.json.

The first 0.9.2 run overlapped other checks. The second ran after the capture suite finished. See reports/stress92.log, reports/solo92.log, review/performance-092shared.json and review/performance.json. Both measured 135 / 164 / 158 draw calls, 203,254 / 192,409 / 335,513 triangles and 23 / 23 / 27 programs. The new rider reduces submissions by 12 / 12 / 11 draws and adds 7,552 / 7,552 / 8,192 triangles compared with 0.9.1. Resource counts stayed at 118 / 108 / 157 / 156 geometries and 17 / 17 / 25 / 16 textures on each of four passes through school, dressage, night and water. Software timings vary with host load. These figures cannot establish real-time hardware performance.

The 0.9.1 school and night submission counts are unchanged. The water view uses 169 draws, 327,321 triangles and 27 programs. The warmed p95 increased 13.9 ms while p50 and p99 decreased. The maximum in the warmed run was 318.6 ms. See reports/stress91.log and review/performance-091.json. Four returns to each scene held geometry counts at 122 / 112 / 160 / 160 and texture counts at 17 / 17 / 25 / 16. The software path remains too slow for responsive manual timing.

The 0.9 run submitted 147 / 176 / 142 draws, 195,702 / 184,857 / 313,991 triangles and 23 / 23 / 26 programs. Each sampled view used 25 fewer draws and 4,440 more triangles. The warmed median increased 27.2 ms on this software renderer. See reports/stress9.log and review/performance-09.json. Four repetitions of school, court, night and water held geometry counts at 122 / 112 / 160 / 125 and textures at 17 / 17 / 25 / 16.

The 0.7, 0.8 and 0.8.1 runs submitted 172 / 201 / 167 draws, 191,262 / 180,417 / 309,551 triangles and 23 / 23 / 26 programs. Four returns to each of the stadium, court, night and field scenes passed the resource-count check. See reports/stress81.log and review/performance-081.json, with the earlier data in review/performance-07.json. These are wall-clock samples from software rendering. Hardware CPU and GPU intervals and complete memory use remain unknown.

The 0.6 preset has 170 / 194 / 167 draw calls and 189,958 / 179,103 / 308,251 submitted triangles on the three sampled views. A separate four-pass sequence alternated schooling, dressage, night and water. The renderer reported 129 / 118 / 161 / 133 geometries and 11 / 11 / 19 / 10 textures respectively on every pass. This checks count stability, without measuring total process or GPU memory. Raw samples are in review/baseline.json, review/performance-05.json and review/performance-06.json. Low-preset captures start with low-. The file manifest includes the optional mesh, demonstration rides and WebGPU code. Its gzip figures are estimates from local compression. Actual transferred bytes depend on the host.

### Live recording and resource costs in 0.9.2

The 18.08 s continuous keyboard recording in motion/live.mp4 used Chromium 156, SwiftShader WebGL 2, Auto, a 960 × 540 viewport and 680 × 383 internal pixels. The time from Start riding to the result was 14.876 s. Of 34 animation intervals, p50 was 266.7 ms, p95 was 466.6 ms and p99 and maximum were 683.3 ms. Rendering at this speed is inadequate for manual timing. The Web Audio track lasts 15.9 s. It was offset by 2.18 s to align the ends, with mono peak 0.3842 and RMS 0.0161. Sync is approximate. See reports/live92.log and review/live.json. Recording and initial preparation contribute to the observed delays.

The same 80-batch timing protocol described in the 0.9 section measured full poses at 2.1875 / 2.8563 / 10.7813 ms per pose, and compact poses at 0.8563 / 1.2813 / 4.5687 ms for median / p95 / p99 batch averages. Peak batch times increased. The pose now updates the garment vertices, normals and hem. The 1,024-step simulation batches averaged 0.0006 / 0.0010 / 0.0020 ms and 0.0006 / 0.0008 / 0.0019 ms per tick on the same WebAssembly module. See reports/cost92.log and review/cpu.json. These are main-thread wall-clock batch means. They exclude the actual draw and do not imply a GPU frame budget.

| Scene | Full geometry | Performance geometry | Material maps including mips |
| --- | ---: | ---: | ---: |
| School | 25,039,320 B | 10,348,964 B | 16,624,912 B |
| Court | 20,083,000 B | 6,627,708 B | 11,032,508 B |
| Night | 27,424,384 B | 12,081,076 B | 17,957,400 B |
| Field | 45,195,008 B | 22,553,716 B | 19,398,140 B |

The additional directional shadow allowance is 18,874,368 B for full detail and 2,097,152 B for Performance. See review/resources-092.json for the earlier array counts and the [inventory method and limitations](banks.md). These estimates omit driver overhead, browser composition, loading peaks and other allocations.

### Live recording in 0.9.1

The prior live recording preserved 16.16 s of a keyboard ride in Chromium WebGL 2 on SwiftShader. Auto used a 680 × 383 canvas within a 960 × 540 viewport. Start riding to the result took 13.301 s. Across 24 animation intervals p50 was 250.0 ms, p95 was 433.2 ms and p99 and the worst interval were 600.1 ms. The separate 14.40 s game audio was offset by 1.76 s to align the ends, with a mono peak of 0.5137 and RMS of 0.0188. See review/live-091.json and reports/live91.log. The test includes recording overhead and a small sample. The figures cannot establish hardware frame rates.

### Live recording and isolated timings in 0.9

The previous recording ran for 15.32 s. The keyboard ride used Chromium WebGL 2 with SwiftShader, Auto, a 960 × 540 viewport and a 680 × 383 canvas. Start riding to the sheet took 12.682 s. Among 24 animation intervals the median was 250.0 ms, p95 was 516.6 ms and p99 and maximum were 683.3 ms. The 13.74 s audio track was shifted by 1.58 s to align the ends. Mono peak was 0.6155 and RMS 0.0183. See review/live-09.json and reports/live9.log. Recording adds overhead. This is too slow for responsive manual timing.

For a CPU check without drawing, tests/cost.mjs timed 80 batches of 16 poses after 240 warm-up poses. Each pose includes world matrices and the skeleton. Batch averages in ms per pose at p50 / p95 / p99 were 1.1813 / 2.4187 / 3.2562 in full detail and 0.3500 / 0.3938 / 1.5188 in compact detail. The WebAssembly stepping loop used the same start snapshot and 1,024 steps per batch with JavaScript state exchange. Its batch averages were 0.0006 / 0.0007 / 0.0010 and 0.0005 / 0.0007 / 0.0009 ms per tick. Both use the same simulation. Rounding and browser timer precision limit that comparison. These are batch means, excluding the venue, GPU, audio, HUD and browser composition. See review/cpu.json and reports/cost9.log.

### Live recording from 0.8.1

The earlier continuous ride ran 15.04 seconds at a 960 × 540 viewport and 680 × 383 internal resolution. Auto used SwiftShader WebGL 2 in Chromium. Start riding to result took 12.663 seconds. The median of 25 recorded browser animation intervals was 233.3 ms. The 95th percentile was 383.3 ms and the 99th percentile and maximum were 666.6 ms. The game audio lasted 13.68 seconds and was offset by 1.36 seconds to align the ends. Mono peak was 0.6219 and RMS 0.0197. These times include recording overhead and sync is approximate. The recording preceded the import-only change to saved course validation. See reports/live81.log and review/live-081.json.

### Live recording from 0.8

The earlier continuous keyboard capture ran 16.12 seconds. Chromium used Auto on SwiftShader WebGL 2, 960 × 540 with a 680 × 383 canvas. From Start riding to the result took 12.955 seconds including load time. During the ride, 29 browser frame intervals had a median of 233.3 ms, p95 of 433.4 ms and p99 and maximum of 700 ms. The 14.04-second game audio track was aligned to the end of the screen capture with a 2.08-second offset. The mono peak was 0.2844 and RMS was 0.0181. Recording adds overhead and audio sync is approximate. The ride is visibly slow in software. See reports/live8.log and review/live-08.json.

### Live recording from 0.7

The hardware-free Chromium test captured a 960 × 540 screen with the Auto internal canvas at 680 × 383, using the software WebGL 2 backend. The uninterrupted recording runs 16.04 seconds from menu through result. The Start riding action to results took 13.68 seconds including scene setup. The sample covers 21 browser animation intervals after the ride UI appeared, with 250.1 ms median, 466.7 ms p95 and 483.3 ms p99 and maximum. This short recorded segment includes capture overhead. The clock covers 6.50 seconds inside the gates. The slow frame delivery and grouped sounds are apparent. The test mirrored the game output into a browser media stream, then combined that 14.76-second recording with the screen using a 1.28-second offset derived from their durations. Sync is approximate. No microphone was used. The measured mono peak was 0.648 and RMS 0.020. See reports/live7.log and review/live-07.json. FFmpeg and ffprobe are required to reproduce the recording.

### Live playback sample from 0.5

The former continuous silent recording preserves browser timing from the opening screen to the first clear result. Chromium used Auto on SwiftShader with a 960 × 540 viewport and 680 × 383 internal canvas. The clip lasts 18.68 seconds. Start riding to the result took 16.05 seconds including scene setup. The official 6.50 seconds are from crossing the start line to the finish. The sample spans 37 browser animation intervals during the ride. The median was 233.2 ms, p95 316.7 ms and p99 and maximum 683.3 ms. The interval includes work by the recording tool. This is visibly slow. See review/live-05.json. The recorder uses Playwright video capture and a local FFmpeg executable. In this installation the Playwright FFmpeg location linked to /usr/bin/ffmpeg. Use the Playwright FFmpeg installation for your platform if needed.

### Asset and geometry checks

The field sculpt generator measured 1.67928 m at the withers. The mesh has 40,002 vertices and 80,000 triangles. The compact rig has 9,002 vertices, 18,000 triangles and 1.67126 m at the withers. The compact version is used in Performance where available. The asset checks inspect both GLB containers, vertex attribute lengths, indices, normals, joint references, skin weights, bounds and scale. The browser survey measured the two Three.js ground meshes, 12 external letter boards by their placement data and 98 movable top poles across the stadium tracks. The listed pole height refers to its central axis above local ground. The round pole extends approximately 5 cm above that height. review/measurements.json records the actual mesh bounds for each pole. The local grass surface is 90 × 120 m. The dressage court sits within 40 × 80 m of sand. The reference cross-country line measures 5,570 m over the terrain to within 1 cm. See the reference ledger for how those measurements were obtained.

## Test results and review notes

1. Native C++ tested crossing direction and width, first-start latching, time thresholds, contact masks and both leads, a rattle, a delayed single knockdown, water contact, wrong direction and a refusal at B. The geometry fixtures cover schooling height data, spacing and route length. The straight canter sole test measured 260 supported samples. It does not validate every animated joint or slope.
2. Fixed input reached a clear first fence in 6.50 s and eight schooling efforts in 46.10 s. A long request at the second fence caused exactly one four-fault left hind contact on its back rail. Replay state matched at 30, 60, 90 and 120 presentation steps per second and after seeking back. These are simulated presentation schedules.
3. All five stadium tracks and the jump-off finished clear on assisted traces. The full cross-country trace completed 35 questions in 571.08 s. All five dressage scripts reached the end of their sheets. GP, Special and Freestyle contain 35, 44 and 35 original movements. Scripted rides took 339.85, 423.11 and 338.33 seconds. Each result depends on the actual pace and aids used. Competition fixtures inject known results for advancement, quota, best-three team scores and sealing the team classification. A complete championship played in real time on a controller remains untested.
4. Browser exercises include keyboard gait requests, pause, resume, clear result, replay, entering dressage and cross-country, night, the walk-in, unavailable storage, a rejected adapter, portrait and landscape layout, remapping, a nested URL and an offline restart. The stored input traces are in tests/traces in the source package. The gallery uses the actual browser renderer at 1280 × 720, WebGL 2, full detail and no HUD. Its camera and tick list is in tests/gallery.mjs. The interface captures use Auto.
5. Corrections during development included a lost second gait command, a stalled replay button, contact timing when the hind feet pass a spread, small-screen button placement and adapter failure during first presentation. The new bridle and headon bookmarks use a close shaded view and a view down the first line. The opening, warm-up, dark arena and water are useful places to check lighting and silhouette. Use Trackside and quarter speed in Replays to inspect the neck, rider and landing.

## Follow-up checks

- A review of the first trackside sequences exposed a nearly simultaneous foreleg extension and occasional loss of sight of the reins. The revised leg phases place the first forefoot on the ground at tick 716 and the second at 723 in the first vertical test. The order reverses on a change of lead. The new grip follows a point on the animated neck. The current movie is from the revised renderer.
- The training sector ending at 24 previously aligned its finish with the wide route. The corrected finish uses the centreline. Each of the three horses completed both alternatives in the narrow sector and on the full course. The wide course passes flags 5, 24 and 33, with 35 total credits. Thalia recorded 571.08 s direct and 571.58 s wide at the same pace setting. The suggested wide line measures approximately 5,575 m.
- The submitted round sheet is reduced from ordered decisions with stable IDs. Duplicate delivery, backwards seeking over a falling pole, corrupted inputs, altered totals, competition retirement, tied places and simultaneous team and individual standings have fixtures. The synthetic controller fixture covers menu actions, rapid gait requests and disconnect. The dressage fixtures cover premature halts, drift during a salute, lead accuracy and changes.
- tests/championships.ts runs the actual input and simulation for all 16 stages across the five formats. At each stage it serializes and reloads progress and tests the final replay state and judge marks. Automatic steering and scripted aids were used. No end-to-end human skill assessment is implied.

- Browser tests dragged the schooling bend, checked the 9 m/s turning circle, opened a 72-entry draw, withdrew, rejected a damaged file, loaded final standings from a tested event, showed the closing salute and recovered the previous campaign after deliberate corruption of the active browser record in a disposable test profile. The first ride also started with both the compact horse and recordings unavailable. The browser displayed the three advanced movement counts and started Freestyle in trot with the 96 BPM label.
- The advanced test definitions were expanded after the first gallery pass. Versioned dressage replays preserve the previous choreography. The current judge accumulates signed turning angle on the 20 m circle. A regression reverses at E, returns along the same half, verifies zero net angle, then rides the full circle to advance. Phrasing is measured against a beat clock anchored at A. The score has ten original sections. The browser test checks the pulse and interface. It does not measure perceived audio latency.
- The three downloads were verified by SHA-256. A fresh extraction of the source was tested with npm ci --offline --no-audit --no-fund using the populated local npm cache, Emscripten 4.0.15, npm run sim, npm test and npm run build. The verification compares the resulting WebAssembly and dist files with the web archive, excluding the additional README and documentation.

### Reviewing the end of the event

The review archive includes sample-save/event-final.json from the scripted full event. In a fresh browser profile, use Settings → Saves & guide → Import save, then Competition → Final standings → Closing salute. Confirming import replaces that browser profile’s progress. Use a separate profile or export your own progress first. The sample contains the result and has an empty personal replay archive. The original schooling recordings remain available.

## Open quality work

The horse, articulated rider, clothing and faces are original procedural interpretations. Hind flexion, rein contact, integrated shoulder motion and tail response need further anatomical and motion-reference work. Collision judging includes discrete rail planes and hoof sweeps. Wings, bodies and complex combinations need broader contact coverage. The crowd, landscape, course layout, architecture and lighting remain stylized reconstructions. There is no surveyed shared site or frame-by-frame match to broadcast footage. The roster shares a rig. Advanced dressage execution and rhythmic judging are approximations. Eventing terrain and alternative routes are authored, with simplified footing and arena transitions. Keyboard play has the broadest test coverage.

Hardware performance and memory stability, WebGPU visuals, gamepad feel, full accessibility, detailed pause and failure edge cases, time-synchronized human motion review and sustained play on target browsers remain unverified. Audio is synthetic. Further material work, integrated sound, distance-based mesh transitions and human review are needed before treating this as a finished high-end sports production.
