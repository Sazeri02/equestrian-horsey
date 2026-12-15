// Dry footing is a short compression followed by the sole rolling onto
// loose material. The two impulses share one contact and never retrigger
// the clock. Filters below are driven by different noise on every take.
export type Footing='grass'|'earth'|'sand'|'scuff'
export function footfall(kind:Footing,take:number,rate:number){
 const earth=kind==='earth',sand=kind==='sand',lift=kind==='scuff'
 let seed=Math.imul(take+317,1597334677)^(earth?53:sand?67:lift?73:83)
 const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296}
 const vary=(a:number,b:number)=>a+(b-a)*random()
 const {exp,PI,sin}=Math
 // A damped band of soil movement. The width of the pass band is
 // comparable to its centre frequency, so no stable note rings out.
 function band(freq:number,q:number){
  const w=2*PI*freq/rate,alpha=sin(w)/(2*q),a=1/(1+alpha)
  const b=alpha*a,c=2*Math.cos(w)*a,d=(alpha-1)*a
  let x=0,x2=0,y=0,y2=0
  return (n:number)=>{
   const t=b*(n-x2)+c*y+d*y2
   x2=x;x=n;y2=y;y=t
   return t
  }
 }
 const depth=vary(.87,1.11)*(earth?1.18:sand?.87:1)
 const base=band(72*depth,.69),chest=band(125*depth,.72),hollow=band(229*depth,.83)
 const grit=band(vary(500,825)*(sand?1.22:1),.86),leaf=band(vary(1180,1880),.94)
 const delay=vary(.013,.038),spread=vary(.85,1.22),duration=(sand?.328:lift?.165:.285)*spread
 // The broad heel load precedes toe compression, then loose fibres settle.
 // Each component is independently excited. No repeating tonal oscillator.
 const heel=band(vary(55,95)*depth,.76),toe=band(vary(122,185)*depth,.68)
 const give=vary(.3,.74),damp=vary(19,31),crush=vary(.26,.73)
 const drag=band(vary(270,560),.76),dust=band(vary(740,1390),.67)
 const pcm=new Float32Array(Math.ceil(rate*duration))
 const edge=earth?.16:sand?.088:.104
 let fibres=0,low=0,soft=0,peak=0,energy=0
 for(let i=0;i<pcm.length;i++){
  const t=i/rate,dt=t/spread,u=Math.max(0,t-delay)
  const n=random()*2-1
  // Short irregular clusters of torn turf or grit scattering.
  fibres*=.986
  if(random()<(sand?.018:.009))fibres+=random()*.57
  const pressure=(1-exp(-dt*286))*exp(-dt*damp)
  const roll=(1-exp(-u*159))*exp(-u*34)
  const weight=base(n)*2.98+chest(random()*2-1)*1.54
  const sole=hollow(n)*.7+grit(n)*edge
  const movement=heel(random()*2-1)*2.19+toe(random()*2-1)*1.4
  const gritNoise=drag(n)*.63+dust(random()*2-1)*.29+leaf(n)*.119
  const crunch=gritNoise*(.21+fibres)*(1-exp(-dt*104))*exp(-dt*(sand?15:23))
  const hit=(weight+sole*exp(-dt*38))*pressure+give*movement*roll
  const raw=lift?crunch+.21*sole*roll:hit+crunch*(sand?.73:earth?.27:.45)*crush
  low+=(raw-low)*(lift?.28:earth?.24:sand?.18:.165)
  soft+=(low-soft)*(lift?.41:.29)
  const value=soft*Math.min(1,(duration-t)*119)
  pcm[i]=value;peak=Math.max(peak,Math.abs(value));energy+=value*value
 }
 const rms=Math.sqrt(energy/pcm.length)
 const scale=Math.min(.91/peak,(lift?.123:.108)/rms)
 for(let i=0;i<pcm.length;i++)pcm[i]*=scale
 return pcm
}
