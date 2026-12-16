# Grass update cost

Each patch now stores the sine and cosine of a tuft’s bearing, its length and three channels of lit pigment. The eight numbers replace eight older inputs. The renderer only updates motion, pressure, distance and the visible part of each instance matrix. Each active matrix is checked for its fixed axis entries, positive height, matching horizontal scales and valid colour channels.

## Measurements

Three local Node runs used a straight walk at 1.8 m/s and an update every two simulation ticks. Each run discarded 36 warmup updates then timed 99 updates. The figures below are the middle of three run medians in milliseconds for preparing grass. Buffer expansion on the software fallback, GPU upload, drawing, the rest of the scene and frame presentation are excluded.

| Grass | Last visible count | 0.10.213 | 0.10.214 |
|---|---:|---:|---:|
| Compact | 3,894 | 0.688 | 0.157 |
| Dense | 13,875 | 2.695 | 0.572 |

The check against the preceding implementation covered 240,021 tufts across 15 poses at each density. Maximum displacement in the expanded buffers was under 0.0000005 metres. Peak absolute colour-channel error was below 0.00000006. TypeScript and the turf regression passed.

[The preceding hind contact](yield.md) was rendered again at ticks 761, 763, 765 and 767. The change preserves the subtle effect and the two scenery densities. In actual keyboard play on 0.10.213 the first fence cleared in 6.50 game seconds on both paths. The cloud software renderer submitted only 1.84 WebGL 2 and 0.97 WebGPU draws per second during the test. Whole-frame performance remains a major open question.
