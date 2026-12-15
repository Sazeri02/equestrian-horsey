# Rider complexion · 0.10.160

![Three riders before and after](../evidence/circuit/complexion.jpg)

Top row shows 0.10.159. Bottom row shows the same three riders in 0.10.160. Crops from 960 × 540 WebGL 2 diagnostic close-ups at rest make the change easy to inspect. The game uses the same materials during a round.

The eyebrow map now covers the front of the face at the same texel density. The upper cheeks and nose bridge have asymmetric pigment, the socket has a cooler half tone, and a narrow dark line sits in the crease between the lips. Each rider gets a stable seed. The UVs are fixed to the undeformed head so a blink, turn or landing cannot move the pattern across the skin.

The larger RGBA map costs an extra 4.67 MiB including mipmaps per full detail head, or 1.17 MiB on the smaller head. It replaces the old map in the same material slot. Check loading time and memory on hardware.

* TypeScript, visor, expression and eye movement tests passed. The hair test still counts dark pixels in the original 18 mm strip. Additional tests cover the cheeks, alpha, back of head and texture coordinates through facial animation.
* The browser expression check measured 2,328 poses across both resolutions with zero recorded reverse seek drift. The jaw test still sees a peak join error of 2.09 mm at full detail and 5.36 mm on the smaller head.
* Reviewed three faces, including profile and riding poses for the first rider, on software WebGL 2. Also checked the Cinematic camera at rest and in motion on software WebGPU.

The competition footage at 1:23:06.5 to 1:23:10.5 shows the rider in silhouette passing the scoreboard. That angle cannot resolve skin. The diagnostic views still show a stiff mouth, smooth side planes, similar cheekbones between riders and a sharp shadow edge beneath the jaw. Evaluate under changing light in gameplay and on a physical GPU. All visual groups remain open.
