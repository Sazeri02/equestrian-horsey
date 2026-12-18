// A struck rail flexes along its length. A broad landing on turf
// suppresses the upper modes much sooner than a shoe catching an edge.
// The small retaining cup rattles briefly against its pin.
export function timber(kind:'wood'|'pole'|'cup',variant:number,rate:number){
 const cup=kind==='cup',ground=kind==='pole'
 const out=new Float32Array(Math.ceil(rate*(cup?.089:ground?.31:.205)))
 let seed=Math.imul(variant+3,cup?48611:ground?1103515245:75167)>>>0
 const noise=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2147483648-1}
 const shift=1+.073*noise()
 // Modal frequencies in Hz, relative amplitudes and decay times
 // in milliseconds. Vary the contact point between strikes.
 const modes=cup?[[1060,.56,6],[1870,.55,5],[3180,.37,3]]:
  ground?[[82,.44,34],[154,.55,32],[285,.69,26],[501,.26,15],[719,.17,11]]:
  [[146,.52,39],[282,.69,30],[463,.59,22],[724,.38,16],[1117,.19,11]]
 const after=cup?.011+.003*noise():ground?.017+.008*noise():.005+.0015*noise()
 for(const [hz,weight,ms] of modes){
  const amp=weight*(1+.28*noise())
  const phase=2*Math.PI*hz*shift*(1+.026*noise())/rate
  const decay=Math.exp(-1000/(ms*rate))
  let gain=amp
  for(let i=0;i<out.length;i++){
   out[i]+=Math.sin(i*phase)*gain
   gain*=decay
  }
 }
 let band=0,bass=0,peak=1e-6
 const edge=cup?.57:ground?.16:.31
 for(let i=0;i<out.length;i++){
  const t=i/rate,late=t-after
  band+=edge*(noise()-band)
  bass+=edge*.24*(band-bass)
  const attack=1.2*Math.exp(-t*(cup?241:ground?72:135))
  const bed=(band-bass)*(attack+(ground?.48:.14)*Math.exp(-t*30))
  const second=late>0?Math.exp(-late*(cup?230:ground?94:160))*Math.min(1,late*1000):0
  const knock=second*((cup?.58:.18)*Math.sin(2*Math.PI*shift*(cup?1490:ground?114:487)*late)+.88*band)
  const envelope=Math.min(1,t*(cup?2600:ground?330:1230),(out.length-1-i)/140)
  out[i]=(out[i]+bed+knock)*envelope
  peak=Math.max(peak,Math.abs(out[i]))
 }
 // Leave space for the simultaneous wooden strike and the landing hoof.
 const gain=(cup?.32:ground?.73:.91)/peak
 for(let i=0;i<out.length;i++)out[i]*=gain
 return out
}
