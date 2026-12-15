# Light returning from the ring

The outdoor daylight probes both captured grass. Switching to sand kept this green return in the reflections and light under the rider. The two sand alternatives now retain the original stands, sky and light direction. Near the ground the source luminance varies the colour of a warmer diffuse return. The hemisphere fill varies with the sand mixture and moisture at each outdoor venue. Grass gets a muted cool fill by day and a warmer green in low sun. The indoor and floodlit rigs are unchanged.

Compare [Athens on WebGPU](../evidence/circuit/reflection.jpg) and [Rome in motion on WebGL 2](../evidence/circuit/reflection.mp4). The previous light is on the left in both comparisons. The Rome replay uses the side camera sampled at ten frames per second, ticks 691–979. The two captures meet at ticks 859 and 871. The effect is clearest in shade, along the lower barrel and the white breeches. The side view is useful for comparison with the changing highlights over the quarter and neck in horse1.mp4 around 4979.6–4981.45 seconds. The film shows a grass ring. It does not establish the colour of the sand.

The geometry counts, horse positions and support masks in the capture logs match for each view. The ground-light test checks the upper half against the source and measures 196,608 lower samples per plate. It checks the colour order on grass and seven different daylight sand fills. Type checking and the Athens night, hall and terrain lighting tests passed.

The images use software rendering. The two extra 1024 × 512 half-float plates are cached on demand. The lower hemisphere is an approximation shared across each group of daylight venues. The bounce does not yet follow a local patch of shade and the added texture cost needs a hardware test.
