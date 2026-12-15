# The outer coat on WebGPU · 0.10.119

The Cinematic horse has 8,333 short guard hairs. The WebGPU path previously drew both sides at constant opacity. The material now uses the skin normal on both faces and becomes more transparent when viewed head on. A first pass copied the stronger WebGL grazing response. It increased the number of isolated pixels with a brightness difference above 20 from five to eleven, so I reduced its strength.

[Read the paired measurements](../evidence/circuit/nap.txt). Each row compares the same frame with and without the thin layer. Across eight WebGPU views of the bay and grey the number of pixels changing by more than 10 luma levels fell from 26 to 10. The largest change fell from 43.72 to 35.57 levels. Four large changes remain on the grey. These are small differences in software images. This test cannot establish how much shimmer is visible in motion or whether the coat looks real in daylight.

Run tests/hide.mjs against Vite using BASE, GPU=1 and a separate OUT for each version. Set BASELINE=1 for the earlier version. Compare the folders using tests/hide-diff.py. The images use the same 960 × 540 camera settings and each test compares against its own render with the guard hairs hidden. The WebGL material is unchanged and was checked separately on the bay.
