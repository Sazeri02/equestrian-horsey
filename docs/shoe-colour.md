# The sound of weight on the ground

[Listen to four matched pairs](../evidence/circuit/shoe-colour.mp3). The first clip in each pair uses 0.10.131. Each revision uses the same listening gain. The walk and canter are on grass, trot is on sand and the gallop goes from pasture to packed ground.

| Gait | Previous | New | Gain | Previous 70–160 Hz share | Revised share |
| --- | ---: | ---: | ---: | ---: | ---: |
| Walk | 0 s | 4 s | 14× | 68.64% | 62.55% |
| Trot | 8 s | 12 s | 8× | 74.72% | 58.30% |
| Canter | 16 s | 20 s | 6× | 65.02% | 59.23% |
| Gallop | 24 s | 28 s | 5× | 55.84% | 51.24% |

The walk had a strong low pulse. It was masking the rustle under the shoe. The new mix spreads the soil resonance over a wider band, varies its pitch more between fore and hind and brings the initial scrape through as the shoe bears weight. A stronger trial made the gallop click again. This version backs off the scrape on earth and uses a shorter decay there. Some low pulse remains, particularly at walk. In the close camera cut in horse1.mp4 around 1:22:10 the footsteps sit low under the crowd and commentary. Test the competition mix on headphones and a small speaker before final acceptance.

These clips contain game sounds rendered offline with no ambient bus. Sources are unchanged from [the field bank](field-audio.md). No new purchases or clips from either video. Run tests/gaits.ts and tests/field-audio.ts with MIX set to separate folders on the two builds. Render tests/mix.mjs with --gaits and --surfaces for each. Pass both folders to tests/shoe-colour.py. All six event lists were identical and RMS stayed within 0.48 dB across the untrimmed renders. The table uses full render energy. The listening edit uses seconds 2–5.4 with short fades.

The packaged 0.10.131 game also cleared the first guided fence on WebGPU and WebGL via SwiftShader. The installed offline replay passed mobile Footwork, reverse seek, playback and contact checks.
