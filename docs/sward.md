# Reading the turf through a turn

[Compare the side camera at fence nine](../evidence/circuit/sward.mp4) and [look at the grass at contact](../evidence/circuit/sward.jpg). The upper replay uses 0.10.57, the lower 0.10.58. Each spans one second in the Attica Marathon at 20 samples per second. The separate close-up uses the schooling round at tick 731.

The warm green approach in the short recording from 11.5 to 14.6 seconds and the overhead turn in the competition from 53m55s to 53m57s show different scales of wear. Hooves lift the top layer in small patches, but repeated passes also thin the grass well before and after a fence. The first experiment left too much exposed brown ground and paired circles at each fence. The current version scatters several overlapping patches along the approach and landing, accounting for the width of a spread.

The ground texture and the nearby 3D blades now use one quarter-metre grid of estimated traffic and moisture. It follows the course with lateral drift. The exercise rail, climate and grass colour vary by venue. Foot pressure and torn sod still respond to the recorded contacts. The grid is a model of earlier riders, independent of the current attempt. It does not predict whether a rider will clear a fence. The sand branch has no grass grid.

Run the following with a development server on port 5173.

    npx --no-install tsx tests/sward.ts
    BASE=http://localhost:5173/ VERSION=158 node tests/turf-view.mjs
    BASE=http://localhost:5173/ KEYPLAY=1 PORTRAIT=1 COMPACT=1 node tests/contact-views.mjs

I checked 110 combinations of venue and course. Estimated wear on the riding line averaged 0.23 to 0.26 more than across the open field by venue. The free camera used to skip the software renderer’s geometry upload. The test now calls the same upload function as play and checks the submitted blade count. The rendered print at tick 748 matched after rewind and differed from both clean and settled ground. The last sample retained 278 contacts.

The replay uses compact scenery and the Cinematic horse on software WebGL 2. At full detail the additional inner band holds 634 clumps per square metre before distance fading. In the free camera at the first print the change from the initial three-band prototype to four bands raised the visible count from 11,221 to 12,296. That adds 15,050 triangles in this view. Check the cost on hardware. The blades still read as triangles at shoe height, with visible thinning in the distance. The horse’s hoof wall remains very smooth.
