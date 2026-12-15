# Carrying speed into the turn

[Watch the right turn from Follow](../evidence/circuit/banking.mp4). The school replay starts just behind the white fence at tick 1670. The rider looks into the turn as the horse rolls under the seat. In horse1.mp4 around 1:22:21 the bend begins with pronounced inward lean before the horse straightens for the line. The rear view in horse2.mp4 around 0:36–0:39 gives a useful comparison for returning to the centre line. The angles here are an artistic approximation.

The barrel now takes a greater share of the lateral load at canter. The adjustment blends in between 3.5 and 5.92 m/s and tapers during flight. Collection reduces it. Steering, terrain crossfall, the path and the hoof anchors use the same inputs as before. The rider remains more upright than the saddle.

## Results

The balance survey applied 0.73 steering in both directions. Each measurement covers 1,500 steady ticks at 6 m/s. These are averages in degrees, measured on the rendered rig.

| Case | Earlier horse | Revised horse | Revised torso |
| --- | ---: | ---: | ---: |
| Flat right | 7.919 | 10.134 | 4.860 |
| Flat left | 7.920 | 10.135 | 4.861 |
| Field right | 7.830 | 10.045 | 4.843 |
| Field left | 7.792 | 10.007 | 4.854 |

No outward roll in the steady samples. Maximum bearing surface movement remained 10.394 mm, including the heel and toe rolling under load. Height error remained below 0.01 mm. The revised peak seat step rose to 17.018 mm. Check saddle compression and limb clearance in sharp reversals.

Run tests/balance.mjs --quick and tests/rig.mjs against Vite. tests/inclination.ts sweeps 3,872 combinations of speed, turn rate and flight fraction. The video uses tests/turn-ride.mjs with TICKS set to 1670 through 1785 in steps of five. The WebGL Performance frames are encoded at 24 fps. This does not measure live frame rate.

All six recorded rig windows passed, including the full and compact school rides, a contact, dressage, cross-country and stadium competition.
