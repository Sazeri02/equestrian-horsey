# An aqueduct for Athens

Watch [the approach](../evidence/circuit/aqueduct.jpg) from behind or [the whole jump](../evidence/circuit/aqueduct.mp4) from the side. Select Athens and ride to number eight on Attica Cup, Olive Crown or Attica Marathon. Watch the white and red flags. The openings beneath the arches are too small to ride through.

## From the competition film to a working vertical

In horse1.mp4 at 54:00–54:09 the horse turns past a low arch and the camera picks up the jump almost head on. The dark spandrels and the lighter blocks around the openings make the fence readable against the audience. On landing, the arches remain open to the rail behind them. The short film horse2.mp4 at 21.5–23.5 seconds shows how much of the next fence the rider can obscure on a curved approach.

The game version has two clear openings, a narrow continuous central pier, two smaller side arches, pale wedge stones, recessed joints and a green-grey facing. The cap breaks into 17 visible blocks but falls as one rail. The stone backing sits toward takeoff so the cap can drop behind it. A small opening between two sections of the first prototype was closed after a ray passed through the centre pier. The underlying course and scoring are unchanged. Heights increase from 1.29 to 1.36 to 1.42 metres across the three courses.

## Checks and limits

Run npm test and use tests/aqueduct-ride.mjs against the development server with BASE set to the site root including its trailing slash and OUT to an empty directory. The wing checks cover both detail levels, rays through both openings and through the centre from both faces, and the clearance of the falling top. The render check uses a clear recorded ride on grass in Attica Marathon, with takeoff at tick 8627. It samples 9 chasing views, 33 profiles and 3 portraits. The movie uses those 33 profile frames, five simulation ticks apart, encoded at 16 fps for two-thirds speed. It is a frame-stepped software WebGL2 capture at 800 × 450 with the Cinematic horse and compact scenery. It cannot establish live frame rate.

The arch reads most clearly from the approach. It still needs more stone relief and richer contact shade at ground level. The background glass, seating and canopy look flat in profile. The tail lifts high and looks pinched at the dock on landing. Check a dropped rail under floodlights, the sand option and both rendering paths on hardware.
