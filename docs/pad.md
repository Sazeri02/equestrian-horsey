# Listening for the weight of the foot

[Hear four pairs from the game’s offline audio renderer](../evidence/circuit/pad.mp3)

| Gait and surface | 0.10.169 | 0.10.170 | RMS change | Contacts checked |
| --- | ---: | ---: | ---: | ---: |
| Walk on turf | 0 s | 4 s | −0.14 dB | 27 |
| Trot on sand | 8 s | 12 s | −0.35 dB | 38 |
| Canter on turf | 16 s | 20 s | −0.53 dB | 44 |
| Gallop on the country course | 24 s | 28 s | −0.46 dB | 46 |

The long film around 83 min 24 s has a cluster of muted contacts under the commentary followed by a softer wash as the horse goes over the fence. The microphone is far from the horse. Listen for the duration of the low impact and the quieter sound trailing the shoe. The dry close mix in the game still has a more regular pulse.

The game now shapes the low part of the recorded impact over the first few milliseconds of compression. Another envelope brings out loose surface material during the roll of the foot. Its peak varies between 27 and 57 ms by take. It uses the same recording bank with no new downloads. A fourth mix was chosen after listening to the sand and grass separately. Earlier versions made the scrape louder than the contact.

The comparison uses six-second stereo Web Audio renders from both builds with identical input events, including the hoof, limb, material, take and level. Each excerpt uses the middle four seconds with matching gain within its pair. The counts cover the full simulation fixtures. Both versions include breathing and tack but omit crowd, room and music. Reproduce with `tests/gaits.ts` and `tests/mix.mjs --gaits` using a separate MIX directory per build, then run `python3 tests/contact-mix.py OLD NEW`. The landing sound and field bank checks run separately.

Review the blend through the room effects on headphones and speakers, particularly on hard indoor footing. Test the initial procedural fallback before the sample bank loads. The sound design still needs comparison with a close microphone on a real horse.
