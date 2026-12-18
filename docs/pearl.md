# Selene in the turn · 0.10.313

Watch the [WebGL 2](../evidence/circuit/pearl-313/side.mp4) and [WebGPU](../evidence/circuit/pearl-313/gpu.mp4) comparisons. Left is .311 and right is .313. The intervening build only changed audio. Each side uses the same guided Athens Challenge, Trackside camera, Cinematic mesh and floodlit grass. These are 14 samples at ticks 2028 to 2184 in steps of 12, played at half speed. Rendering used Chromium with SwiftShader.

In horse1.mp4 at 5817–5824 seconds, the grey turns away from the coin fence and jumps the yellow rails. The light on the shoulder is broad. It stays fairly even as the neck rises. The rear angle in horse2.mp4 at 29–34 seconds preserves more shade across the haunch. In our old view the silver spots and streaks across the shoulder competed with the moving highlights.

Selene now has a warmer off-white base with less contrast in the individual dapples. The strongest ones still sit over the hip. The dark nose and graphite legs retain their separate colour ramps. A rougher surface, lower reflection at normal incidence and less sheen give the light a wider spread. The two shaders attenuate both the smooth patches over the muscles and the secondary reflection along the hair. The changes use the same groom and light samples as before.

## Checks

* On the Cinematic model, the standard deviation of red pigment in the rear sample fell from 0.0410 to 0.0204 in linear colour. The average changed from 0.475 to 0.477. On Performance the spread went from 0.0413 to 0.0205. Tests check the remaining dapple variation, warmth, neck gradient, muzzle, legs and material response.
* In the original PNGs I measured the area from x 210 to 399 and y 112 to 234 in each 640 × 360 frame. I kept pixels with luma above 125 in both images and a change of more than one level in luma or blue minus red. The mean framewise 95th percentile of luma fell from 213.8 to 193.2 in WebGL 2 and 214.0 to 193.1 in WebGPU. The blue excess over red dropped from about ten levels to two in both. This selection includes some edges and excludes unchanged pixels.
* Type checking and the colours, polish, silk and crosslight tests passed. The narrower highlight on the chest still appears in some poses. Review the colour in hard daylight, check the grain around the eye at full size, and time the shader on physical hardware.
