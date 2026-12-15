# A gallop on packed earth · 0.10.121

[Listen to both gallops](../evidence/circuit/earth-sound.mp3). The original begins immediately. The new mix starts at 6.5 seconds after a short gap. Both use the same straight acceleration and fivefold listening gain. Listen for the separation of the four contacts and the quieter grit after the initial weight. The test includes the horse and rider events, without the ambient track or competition announcer.

The old low thump and the delayed grit merged at gallop. The new earth mix puts more weight into the start, allows a short grain sound to follow and varies that envelope with the selected impact and hoof pair. This uses the existing game sound bank. No extra samples or generation credits were used.

Compare the stereo renders with tests/earth-sound.py. In each checkout set MIX to a separate directory and BASE to its Vite URL, then run tests/gaits.ts and tests/field-audio.ts with tsx, followed by tests/mix.mjs with Node once with --gaits and once with --surfaces. Pass both directories to the Python script.

* All six event lists matched. The other five renders agreed to one 16-bit level.
* In 39 isolated gallop contacts the energy of the second 50 ms relative to the first fell from −11.06 to −17.90 dB.
* Peak rose from −20.45 to −19.58 dBFS. Average RMS fell from −35.00 to −35.22 dBFS. The relative energy from 900 to 3,600 Hz fell by 5.21 dB.

The gap is clearer but there is still a repeating low pulse. The cross-country contacts share the same dry earth timbre even where the horse leaves the track. Test a complete course with the wind and crowd on headphones and small speakers. The emergency synthetic fallback is unchanged.
