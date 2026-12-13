# Canter support on stadium approaches

Run these from the project root after installing dependencies.

    npx --no-install tsx tests/studies/stadium.ts
    npx --no-install tsx tests/studies/stadium.ts --extra
    npx --no-install tsx tests/studies/pace.ts

The first two tests cover 513 attempts and 3,736 jumps. Both compare revision 13 and revision 14 on identical inputs. The third changes the distance over which the rider varies the pace. It requires the same hind foot to remain in contact across the launch boundary. It also measures drift, vertical separation, swing and repeat contacts.

See [the complete measurements](../../docs/stance.md). The original 0.9.29 trial is preserved at commit b1043be. The shipped revision adjusts the hind swing without changing the cadence planner.

## Championship gallop investigation after 0.9.30

The 19,000 schooling jumps in the canter study do not exercise the full championship speed range. On the faster horse, full extension takes the horse through the 7.7 m/s gait boundary. Revision 14 then stops gathering the hind feet for the jump. On Final A, tick 4419 at fence 9, the lower hind foot was 226 mm above the surface at takeoff.

Run the control from the root of 0.9.30. For the experimental comparison put Emscripten and patch on PATH. The second command builds a temporary WebAssembly file. The playable game remains on revision 14.

    npx --no-install tsx tests/studies/gallop.ts
    bash tests/studies/gallop.sh

All six courses use Guided steering. The baseline supplies identical input to the two simulations. An unsupported launch has neither hind foot grounded on the takeoff tick. A further check tracks the same foot across the last two ticks.

| Pace input | Completed rides | Jumps | Gallop jumps | Unsupported in 0.9.30 | Unsupported in trial |
|---|---:|---:|---:|---:|---:|
| Three horses, five fixed settings from −1 to +1 | 78/90 | 1,022 | 74 | 22 | 0 |
| Fast horse, 31 settings from +0.85 to +1 | 186/186 | 2,294 | 1,702 | 489 | 0 |
| Fast horse, +0.7 rising to +1 at 5 through 18 m | 84/84 | 1,036 | 1,036 | 372 | 59 |

The first two sets overlap at full extension. Both preserved all competition events exactly. The trial kept the same hind foot in contact across each launch in these sets. It uses gallop timing for the last swing and carries the supporting forefoot through the change of gait. The shortest interval between strikes by the same foot ending in gallop rose from 16 to 40 ticks at steady settings.

The acceleration set still has 59 unsupported takeoffs. It changed 191 rail contact depth readings by up to 0.555 mm. One contact and the following penalty each occurred one tick later. The final penalties, clocks, effort counts and completion states agreed throughout. Vertical hind swing reached 60 mm per tick relative to the body in the trial, up from 53 mm in this set. These results describe a simulation experiment. The trial has no visual sign-off and is excluded from the release.

## Shipped gallop in 0.9.31

Run these commands with the 0.9.31 source and its packaged WASM.

    npx --no-install tsx tests/studies/extension.ts
    npx --no-install tsx tests/studies/gallop.ts
    npx --no-install tsx tests/studies/gallop.ts --grid

The first checks Orion’s replay. The second now compares revision 14 with the released revision 15. The third adds four initial pace inputs and 39 acceleration distances per course. Each check requires one hind foot to span both ticks at takeoff. The shell command above still reproduces the discarded trial in isolation. See [Into gallop](../../docs/extension.md) for the measurements.
