# Footfalls and breathing · 0.10.12

[Compare four gaits](../evidence/circuit/field-audio.mp3) · [Compare grass and sand](../evidence/circuit/footing.mp3) · [Watch the Athens and Monaco jumps](../evidence/circuit/recorded.mp4)

The first recording pairs the same ride in 0.10.11 and 0.10.12. Each pair starts with the old mix. The second follows the same horse through walk, trot and canter, first on grass and then on sand at 11.55 seconds. Both edits use the game’s Web Audio buffers with a fixed listening gain. The old comparison includes the original contact and tack tracks. Its old frame-based breath effect was outside that mix. The new breath plays on the simulation clock and is included. The video uses the matched 0.10.11 Masters replay frames with the new audio rendered from the two runs. The examples omit crowd, room reflections, background and master compression so the footfalls are easier to hear.

| Gait and surface | Earlier clip starts | New clip starts |
| --- | ---: | ---: |
| Walk on grass | 0 s | 4 s |
| Trot on sand | 8 s | 12 s |
| Canter on grass | 16 s | 20 s |
| Gallop on earth | 24 s | 28 s |

For a live comparison, select **Grand Prix → Athens → Masters**. Ride on grass and repeat on sand. In **Settings → Audio**, adjust **Footfalls and obstacles** separately from **Breathing and tack**. Use the same volume for both rides.

## Listening and changes

The previous walk repeated a low thump. Even at canter it was difficult to distinguish the ground being disturbed from the impact itself. I listened again to the approach and landing in horse1.mp4 around 1:28:00–1:28:06 and the chase sequence in horse2.mp4 around 0:10–0:18. The competition audio has short rhythmic puffs and uneven foot impacts combined with wind, commentary and the crowd. The chase clip makes the hoof rhythm especially clear. These excerpts informed the mix. Neither film supplies any distributed sound.

The new contact starts with one of 16 isolated hoof impacts. Short, independently delayed rustles on turf or grains on loose footing blend with the existing low-frequency ground response. A lighter walk and trot use a different balance from a driving canter or gallop. The clock, leg, lead and load determine timing, intensity and pitch. The same foot has a separate scuff when it leaves the ground. The eight breath sounds follow the downward phase of the moving rib cage. The harder blows occur only at speed. A falling pole now sounds on sand with a softer, lower rebound. All sources stop on pause. Seeking clears the previous support and breath history.

## Sources and rights

Each Freesound page below lists [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The distributed bank contains edited excerpts. The short grass and sand textures are sound design assembled from rustle and dirt recordings. They do not represent a matched microphone session on these two competition surfaces. Menu music and ambience still use the [four earlier Suno selections](sound.md).

| Recording | Source MP3 for the edit | Use |
| --- | --- | --- |
| [One horse fast in on dirt, craigsmith](https://freesound.org/people/craigsmith/sounds/675425/) | [675425.mp3](https://cdn.freesound.org/previews/675/675425_2524442-hq.mp3) | 16 separate contacts from the approach |
| [HorseGallop1, gbnelso](https://freesound.org/people/gbnelso/sounds/684446/) | [684446.mp3](https://cdn.freesound.org/previews/684/684446_12716775-hq.mp3) | Eight dry surface sounds |
| [Horse snort breathe eat recording, Garuda1982](https://freesound.org/people/Garuda1982/sounds/531429/) | [531429.mp3](https://cdn.freesound.org/previews/531/531429_2061858-hq.mp3) | Eight rustles and four softer puffs |
| [Horse breathing, mrrap4food](https://freesound.org/people/mrrap4food/sounds/619069/) | [619069.mp3](https://cdn.freesound.org/previews/619/619069_781461-hq.mp3) | Four stronger blows |

Normal builds use the checked-in mono WAV. To recreate it, place the four linked MP3s under their numeric filenames in one folder. Run `python3 tools/field_audio.py /path/to/folder` with FFmpeg, NumPy and SciPy available. The script verifies the input SHA-256 digests before filtering, trimming, fading and joining the cues. The packed file is 514,604 bytes at 24 kHz. If unavailable the player retains procedural sounds. Loading the bank only fills the cache and never retriggers a missed hoofbeat.

## Checks and limits

- The five replay fixtures retained 5,740 contacts, including 16 in water. The four straight gait trials kept all contact ticks and limbs. The loudest isolated six-second gait mix peaked at 0.146 of full scale. There were no clipped samples in the listening edits.
- The same 1,500 ticks on each surface gave 68 hoof contacts, all 16 impact variations and 12 breaths. Each 11-second listening excerpt covers 60 contacts. The pole trial hit the ground on tick 1321 on both surfaces. The level on sand was 74% of that on grass.
- Chromium verified the installed game files, reloaded offline and played the recorded bank. A separate session blocked the WAV and played the fallback. Pause and a seek into a landing stayed silent. The live test measured at most 96 ms of scheduled audio lead.
- More work remains on natural variation across a full round, muted scuffs on sand, matching the microphone perspective to the camera and comparing lung sounds across the six horses. Check the mix on phone speakers and headphones. These tests cannot establish whether players still hear a plastic impact.

Run `npm run build` and `npm test`. For isolated playback use Vite on port 5330 and serve dist separately on 53918.

```sh
export BASE=http://127.0.0.1:5330/
MIX=../surfaces npx --no-install tsx tests/field-audio.ts
MIX=../surfaces node tests/mix.mjs --surfaces
MIX=../gaits npx --no-install tsx tests/gaits.ts
MIX=../gaits node tests/mix.mjs --gaits
PCM=../masters.f32 npx --no-install tsx tests/masters-mix.ts
export BASE=http://127.0.0.1:53918/?graphics=gl
node tests/mix-live.mjs
node tests/field-offline.mjs
```
