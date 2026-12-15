# Rider close-ups and hoof balance · 0.10.18

[Compare the stock at rest and over a fence](../evidence/circuit/rider-front.jpg) · [Compare the other jackets and Performance view](../evidence/circuit/rider-compact.jpg) · [Listen to the four gaits](../evidence/circuit/hoof-balance.mp3) · [View the levels](../evidence/circuit/hoof-levels.json)

## The rider

The left column shows 0.10.17. The right column shows 0.10.18. Look for the edges of the white stock, which used to disappear into the jacket. Curved panels now carry the pleats, knot and pin. The lapel facings match the colour of the jacket. All of these pieces bend with the upper chest. Cross-country keeps its protective vest and omits the formal lapels.

A subtler hollow below the cheekbone and greater definition around the nose and mouth change the face in profile. Light reaches a little farther under the lids. WebGL adds variations in skin tone and highlights, anchored to the moving head. The skin still looks too smooth, the knot has a hard edge, and the shoulder caps remain conspicuously round. The next comparison should include the underside of the stock during a deep fold, and the helmet and reins in low light. Check the skin separately on WebGPU, which uses the underlying mesh and colours.

The six captures use the same WebGL replay positions at 960 × 540. The three full-detail views of the first rider each added three draw calls and 1,656 rendered triangles in this test. The Performance fold added three calls and 752 triangles. This cost still needs measurement on target hardware. The stock test verifies finite coordinates, triangle area and repeatable poses across three colours, two detail settings and two outfits. A separate expression test checks moving facial geometry.

## Hoof sound

The comparison is a 32-second sequence. Listen at a comfortable level. The earlier build plays first in each pair. The four-second excerpts use the same gain of five before MP3 encoding, with short fades at the cuts. Room reflections, ambience and the master compressor are left out so the hoof impacts are easier to hear.

| Gait | Surface | Earlier clip | New clip | Peak change | RMS change | Change at 300–700 Hz |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Walk | Grass | 0 s | 4 s | −2.11 dB | −0.77 dB | −2.80 dB |
| Trot | Sand | 8 s | 12 s | −1.90 dB | −0.42 dB | −2.34 dB |
| Canter | Grass | 16 s | 20 s | −2.12 dB | −0.06 dB | −2.19 dB |
| Gallop | Earth | 24 s | 28 s | −2.00 dB | −0.05 dB | −1.53 dB |

The measurements use six seconds of unamplified 24 kHz stereo audio for each run. Event data matched byte for byte, including foot, sample, pitch, gain, timing and pan. The recorded shoe contact is rounded and the sole rolls into a lower second load 11–20 ms later. The midrange where the simulated and recorded impacts overlap is quieter. Loose material is easier to hear between footfalls. The game uses the [existing field recordings](field-audio.md). No new recordings or generation credits were needed.

This is still a constructed mix. Check longer rides for repetition, especially on sand and during paired footfalls, and compare with headphones and speakers. The isolated clips cannot establish how audible a hoof is beside a loud crowd. The procedural fallback has its own sound.

## Repeat the checks

With Vite on port 5330, use separate output locations for the earlier and current revisions. The wider view switch in tests/face-views.mjs is needed on both runs.

```sh
export BASE=http://localhost:5330/
export MIX=../new-gaits
npx --no-install tsx tests/gaits.ts
node tests/mix.mjs --gaits
python3 tests/hoof-report.py ../old-gaits ../new-gaits
STOCK=1 OUT=../stock-views FEW=front,halt,fold,compact,second,third node tests/face-views.mjs
npx --no-install tsx tests/stock.ts
npx --no-install tsx tests/expression.ts
```

The level comparison uses NumPy. Serve dist on port 53918 and run tests/field-offline.mjs with BASE pointing at the packaged game to check both sample loading paths.
