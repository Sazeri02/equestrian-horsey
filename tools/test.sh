#!/bin/bash
set -eu
outdir="$(mktemp -d)"
g++ -std=c++17 -ffp-contract=off -O2 tests/native.cpp -o "$outdir/native"
"$outdir/native"
npx --no-install tsc
npx --no-install tsx tests/accept.ts
npx --no-install tsx tests/contact.ts
npx --no-install tsx tests/bridle.ts
npx --no-install tsx tests/lips.ts
npx --no-install tsx tests/rein.ts
npx --no-install tsx tests/keeper.ts
npx --no-install tsx tests/walk-length.ts
npx --no-install tsx tests/salute.ts
npx --no-install tsx tests/glove.ts
npx --no-install tsx tests/vent.ts
npx --no-install tsx tests/breeches.ts
npx --no-install tsx tests/line.ts
npx --no-install tsx tests/studies/stadium.ts
npx --no-install tsx tests/studies/stadium.ts --extra
npx --no-install tsx tests/studies/gallop.ts
npx --no-install tsx tests/studies/extension.ts
npx --no-install tsx tests/variants.ts
npx --no-install tsx tests/field.ts
npx --no-install tsx tests/field-strides.ts
npx --no-install tsx tests/expert.ts
npx --no-install tsx tests/expert.ts --fold
npx --no-install tsx tests/expert.ts --gather
npx --no-install tsx tests/gather-late.ts
npx --no-install tsx tests/gather-trace.ts
npx --no-install tsx tests/expert.ts --stride
npx --no-install tsx tests/push-timing.ts
npx --no-install tsx tests/push-timing.ts --extra
npx --no-install tsx tests/push-off.ts
npx --no-install tsx tests/orion.ts
npx --no-install tsx tests/fold-events.ts
npx --no-install tsx tests/banks.ts
npx --no-install tsx tests/groves.ts
npx --no-install tsx tests/ford.ts
npx --no-install tsx tests/tree-light.ts
npx --no-install tsx tests/verge.ts
npx --no-install tsx tests/woodwork.ts
npx --no-install tsx tests/bank-clearance.ts
npx --no-install tsx tests/return.ts
npx --no-install tsx tests/checks.ts
npx --no-install tsx tests/present.ts
npx --no-install tsx tests/budget.ts
npx --no-install tsx tests/batches.ts
npx --no-install tsx tests/surface-view.ts
npx --no-install tsx tests/ridge-view.ts
npx --no-install tsx tests/blocks.ts
npx --no-install tsx tests/perimeter.ts
npx --no-install tsx tests/collecting-ring.ts
npx --no-install tsx tests/cabinet.ts
npx --no-install tsx tests/reservations.ts
npx --no-install tsx tests/audience.ts
npx --no-install tsx tests/tier-range.ts
npx --no-install tsx tests/spectator.ts
npx --no-install tsx tests/press.ts
npx --no-install tsx tests/sun.ts
npx --no-install tsx tests/fence-light.ts
npx --no-install tsx tests/floodlights.ts
npx --no-install tsx tests/crosslight.ts
npx --no-install tsx tests/wings.ts
npx --no-install tsx tests/myrtle.ts
npx --no-install tsx tests/daylight.ts
npx --no-install tsx tests/gallery-shade.ts
npx --no-install tsx tests/planting.ts
npx --no-install tsx tests/bed-detail.ts
npx --no-install tsx tests/open-water.ts
npx --no-install tsx tests/stock.ts
npx --no-install tsx tests/pursuit.ts
npx --no-install tsx tests/portrait-lens.ts
npx --no-install tsx tests/water-lens.ts
npx --no-install tsx tests/relay-distance.ts
npx --no-install tsx tests/trackside.ts
npx --no-install tsx tests/back.ts
npx --no-install tsx tests/opening.ts
npx --no-install tsx tests/receive.ts
npx --no-install tsx tests/sight.ts
npx --no-install tsx tests/saddle-view.ts
npx --no-install tsx tests/attention.ts
npx --no-install tsx tests/inclination.ts
npx --no-install tsx tests/orbit.ts
npx --no-install tsx tests/forehead.ts
npx --no-install tsx tests/clavicle.ts
npx --no-install tsx tests/visor.ts
npx --no-install tsx tests/auricle.ts
npx --no-install tsx tests/expression.ts
npx --no-install tsx tests/eyeline.ts
npx --no-install tsx tests/steward.ts
npx --no-install tsx tests/settle.ts
npx --no-install tsx tests/plant.ts
npx --no-install tsx tests/hind-support.ts
npx --no-install tsx tests/sand.ts
npx --no-install tsx tests/entries.ts
npx --no-install tsx tests/turf.ts
npx --no-install tsx tests/litter.ts
npx --no-install tsx tests/clippings.ts
npx --no-install tsx tests/horn.ts
npx --no-install tsx tests/mowing.ts
npx --no-install tsx tests/sward.ts
npx --no-install tsx tests/summer.ts
npx --no-install tsx tests/track-wear.ts
npx --no-install tsx tests/divots.ts
npx --no-install tsx tests/impacts.ts
npx --no-install tsx tests/field-audio.ts
npx --no-install tsx tests/verge-audio.ts
npx --no-install tsx tests/bell.ts
npx --no-install tsx tests/championships.ts
npx --no-install tsx tests/roundtrip.ts
npx --no-install tsx tests/follow-through.ts
npx --no-install tsx tests/backrail.ts

node tools/locality.mjs
node tools/audit.mjs
node tools/validate.mjs
npx --no-install tsx tests/mane.ts
npx --no-install tsx tests/silk.ts
npx --no-install tsx tests/lock-shading.ts
npx --no-install tsx tests/forelock.ts
npx --no-install tsx tests/conformation.ts
npx --no-install tsx tests/guard.ts
npx --no-install tsx tests/thigh.ts
npx --no-install tsx tests/hamstring.ts
npx --no-install tsx tests/tail-rebound.ts
npx --no-install tsx tests/pose.ts
npx --no-install tsx tests/combination-pose.ts
npx --no-install tsx tests/tail-challenge.ts
npx --no-install tsx tests/athens-planting.ts
npx --no-install tsx tests/athens-soil.ts
npx --no-install tsx tests/terrace-groups.ts
npx --no-install tsx tests/ribcage.ts
npx --no-install tsx tests/girth.ts
npx --no-install tsx tests/tread.ts
npx --no-install tsx tests/tendons.ts
npx --no-install tsx tests/hock-profile.ts
npx --no-install tsx tests/withers.ts
npx --no-install tsx tests/flank.ts
npx --no-install tsx tests/pelvis.ts
npx --no-install tsx tests/scapula.ts
npx --no-install tsx tests/cervical.ts
npx --no-install tsx tests/habit.ts
npx --no-install tsx tests/sleeve.ts
npx --no-install tsx tests/seat-panel.ts
npx --no-install tsx tests/hock.ts
npx --no-install tsx tests/cover.ts
npx --no-install tsx tests/colours.ts
npx --no-install tsx tests/polish.ts
npx --no-install tsx tests/shelter-coat.ts
npx --no-install tsx tests/compact-shape.ts
npx --no-install tsx tests/carriage.ts
npx --no-install tsx tests/tour.ts
npx --no-install tsx tests/masters.ts
npx --no-install tsx tests/masters-aids.ts
npx --no-install tsx tests/challenge.ts
npx --no-install tsx tests/rig-surface.ts > "$outdir/skin.json"
npx --no-install tsx tests/weather.ts
npx --no-install tsx tests/attica-ridge.ts
npx --no-install tsx tests/park.ts
npx --no-install tsx tests/bank.ts
npx --no-install tsx tests/hall-light.ts
npx --no-install tsx tests/athens-light.ts
npx --no-install tsx tests/ground-light.ts
npx --no-install tsx tests/sky-probe.ts
npx --no-install tsx tests/harrow.ts
npx --no-install tsx tests/spray.ts
