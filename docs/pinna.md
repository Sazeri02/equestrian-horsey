# Short hair in the mounted view

At 1:35:40–44 in horse1.mp4, the dark ears stay distinct against the bright jump even as the poll drops. Horse2.mp4 at 0:52–55 follows the horse over two fences. Neither recording resolves individual ear hairs. The close saddle treatment extrapolates from that silhouette.

[Compare the night ride](../evidence/circuit/ears-287/ears.mp4). The left crop shows 0.10.286 and the right crop shows this build, from WebGL 2 Performance over 12 Schooling replay poses at ticks 585–717, 12 ticks apart. The [daylight WebGPU comparison](../evidence/circuit/ears-287/day.jpg) shows the earlier build above the new one in Balanced detail with compact scenery. Both use Thalia.

Each side gets a separate map shared by all six mounts. Fine strokes group into tufts across the back of the ear, with paler tips near the curled edges. The central fold stays dark while the two ridges pick up the mount’s tip colour. This adds one shared 384 × 512 texture, about 1 MiB with mipmaps. The silhouette, cup fringe, cartilage morph and number of texture reads are unchanged.

The browser ear test now averages blocks of adjacent pixels and checks that each side has a distinct pattern reused across mounts. It exercised 200,400 vertex samples and 209,664 triangle orientations with zero root drift and 10.04 mm maximum displacement. WebGL 2 draws ranged from 166 to 192, identical at each matched pose. The replay comparisons do not measure hardware frame time. Check for sparkle on native resolution displays as the ears turn towards low sun.
